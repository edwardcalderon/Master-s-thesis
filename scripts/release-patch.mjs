import { createHash } from "node:crypto";
import { access, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { VersionManager } from "@edcalderon/versioning";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  addManuscriptChangelogEntry,
  manuscriptChangelogEntry,
  manuscriptChangelogPaths,
  manuscriptRevisionFrom as revisionFrom,
} from "./manuscript-changelog.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const generatedSourceDirectories = new Set(["__pycache__", ".lake"]);
const args = process.argv.slice(2).filter((argument) => argument !== "--");
const usage = `Usage:
  pnpm release:patch -- --manuscript --summary "English summary" --summary-es "Resumen en español"
  pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz en español"
  pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resumen del manuscrito" --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"

Use this command for every manuscript or editorial UI version release. Select every
changed surface: --ui is optional for a manuscript-only release, and --manuscript is
optional for a UI-only release. At least one scope is required.
--ui bumps the workspace/editorial UI version and saves the live src tree as the next
design-history checkpoint. --manuscript bumps the bilingual revision, builds both PDFs,
archives its sources, and records the revision in thesis/CHANGELOG.md and
thesis/CHANGELOG.es.md. Both root READMEs mirror the newest manuscript entry and the
workspace release block, so every release leaves them on the current versions.`;

function fail(message) {
  console.error(`${message}\n\n${usage}`);
  process.exit(2);
}

let includeUi = false;
let includeManuscript = false;
let summary = "";
let summaryEs = "";
let uiSummary = "";
let uiSummaryEs = "";
for (let index = 0; index < args.length; index += 1) {
  const argument = args[index];
  if (argument === "--help" || argument === "-h") {
    console.log(usage);
    process.exit(0);
  }
  if (argument === "--ui") {
    includeUi = true;
  } else if (argument === "--manuscript") {
    includeManuscript = true;
  } else if (argument === "--summary") {
    summary = args[index + 1] ?? "";
    index += 1;
  } else if (argument === "--summary-es") {
    summaryEs = args[index + 1] ?? "";
    index += 1;
  } else if (argument === "--ui-summary") {
    uiSummary = args[index + 1] ?? "";
    index += 1;
  } else if (argument === "--ui-summary-es") {
    uiSummaryEs = args[index + 1] ?? "";
    index += 1;
  } else if (argument.startsWith("--summary=")) {
    summary = argument.slice("--summary=".length);
  } else if (argument.startsWith("--summary-es=")) {
    summaryEs = argument.slice("--summary-es=".length);
  } else if (argument.startsWith("--ui-summary=")) {
    uiSummary = argument.slice("--ui-summary=".length);
  } else if (argument.startsWith("--ui-summary-es=")) {
    uiSummaryEs = argument.slice("--ui-summary-es=".length);
  } else {
    fail(`Unknown release option: ${argument}`);
  }
}

if (!includeUi && !includeManuscript) fail("Choose --manuscript, --ui, or both.");
if (includeManuscript && !summary.trim()) fail("A non-empty --summary is required for a manuscript revision.");
if (includeManuscript && !summaryEs.trim()) fail("A non-empty --summary-es is required for a manuscript revision.");
if (!includeManuscript && summary) fail("--summary is only valid with --manuscript.");
if (!includeManuscript && summaryEs) fail("--summary-es is only valid with --manuscript.");
if (includeUi && !uiSummary.trim()) fail("A non-empty --ui-summary is required for a UI checkpoint.");
if (includeUi && !uiSummaryEs.trim()) fail("A non-empty --ui-summary-es is required for a UI checkpoint.");
if (!includeUi && uiSummary) fail("--ui-summary is only valid with --ui.");
if (!includeUi && uiSummaryEs) fail("--ui-summary-es is only valid with --ui.");
if (summary.startsWith("--") || uiSummary.startsWith("--")) fail("A summary value is missing after its option.");

function run(command, commandArgs) {
  execFileSync(command, commandArgs, { cwd: root, stdio: "inherit" });
}

function runPnpm(commandArgs) {
  run(pnpm, commandArgs);
}

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

