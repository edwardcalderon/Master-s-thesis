import { createHash } from "node:crypto";
import { access, readFile, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = [
  "thesis/main.tex",
  "thesis/es/main.tex",
  "thesis/versions/PDF_ARCHIVE.md",
];
const generatedSourceDirectories = new Set(["__pycache__", ".lake"]);
const generatedResearchDirectories = new Set(["output", ...generatedSourceDirectories]);

async function read(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

async function fileExists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function extractRevision(source, sourcePath) {
  const match = source.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/);
  if (!match) throw new Error(`${sourcePath} does not declare a semantic manuscript revision.`);
  return match[1];
}

async function collectSourceFiles(basePath) {
  const absolute = path.join(root, basePath);
  const entries = await readdir(absolute, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const relativePath = path.posix.join(basePath, entry.name);
    if (relativePath.includes("/figures/data/web_replay/") ||
        relativePath.endsWith("/figures/data/web_replay") ||
        relativePath.split("/").some((part) => generatedSourceDirectories.has(part))) continue;
    if (entry.isDirectory()) files.push(...await collectSourceFiles(relativePath));
    else if (entry.isFile() && !entry.name.endsWith(".pyc")) files.push(relativePath);
  }
  return files;
}

async function collectResearchSourceFiles(basePath) {
  const absolute = path.join(root, basePath);
  const entries = await readdir(absolute, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.isDirectory() && generatedResearchDirectories.has(entry.name)) continue;
    const relativePath = path.posix.join(basePath, entry.name);
    if (entry.isDirectory()) files.push(...await collectResearchSourceFiles(relativePath));
    else if (entry.isFile() && !entry.name.endsWith(".pyc")) files.push(relativePath);
  }
  return files;
}

async function manuscriptSourceFiles(baseDir) {
  const rootFiles = ["main.tex", "es/main.tex", "references.bib", "question-control.json", "research-control.json", "Makefile"];
  // The executable experiment bundle is archived from the repository-level
  // experiments/cex_dex_mvp directory and compared separately below. Including
  // archiveDir/experiments here would incorrectly compare it to the usually
  // absent thesis/experiments directory.
  const sourceDirs = ["chapters", "es/chapters", "figures", "data", "engineering", "literature-audit", "reproducibility", "editorial-reviews"];
  const files = [...rootFiles.map((file) => path.posix.join(baseDir, file))];
  for (const directory of sourceDirs) {
    const relativePath = path.posix.join(baseDir, directory);
    if (await fileExists(relativePath)) files.push(...await collectSourceFiles(relativePath));
  }
  return files.sort();
}

