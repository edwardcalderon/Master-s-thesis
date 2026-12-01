import { access, readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (...parts) => path.join(root, ...parts);
const read = (relative) => readFile(file(relative), "utf8");
const errors = [];

async function exists(relative) {
  try { await access(file(relative)); return true; }
  catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

async function listFiles(relative, { ignorePythonCache = false } = {}) {
  const absolute = file(relative);
  const entries = await readdir(absolute, { withFileTypes: true });
  const kept = entries.filter((entry) => !ignorePythonCache || (entry.name !== "__pycache__" && !entry.name.endsWith(".pyc")));
  const nested = await Promise.all(kept.map(async (entry) => {
    const child = path.posix.join(relative, entry.name);
    return entry.isDirectory() ? listFiles(child, { ignorePythonCache }) : [child];
  }));
  return nested.flat().sort();
}

async function compareFiles(activeRelative, archivedRelative, normalizer) {
  const [active, archived] = await Promise.all([
    readFile(file(activeRelative)), readFile(file(archivedRelative))
  ]);
  let equal = active.equals(archived);
  if (!equal && normalizer) equal = normalizer(active.toString("utf8"), archived.toString("utf8"));
  if (!equal) errors.push(`${activeRelative} differs from its archived counterpart ${archivedRelative}.`);
}

async function compareTrees(activeRelative, archivedRelative, options) {
  const [activeFiles, archivedFiles] = await Promise.all([
    listFiles(activeRelative, options), listFiles(archivedRelative, options)
  ]);
  const toRelative = (base, pathName) => pathName.slice(base.length + 1);
  const active = activeFiles.map((entry) => toRelative(activeRelative, entry));
  const archived = archivedFiles.map((entry) => toRelative(archivedRelative, entry));
  if (JSON.stringify(active) !== JSON.stringify(archived)) {
    errors.push(`${activeRelative} file inventory differs from ${archivedRelative}.`);
    return;
  }
  await Promise.all(active.map(async (relative) => {
    const [a, b] = await Promise.all([
      readFile(file(activeRelative, relative)), readFile(file(archivedRelative, relative))
    ]);
    if (!a.equals(b)) errors.push(`${path.posix.join(activeRelative, relative)} differs from ${path.posix.join(archivedRelative, relative)}.`);
  }));
}

function pdfInfo(absolute) {
  const result = spawnSync("pdfinfo", [absolute], { encoding: "utf8" });
  if (result.status !== 0) return null;
  return Number(result.stdout.match(/^Pages:\s+(\d+)$/m)?.[1]);
}

const packageJson = JSON.parse(await read("package.json"));
const revisionPattern = /\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/;
const [englishMain, spanishMain] = await Promise.all([read("thesis/main.tex"), read("thesis/es/main.tex")]);
const revision = englishMain.match(revisionPattern)?.[1];
if (!revision || spanishMain.match(revisionPattern)?.[1] !== revision) {
  errors.push("English and Spanish manuscript revision macros do not match.");
} else {
  const snapshot = `thesis/versions/${revision}`;
  for (const relative of ["main.tex", "references.bib", "question-control.json", "es/main.tex"]) {
    const active = relative === "es/main.tex" ? "thesis/es/main.tex" : `thesis/${relative}`;
    if (!(await exists(`${snapshot}/${relative}`))) errors.push(`${snapshot}/${relative} is missing.`);
    else await compareFiles(active, `${snapshot}/${relative}`);
  }
  for (const relative of ["chapters", "es/chapters", "figures", "engineering", "literature-audit"]) {
    if (await exists(`thesis/${relative}`)) {
      if (await exists(`${snapshot}/${relative}`)) await compareTrees(`thesis/${relative}`, `${snapshot}/${relative}`);
      else errors.push(`${relative} is missing from the current manuscript snapshot.`);
    }
  }
  if (await exists("experiments/cex_dex_mvp")) {
    if (await exists(`${snapshot}/experiments/cex_dex_mvp`)) {
      await compareTrees("experiments/cex_dex_mvp", `${snapshot}/experiments/cex_dex_mvp`, { ignorePythonCache: true });
    } else {
      errors.push(`${snapshot}/experiments/cex_dex_mvp is missing the active simulator source.`);
    }
  }
  if (await exists("thesis/figures/data")) {
    if (await exists(`${snapshot}/data`)) await compareTrees("thesis/figures/data", `${snapshot}/data`);
    else errors.push(`${snapshot}/data is missing the active evidence package.`);
  }
  if (await exists("thesis/figures/engineering")) {
    if (await exists(`${snapshot}/engineering`)) await compareTrees("thesis/figures/engineering", `${snapshot}/engineering`);
    else errors.push(`${snapshot}/engineering is missing the active engineering summaries.`);
  }

  const archive = await read("thesis/versions/PDF_ARCHIVE.md");
  const rows = archive.split(/\r?\n/).filter((line) => /^\| v\d+\.\d+\.\d+ \|/.test(line));
  if (rows.length < 3) errors.push("PDF_ARCHIVE.md must retain at least three bilingual PDF revisions.");
  let completePairs = 0;
  for (const archivedRow of rows) {
    const columns = archivedRow.split("|").map((part) => part.trim());
    const archivedRevision = columns[1];
    const archivedRoot = `thesis/versions/${archivedRevision}`;
    const checks = [
      { relative: `${archivedRoot}/main.pdf`, hash: columns[5]?.replaceAll("`", ""), pages: Number(columns[4]) },
      { relative: `${archivedRoot}/es/main.pdf`, hash: columns[8]?.replaceAll("`", ""), pages: Number(columns[7]) }
    ];
    let pairComplete = true;
    for (const check of checks) {
      if (!(await exists(check.relative))) { pairComplete = false; continue; }
      const bytes = await readFile(file(check.relative));
      const actualHash = createHash("sha256").update(bytes).digest("hex");
      const actualPages = pdfInfo(file(check.relative));
      if (actualHash !== check.hash || !Number.isInteger(actualPages) || actualPages !== check.pages) {
        pairComplete = false;
        errors.push(`${check.relative} does not match its indexed SHA-256/page count.`);
      }
    }
    if (pairComplete) completePairs += 1;
  }
  if (completePairs < 3) errors.push("At least three indexed bilingual PDF pairs must exist and match their checksums.");
  if (!rows.some((line) => line.startsWith(`| ${revision} |`))) errors.push(`PDF_ARCHIVE.md has no bilingual PDF record for ${revision}.`);
}

const uiState = JSON.parse(await read("apps/web/ui-versions/current.json"));
const activeUiCheckpoints = uiState.checkpoints.filter((entry) => entry.status === "current");
if (uiState.releaseVersion !== packageJson.version) errors.push("UI checkpoint metadata releaseVersion does not match package.json.");
if (uiState.manuscriptRevision !== revision) errors.push("UI checkpoint metadata manuscriptRevision does not match the active manuscript.");

const releaseState = JSON.parse(await read("release-patch-state.json"));
const releaseCurrent = releaseState.status === "baseline"
  ? { projectVersion: releaseState.projectVersion, manuscriptRevision: releaseState.manuscriptRevision, uiCheckpoint: releaseState.uiCheckpoint }
  : releaseState.current;
if (releaseCurrent?.projectVersion !== packageJson.version) errors.push("release-patch-state.json is stale; prepare the release with pnpm release:patch.");
if (releaseCurrent?.manuscriptRevision !== revision) errors.push("release-patch-state.json manuscript revision is stale; prepare the release with pnpm release:patch.");
if (releaseCurrent?.uiCheckpoint !== uiState.current) errors.push("release-patch-state.json UI checkpoint is stale; prepare the release with pnpm release:patch.");
if (releaseState.status === "prepared") {
  const scopes = new Set(releaseState.scopes ?? []);
  const previous = releaseState.previous;
  if (!previous || (!scopes.has("manuscript") && !scopes.has("ui"))) errors.push("Prepared release state must record a previous version and at least one selected scope.");
  if (releaseState.current?.projectVersion !== packageJson.version) errors.push("Prepared release state must target the current project version.");
  if (scopes.has("manuscript") !== Boolean(releaseState.summaries?.manuscript)) errors.push("Prepared manuscript scope and summary must be recorded together.");
  if (scopes.has("ui") !== Boolean(releaseState.summaries?.ui)) errors.push("Prepared UI scope and summary must be recorded together.");
  const priorProject = previous?.projectVersion?.match(/^(\d+)\.(\d+)\.(\d+)$/)?.slice(1).map(Number);
  const expectedProject = priorProject ? `${priorProject[0]}.${priorProject[1]}.${priorProject[2] + 1}` : null;
  if (releaseState.current?.projectVersion !== expectedProject) errors.push("Prepared release must advance the project patch version exactly once.");
  const priorManuscript = previous?.manuscriptRevision?.match(/^v(\d+)\.(\d+)\.(\d+)$/)?.slice(1).map(Number);
  const expectedManuscript = priorManuscript
    ? `v${priorManuscript[0]}.${priorManuscript[1]}.${priorManuscript[2] + (scopes.has("manuscript") ? 1 : 0)}`
    : null;
  if (releaseState.current?.manuscriptRevision !== expectedManuscript) errors.push("Prepared manuscript revision must advance exactly when the manuscript scope is selected.");
  const priorUiNumber = Number(previous?.uiCheckpoint?.match(/^v(\d+)$/)?.[1]);
  const expectedUi = Number.isInteger(priorUiNumber) ? `v${priorUiNumber + (scopes.has("ui") ? 1 : 0)}` : null;
  if (releaseState.current?.uiCheckpoint !== expectedUi) errors.push("Prepared UI checkpoint must advance exactly when the UI scope is selected.");
  if ([...scopes].some((scope) => !["manuscript", "ui"].includes(scope))) errors.push("Prepared release contains an unknown scope.");
} else if (releaseState.status !== "baseline") {
  errors.push("release-patch-state.json must be a baseline or a release prepared by pnpm release:patch.");
}
if (activeUiCheckpoints.length !== 1 || activeUiCheckpoints[0]?.version !== uiState.current) {
  errors.push("current.json must identify exactly one current UI checkpoint.");
} else {
  const checkpointRoot = `apps/web/ui-versions/${activeUiCheckpoints[0].version}`;
  if (!(await exists(`${checkpointRoot}/README.md`))) errors.push(`${checkpointRoot}/README.md is missing.`);
  if (!(await exists(`${checkpointRoot}/src`))) errors.push(`${checkpointRoot}/src is missing.`);
  else {
    const activeFiles = await listFiles("apps/web/src");
    const checkpointFiles = await listFiles(`${checkpointRoot}/src`);
    const strip = (base, entry) => entry.slice(base.length + 1);
    const aFiles = activeFiles.map((entry) => strip("apps/web/src", entry));
    const cFiles = checkpointFiles.map((entry) => strip(`${checkpointRoot}/src`, entry));
    if (JSON.stringify(aFiles) !== JSON.stringify(cFiles)) errors.push("Live editorial UI files differ from the current checkpoint; run release:patch with --ui.");
    for (const relative of aFiles) {
      const [aBytes, cBytes] = await Promise.all([
        readFile(file("apps/web/src", relative)), readFile(file(`${checkpointRoot}/src`, relative))
      ]);
      let equal = aBytes.equals(cBytes);
      if (!equal && /^locales\/(en|es)\.json$/.test(relative)) {
        const a = JSON.parse(aBytes.toString("utf8"));
        const c = JSON.parse(cBytes.toString("utf8"));
        if (a.question && c.question) a.question.main = c.question.main;
        equal = JSON.stringify(a) === JSON.stringify(c);
      }
      if (!equal) errors.push(`apps/web/src/${relative} differs from the current UI checkpoint; run release:patch with --ui.`);
    }
  }
}

if (errors.length) {
  console.error("Release state check failed:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(`✓ manuscript ${revision}, bilingual PDF archive, project ${packageJson.version}, and current editorial UI checkpoint are synchronized`);