async function read(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

function nextPatch(revision) {
  const match = revision.match(/^v(\d+)\.(\d+)\.(\d+)$/);
  if (!match) throw new Error(`Cannot patch non-semantic manuscript revision ${revision}.`);
  return `v${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
}

async function preflightScopes() {
  run("node", [
    "scripts/check-manuscript-archive.mjs",
    ...(includeManuscript ? ["--immutability-only"] : []),
  ]);
  run("node", [
    "scripts/check-ui-checkpoint.mjs",
    ...(includeUi ? ["--immutability-only"] : []),
  ]);

  if (includeManuscript) {
    const sourcePaths = ["thesis/main.tex", "thesis/es/main.tex"];
    const sources = await Promise.all(sourcePaths.map(read));
    const revisions = sources.map((source, index) => revisionFrom(source, sourcePaths[index]));
    if (new Set(revisions).size !== 1) throw new Error(`English and Spanish manuscript revisions differ: ${revisions.join(" / ")}.`);
    const nextRevision = nextPatch(revisions[0]);
    if (await exists(`thesis/versions/${nextRevision}`)) {
      throw new Error(`Refusing to overwrite existing manuscript snapshot thesis/versions/${nextRevision}.`);
    }
  }

  if (includeUi) {
    const current = JSON.parse(await read("apps/web/ui-versions/current.json"));
    const match = current.current?.match(/^v(\d+)$/);
    if (!match) throw new Error("apps/web/ui-versions/current.json has an invalid current checkpoint value.");
    const nextCheckpoint = `v${Number(match[1]) + 1}`;
    if (await exists(`apps/web/ui-versions/${nextCheckpoint}`)) {
      throw new Error(`Refusing to overwrite existing UI checkpoint apps/web/ui-versions/${nextCheckpoint}.`);
    }
    const [appSource, index, stylesheet] = await Promise.all([
      read("apps/web/src/App.tsx"),
      read("apps/web/ui-versions/README.md"),
      read("apps/web/src/styles.css"),
    ]);
    if ([...appSource.matchAll(/data-ui-version="v\d+"/g)].length !== 1) {
      throw new Error("apps/web/src/App.tsx must contain exactly one internal UI checkpoint marker.");
    }
    const styleScopes = [...stylesheet.matchAll(/data-ui-version="(v\d+)"/g)].map((match) => match[1]);
    if (!styleScopes.length || styleScopes.some((version) => version !== current.current)) {
      throw new Error(`apps/web/src/styles.css checkpoint scopes must all match ${current.current}.`);
    }
    if (!index.includes("- `current.json` identifies the active UI checkpoint.")) {
      throw new Error("apps/web/ui-versions/README.md is missing its current-checkpoint index entry.");
    }
  }
}

async function bumpManuscriptRevision() {
  const sourcePaths = ["thesis/main.tex", "thesis/es/main.tex"];
  const sources = await Promise.all(sourcePaths.map(read));
  const revisions = sources.map((source, index) => revisionFrom(source, sourcePaths[index]));
  if (new Set(revisions).size !== 1) {
    throw new Error(`English and Spanish manuscript revisions differ: ${revisions.join(" / ")}.`);
  }

  const current = revisions[0];
  const next = nextPatch(current);
  const archive = `thesis/versions/${next}`;
  if (await exists(archive)) throw new Error(`Refusing to overwrite existing manuscript snapshot ${archive}.`);

  for (let index = 0; index < sourcePaths.length; index += 1) {
    const updated = sources[index].replace(
      /\\newcommand\{\\revisionManuscrito\}\{v\d+\.\d+\.\d+\}/,
      `\\newcommand{\\revisionManuscrito}{${next}}`,
    );
    await writeFile(path.join(root, sourcePaths[index]), updated);
  }

  console.log(`✓ manuscript revision bumped from ${current} to ${next} in both editions`);
  return next;
}

async function fileHash(filePath) {
  return createHash("sha256").update(await readFile(filePath)).digest("hex");
}

function pageCount(filePath) {
  const details = execFileSync("pdfinfo", [filePath], { encoding: "utf8" });
  const pages = details.match(/^Pages:\s+(\d+)\s*$/m)?.[1];
  if (!pages) throw new Error(`pdfinfo did not report a page count for ${filePath}.`);
  return Number(pages);
}

function compareRevision(left, right) {
  const a = left.match(/^v(\d+)\.(\d+)\.(\d+)$/).slice(1).map(Number);
  const b = right.match(/^v(\d+)\.(\d+)\.(\d+)$/).slice(1).map(Number);
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

async function updatePdfArchive(revision, archiveDir) {
  const englishPath = path.join(root, archiveDir, "main.pdf");
  const spanishPath = path.join(root, archiveDir, "es", "main.pdf");
  const englishHash = await fileHash(englishPath);
  const spanishHash = await fileHash(spanishPath);
  const row = `| ${revision} | [\`${revision}/\`](${revision}/) | [\`main.pdf\`](${revision}/main.pdf) | ${pageCount(englishPath)} | \`${englishHash}\` | [\`es/main.pdf\`](${revision}/es/main.pdf) | ${pageCount(spanishPath)} | \`${spanishHash}\` |`;
  const archivePath = "thesis/versions/PDF_ARCHIVE.md";
  const lines = (await read(archivePath)).split(/\r?\n/);
  const header = lines.findIndex((line) => line.startsWith("| Revision / Revisión"));
  if (header < 0 || !lines[header + 1]?.startsWith("|")) {
    throw new Error(`${archivePath} does not contain the expected bilingual PDF table.`);
  }
  let end = header + 2;
  while (end < lines.length && lines[end].startsWith("|")) end += 1;
  const existing = lines.slice(header + 2, end).filter((line) => /^\| v\d+\.\d+\.\d+ \|/.test(line));
  const revisions = new Map(existing.map((entry) => [entry.match(/^\| (v\d+\.\d+\.\d+) \|/)[1], entry]));
  revisions.set(revision, row);
  const latestRows = [...revisions.entries()]
    .sort(([left], [right]) => compareRevision(left, right))
    .slice(-5)
    .map(([, entry]) => entry);
  lines.splice(header + 2, end - (header + 2), ...latestRows);
  await writeFile(path.join(root, archivePath), `${lines.join("\n").replace(/\n*$/, "\n")}`);
}

function releaseNoteLines(entries) {
  return entries.map((entry) => `- ${entry}`).join("\n");
}

async function writeBilingualChangelog(previousVersion) {
  if (!includeUi) return;

  const version = JSON.parse(await read("package.json")).version;
  const date = new Date().toISOString().slice(0, 10);
  const englishSummaries = [
    ...(includeManuscript ? [summary.trim().replace(/\s+/g, " ")] : []),
    uiSummary.trim().replace(/\s+/g, " "),
  ];
  const spanishSummaries = [
    ...(includeManuscript ? [summaryEs.trim().replace(/\s+/g, " ")] : []),
    uiSummaryEs.trim().replace(/\s+/g, " "),
  ];
  const englishEntry = [
    `## [${version}](https://github.com/edwardcalderon/Master-s-thesis/compare/v${previousVersion}...v${version}) (${date})`,
    "",
    "### Summary",
    "",
    releaseNoteLines(englishSummaries),
    "",
    "",
  ].join("\n");
  const spanishEntry = [
    `## [${version}] - ${date}`,
    "",
    "### Resumen",
    "",
    releaseNoteLines(spanishSummaries),
    "",
    "",
  ].join("\n");

  const englishPath = "CHANGELOG.md";
  const english = await read(englishPath);
  const versionHeading = new RegExp(`^##\\s+\\[?v?${version.replaceAll(".", "\\.")}\\]?(?:\\(|\\s|$)`, "m");
  const heading = versionHeading.exec(english);
  const remaining = heading ? english.slice(heading.index).split(/\r?\n/) : [];
  const nextHeading = remaining.findIndex((line, index) => index > 0 && /^##\s/.test(line));
  const tail = heading
    ? (nextHeading < 0 ? "" : remaining.slice(nextHeading).join("\n"))
    : english;
  await writeFile(path.join(root, englishPath), `${englishEntry}${tail}`);

  const spanishPath = "CHANGELOG.es.md";
  let spanish = await read(spanishPath);
  const existingHeading = versionHeading.exec(spanish);
  if (existingHeading) {
    const lines = spanish.slice(existingHeading.index).split(/\r?\n/);
    const next = lines.findIndex((line, index) => index > 0 && /^##\s/.test(line));
    spanish = next < 0 ? "" : lines.slice(next).join("\n");
  }
  await writeFile(path.join(root, spanishPath), `${spanishEntry}${spanish}`);
  console.log(`✓ wrote bilingual changelog entries for v${version}`);
}

// The workspace changelog is only written for UI releases, so a manuscript release keeps
// its own bilingual history. The root READMEs mirror the newest entry (scripts/version.mjs).
async function writeManuscriptChangelog(revision) {
  const date = new Date().toISOString().slice(0, 10);
  const locales = [
    { locale: "en", file: manuscriptChangelogPaths.en, summaries: [summary] },
    { locale: "es", file: manuscriptChangelogPaths.es, summaries: [summaryEs] },
  ];
  for (const { locale, file, summaries } of locales) {
    const entry = manuscriptChangelogEntry({ revision, date, locale, summaries });
    await writeFile(path.join(root, file), addManuscriptChangelogEntry(await read(file), entry, revision));
  }
  console.log(`✓ wrote bilingual manuscript changelog entries for ${revision}`);
}

async function archiveManuscript(revision, releaseSummary, releaseSummaryEs) {
  const archiveDir = `thesis/versions/${revision}`;
  if (await exists(archiveDir)) throw new Error(`Refusing to overwrite existing manuscript snapshot ${archiveDir}.`);
  const target = path.join(root, archiveDir);
  await mkdir(target, { recursive: true });

  const rootFiles = ["main.tex", "references.bib", "question-control.json", "research-control.json", "Makefile", "README.md", "README.es.md", "main.pdf"];
  for (const file of rootFiles) {
    const source = path.join(root, "thesis", file);
    await cp(source, path.join(target, file));
  }

  const sourceDirs = ["chapters", "es", "figures", "data", "experiments", "engineering", "literature-audit", "reproducibility", "editorial-reviews"];
  for (const directory of sourceDirs) {
    const source = path.join(root, "thesis", directory);
    if (await exists(path.join("thesis", directory))) {
      await cp(source, path.join(target, directory), {
        recursive: true,
        errorOnExist: true,
        filter: (sourcePath) => {
          const relative = path.relative(source, sourcePath);
          if (!relative) return true;
          return !relative.split(path.sep).some((part) => generatedSourceDirectories.has(part)) && !relative.endsWith(".pyc");
        },
      });
    }
  }

  const researchSource = path.join(root, "experiments/cex_dex_mvp");
  if (await exists("experiments/cex_dex_mvp")) {
    const generatedDirectories = new Set(["output", ...generatedSourceDirectories]);
    await cp(researchSource, path.join(target, "experiments/cex_dex_mvp"), {
      recursive: true,
      errorOnExist: true,
      filter: (sourcePath) => {
        const relative = path.relative(researchSource, sourcePath);
        if (!relative) return true;
        const parts = relative.split(path.sep);
        return !parts.some((part) => generatedDirectories.has(part)) && !relative.endsWith(".pyc");
      },
    });
  }

  const projectVersion = (await read("VERSION")).trim();
  const snapshot = [
    `# Snapshot record: ${revision}`,
    "",
    `- Date prepared: ${new Date().toISOString().slice(0, 10)}.`,
    `- Workspace/editorial UI version at preparation: v${projectVersion}.`,
    `- Revision summary: ${releaseSummary.trim().replace(/\s+/g, " ")}`,
    `- Resumen de la revisión: ${releaseSummaryEs.trim().replace(/\s+/g, " ")}`,
    "- English and Spanish sources, research artifacts, and matching named PDFs are preserved in this directory.",
    "- The bilingual PDFs were built from the sources archived here; the LaTeX sources remain the primary revision record.",
    "",
  ].join("\n");
  await writeFile(path.join(target, "SNAPSHOT.md"), snapshot);
  await updatePdfArchive(revision, archiveDir);
  console.log(`✓ archived bilingual sources and PDFs in ${archiveDir}`);
}

async function updateUiCheckpoint() {
  const currentPath = "apps/web/ui-versions/current.json";
  const current = JSON.parse(await read(currentPath));
  const currentMatch = current.current?.match(/^v(\d+)$/);
  if (!currentMatch) throw new Error(`${currentPath} has an invalid current checkpoint value.`);
  const currentNumber = Number(currentMatch[1]);
  const checkpoint = `v${currentNumber + 1}`;
  const destination = `apps/web/ui-versions/${checkpoint}`;
  if (await exists(destination)) throw new Error(`Refusing to overwrite existing UI checkpoint ${destination}.`);
  await mkdir(path.join(root, destination), { recursive: true });

  const versionedUiSourcePaths = [
    "apps/web/src/App.tsx",
    "apps/web/src/features/playground/SimulatorDashboard.tsx",
  ];
  const marker = /data-ui-version="(v\d+)"/g;
  for (const sourcePath of versionedUiSourcePaths) {
    const source = await read(sourcePath);
    const matches = [...source.matchAll(marker)];
    if (matches.length !== 1) throw new Error(`${sourcePath} must contain exactly one internal UI checkpoint marker.`);
    await writeFile(path.join(root, sourcePath), source.replace(marker, `data-ui-version="${checkpoint}"`));
  }

  const stylesheetPath = "apps/web/src/styles.css";
  const stylesheet = await read(stylesheetPath);
  const styleMatches = [...stylesheet.matchAll(marker)];
  if (!styleMatches.length || styleMatches.some((match) => match[1] !== current.current)) {
    throw new Error(`${stylesheetPath} checkpoint scopes must all match ${current.current} before preparing ${checkpoint}.`);
  }
  await writeFile(path.join(root, stylesheetPath), stylesheet.replace(marker, `data-ui-version="${checkpoint}"`));

  await cp(path.join(root, "apps/web/src"), path.join(root, destination, "src"), { recursive: true, errorOnExist: true });
  const workspaceVersion = (await read("VERSION")).trim();
  const manuscriptSource = await read("thesis/main.tex");
  const manuscriptRevision = revisionFrom(manuscriptSource, "thesis/main.tex");
  const checkpointReadme = [
    `# Web UI ${checkpoint}`,
    "",
    `- Workspace/editorial UI version: \`${workspaceVersion}\``,
    `- Manuscript revision: \`${manuscriptRevision}\``,
    `- UI checkpoint: \`${checkpoint}\` (design history)`,
    `- Summary: ${uiSummary.trim().replace(/\s+/g, " ")}`,
    "",
  ].join("\n");
  await writeFile(path.join(root, destination, "README.md"), checkpointReadme);

  for (const entry of current.checkpoints) entry.status = "archived";
  current.current = checkpoint;
  current.checkpoints.push({ version: checkpoint, path: `${checkpoint}/src`, status: "current" });
  current.releaseVersion = workspaceVersion;
  current.manuscriptRevision = manuscriptRevision;
  await writeFile(path.join(root, currentPath), `${JSON.stringify(current, null, 2)}\n`);

  const indexPath = "apps/web/ui-versions/README.md";
  const index = await read(indexPath);
  const markerLine = "- `current.json` identifies the active UI checkpoint.";
  if (!index.includes(markerLine)) throw new Error(`${indexPath} is missing its current-checkpoint index entry.`);
  const indexEntry = `- \`${checkpoint}/\` records ${uiSummary.trim().replace(/\s+/g, " ")} (workspace/editorial UI ${workspaceVersion}; manuscript ${manuscriptRevision}).\n`;
  await writeFile(path.join(root, indexPath), index.replace(markerLine, `${indexEntry}${markerLine}`));
  console.log(`✓ saved the live web source as design-history checkpoint ${checkpoint}`);
}

async function syncUiCheckpointMetadata() {
  const currentPath = "apps/web/ui-versions/current.json";
  const current = JSON.parse(await read(currentPath));
  const workspaceVersion = (await read("VERSION")).trim();
  const manuscriptRevision = revisionFrom(await read("thesis/main.tex"), "thesis/main.tex");
  current.releaseVersion = workspaceVersion;
  current.manuscriptRevision = manuscriptRevision;
  await writeFile(path.join(root, currentPath), `${JSON.stringify(current, null, 2)}\n`);
}

async function writeReleaseState() {
  const workspaceVersion = (await read("VERSION")).trim();
  const manuscriptRevision = revisionFrom(await read("thesis/main.tex"), "thesis/main.tex");
  const current = JSON.parse(await read("apps/web/ui-versions/current.json"));
  const scopes = [
    ...(includeManuscript ? ["manuscript"] : []),
    ...(includeUi ? ["ui"] : []),
  ];
  const tags = [
    ...(includeUi ? [`v${workspaceVersion}`] : []),
    ...(includeManuscript ? [`manuscript-${manuscriptRevision}`] : []),
  ];
  const state = {
    schemaVersion: 1,
    preparedBy: "pnpm release:patch",
    scopes,
    workspaceVersion,
    manuscriptRevision,
    uiCheckpoint: current.current,
    tags,
    summaries: {
      ...(includeManuscript ? { manuscript: summary.trim().replace(/\s+/g, " ") } : {}),
      ...(includeUi ? { ui: uiSummary.trim().replace(/\s+/g, " ") } : {}),
    },
    summariesEs: {
      ...(includeManuscript ? { manuscript: summaryEs.trim().replace(/\s+/g, " ") } : {}),
      ...(includeUi ? { ui: uiSummaryEs.trim().replace(/\s+/g, " ") } : {}),
    },
  };
  await writeFile(path.join(root, "release-state.json"), `${JSON.stringify(state, null, 2)}\n`);
}

// A manuscript-only patch synchronizes manuscript-derived site copy before checking
// that the unselected editorial UI still matches its current design checkpoint.
if (includeManuscript && !includeUi) runPnpm(["thesis:ui:sync"]);
await preflightScopes();

if (includeUi) {
  const versionConfig = JSON.parse(await read("versioning.config.json"));
  const versionManager = new VersionManager(versionConfig);
  const previousVersion = await versionManager.getCurrentVersion();
  const nextVersion = await versionManager.bumpVersion("patch");
  console.log(`✓ workspace/editorial UI version bumped from ${previousVersion} to ${nextVersion}`);
  await writeBilingualChangelog((await read("VERSION")).trim());
}

let manuscriptRevision = null;
if (includeManuscript) manuscriptRevision = await bumpManuscriptRevision();
// version:sync mirrors the newest manuscript entry into both READMEs, so it must exist first.
if (includeManuscript) await writeManuscriptChangelog(manuscriptRevision);

runPnpm(["version:sync"]);
// The manuscript revision is bumped above; always refresh derived bilingual site
// metadata here, including manuscript-only releases that keep the UI checkpoint.
runPnpm(["thesis:ui:sync"]);
if (includeUi) await updateUiCheckpoint();
else await syncUiCheckpointMetadata();

if (includeManuscript) {
  run("make", ["-C", "thesis", "pdf"]);
  run("python3", ["scripts/check-thesis-layout.py"]);
  await archiveManuscript(manuscriptRevision, summary, summaryEs);
}

runPnpm(["readme:update"]);
// Write the selected release manifest before release:verify: after the first
// release this file is already present and contains the previous version, so
// validating before replacing it would make every subsequent patch fail.
await writeReleaseState();
runPnpm(["release:verify"]);
run("node", ["scripts/check-release-state.mjs", "--required"]);

console.log("\nPatch preparation passed. Review the full diff, then commit and push only the selected version tags after CI succeeds.");
if (includeUi) {
  const checkpoint = JSON.parse(await read("apps/web/ui-versions/current.json")).current;
  console.log(`Workspace/editorial UI tag: v${(await read("VERSION")).trim()} (design checkpoint ${checkpoint})`);
}
if (manuscriptRevision) console.log(`Manuscript tag: manuscript-${manuscriptRevision}`);