async function compareManuscriptSources(activeRevision, archiveDir) {
  const activeFiles = await manuscriptSourceFiles("thesis");
  const archivedFiles = await manuscriptSourceFiles(archiveDir);
  const activeRelative = activeFiles.map((file) => file.slice("thesis/".length));
  const archivedRelative = archivedFiles.map((file) => file.slice(`${archiveDir}/`.length));
  const activeSet = new Set(activeRelative);
  const archivedSet = new Set(archivedRelative);
  const differences = new Set([
    ...activeRelative.filter((file) => !archivedSet.has(file)),
    ...archivedRelative.filter((file) => !activeSet.has(file)),
  ]);

  for (const relativePath of activeRelative.filter((file) => archivedSet.has(file))) {
    const activePath = path.join(root, "thesis", relativePath);
    const archivedPath = path.join(root, archiveDir, relativePath);
    const active = await readFile(activePath);
    const archived = await readFile(archivedPath);
    if (relativePath === "main.tex" || relativePath === "es/main.tex") {
      const normalizeWorkspace = (source) => source.toString("utf8").replace(
        /(\\newcommand\{\\versionTesis\}\{)v\d+\.\d+\.\d+(\})/,
        "$1<workspace-version>$2",
      );
      if (normalizeWorkspace(active) !== normalizeWorkspace(archived)) differences.add(relativePath);
    } else if (!active.equals(archived)) {
      differences.add(relativePath);
    }
  }

  if (differences.size) {
    throw new Error(
      `Active manuscript sources differ from the archived ${activeRevision} snapshot. Prepare a new bilingual revision with --manuscript; differences include:\n- ${[...differences].slice(0, 20).join("\n- ")}`,
    );
  }

  const activeResearchRoot = "experiments/cex_dex_mvp";
  const archivedResearchRoot = `${archiveDir}/experiments/cex_dex_mvp`;
  if (!(await fileExists(activeResearchRoot)) || !(await fileExists(archivedResearchRoot))) {
    throw new Error(`The ${activeRevision} manuscript archive must preserve the active CEX/DEX experiment sources.`);
  }
  const [activeResearchFiles, archivedResearchFiles] = await Promise.all([
    collectResearchSourceFiles(activeResearchRoot),
    collectResearchSourceFiles(archivedResearchRoot),
  ]);
  const activeResearchRelative = activeResearchFiles.map((file) => file.slice(`${activeResearchRoot}/`.length));
  const archivedResearchRelative = archivedResearchFiles.map((file) => file.slice(`${archivedResearchRoot}/`.length));
  const activeResearchSet = new Set(activeResearchRelative);
  const archivedResearchSet = new Set(archivedResearchRelative);
  const researchDifferences = new Set([
    ...activeResearchRelative.filter((file) => !archivedResearchSet.has(file)),
    ...archivedResearchRelative.filter((file) => !activeResearchSet.has(file)),
  ]);
  for (const relativePath of activeResearchRelative.filter((file) => archivedResearchSet.has(file))) {
    const active = await readFile(path.join(root, activeResearchRoot, relativePath));
    const archived = await readFile(path.join(root, archivedResearchRoot, relativePath));
    if (!active.equals(archived)) researchDifferences.add(relativePath);
  }
  if (researchDifferences.size) {
    throw new Error(
      `Active CEX/DEX experiment sources differ from the archived ${activeRevision} snapshot. Prepare a new bilingual revision with --manuscript; differences include:\n- ${[...researchDifferences].slice(0, 20).join("\n- ")}`,
    );
  }
}

function gitPathExists(relativePath, revision = "HEAD") {
  try {
    execFileSync("git", ["cat-file", "-e", `${revision}:${relativePath}`], { cwd: root, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function isNewPdfArchiveEntry(filePath, status, baseRef) {
  return /\/v\d+\.\d+\.\d+\/(?:es\/)?main\.pdf$/.test(filePath) &&
    !gitPathExists(filePath, baseRef) && (status.includes("?") || status.includes("A"));
}

function isNewActiveSnapshotFile(filePath, status, activeRevision, baseRef) {
  return filePath.startsWith(`thesis/versions/${activeRevision}/`) &&
    !gitPathExists(filePath, baseRef) && (status.includes("?") || status.includes("A"));
}

function checkSnapshotImmutability(activeRevision) {
  const status = execFileSync("git", ["status", "--porcelain", "--untracked-files=all", "--", "thesis/versions"], {
    cwd: root,
    encoding: "utf8",
  });
  const baseRef = process.env.RELEASE_BASE_REF ?? "origin/main";
  execFileSync("git", ["rev-parse", "--verify", `${baseRef}^{commit}`], { cwd: root, stdio: "ignore" });
  // Compare endpoint trees, not the merge base. The checked-out source tree can
  // equal the base tree even when a historical branch was rebuilt independently.
  const baseDiff = execFileSync(
    "git",
    ["diff", "--name-status", "--no-renames", baseRef, "HEAD", "--", "thesis/versions"],
    { cwd: root, encoding: "utf8" },
  );
  const allowedMetadata = new Set([
    "thesis/versions/PDF_ARCHIVE.md",
    "thesis/versions/README.md",
    "thesis/versions/README.es.md",
  ]);
  const violations = [];

  for (const line of status.split(/\r?\n/).filter(Boolean)) {
    const state = line.slice(0, 2).trim();
    const filePath = line.slice(3).replace(/^"|"$/g, "");
    if (allowedMetadata.has(filePath)) continue;
    if (isNewPdfArchiveEntry(filePath, state, "HEAD") || isNewActiveSnapshotFile(filePath, state, activeRevision, "HEAD")) continue;

    violations.push(filePath);
  }

  for (const line of baseDiff.split(/\r?\n/).filter(Boolean)) {
    const [state, filePath] = line.split(/\s+/, 2);
    if (!filePath || allowedMetadata.has(filePath)) continue;
    if (isNewPdfArchiveEntry(filePath, state, baseRef) || isNewActiveSnapshotFile(filePath, state, activeRevision, baseRef)) continue;
    violations.push(filePath);
  }

  if (violations.length) {
    throw new Error(
      "Archived manuscript snapshots are immutable. Restore these existing archive files from the base commit; create the next revision in a new directory instead:\n- " +
      [...new Set(violations)].join("\n- "),
    );
  }
}

async function check() {
  for (const file of requiredFiles) {
    if (!(await fileExists(file))) throw new Error(`Required manuscript archive file is missing: ${file}`);
  }

  const [english, spanish] = await Promise.all([read("thesis/main.tex"), read("thesis/es/main.tex")]);
  const englishRevision = extractRevision(english, "thesis/main.tex");
  const spanishRevision = extractRevision(spanish, "thesis/es/main.tex");
  if (englishRevision !== spanishRevision) {
    throw new Error(`Bilingual manuscript revisions differ: ${englishRevision} and ${spanishRevision}.`);
  }

  if (process.argv.includes("--immutability-only")) {
    checkSnapshotImmutability(englishRevision);
    console.log("✓ existing manuscript source snapshots are unchanged");
    return;
  }

  const archiveDir = `thesis/versions/${englishRevision}`;
  const expected = [
    `${archiveDir}/SNAPSHOT.md`,
    `${archiveDir}/main.tex`,
    `${archiveDir}/main.pdf`,
    `${archiveDir}/es/main.tex`,
    `${archiveDir}/es/main.pdf`,
  ];
  for (const file of expected) {
    if (!(await fileExists(file))) throw new Error(`The current manuscript revision is not fully archived: missing ${file}.`);
  }

  const [archiveEnglish, archiveSpanish, archiveIndex] = await Promise.all([
    read(`${archiveDir}/main.tex`),
    read(`${archiveDir}/es/main.tex`),
    read("thesis/versions/PDF_ARCHIVE.md"),
  ]);
  if (extractRevision(archiveEnglish, `${archiveDir}/main.tex`) !== englishRevision ||
      extractRevision(archiveSpanish, `${archiveDir}/es/main.tex`) !== englishRevision) {
    throw new Error(`The archived LaTeX sources do not declare ${englishRevision}.`);
  }
  await compareManuscriptSources(englishRevision, archiveDir);

  const rows = archiveIndex.split(/\r?\n/).filter((line) => /^\| v\d+\.\d+\.\d+ \|/.test(line));
  const row = rows.find((line) => line.startsWith(`| ${englishRevision} |`));
  if (!row) throw new Error(`${englishRevision} is missing from thesis/versions/PDF_ARCHIVE.md.`);

  let validPdfPairs = 0;
  for (const archiveRow of rows) {
    const version = archiveRow.match(/^\| (v\d+\.\d+\.\d+) \|/)[1];
    const pair = [`thesis/versions/${version}/main.pdf`, `thesis/versions/${version}/es/main.pdf`];
    if (!(await Promise.all(pair.map(fileExists))).every(Boolean)) continue;
    let valid = true;
    for (const relativePath of pair) {
      const hash = createHash("sha256").update(await readFile(path.join(root, relativePath))).digest("hex");
      if (!archiveRow.includes(hash)) {
        if (version === englishRevision) throw new Error(`${relativePath} does not match its SHA-256 in PDF_ARCHIVE.md.`);
        valid = false;
      }
    }
    if (valid) validPdfPairs += 1;
  }
  if (validPdfPairs < 3) throw new Error(`Only ${validPdfPairs} indexed bilingual PDF pairs are valid; at least three are required.`);

  checkSnapshotImmutability(englishRevision);
  console.log(`✓ bilingual manuscript ${englishRevision} has an indexed PDF pair; archived source snapshots are unchanged`);
}

await check();
