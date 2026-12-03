import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "scripts/release-patch.mjs",
  "scripts/sync-manuscript-ui.mjs",
  "scripts/thesis-text-normalization.mjs",
  "thesis/main.tex",
  "thesis/es/main.tex",
  "thesis/chapters/00-abstract.tex",
  "thesis/chapters/02-problem-and-state-of-the-art.tex",
  "thesis/es/chapters/00-abstract.tex",
  "thesis/es/chapters/02-problem-and-state-of-the-art.tex",
  "apps/web/src/locales/en.json",
  "apps/web/src/locales/es.json",
  "packages/content/src/locales/en.json",
  "packages/content/src/locales/es.json",
];

function nextManuscriptRevision(source, sourcePath) {
  const matches = [...source.matchAll(/\\newcommand\{\\revisionManuscrito\}\{v(\d+\.\d+\.)(\d+)\}/g)];
  if (matches.length !== 1) {
    throw new Error(sourcePath + " must declare exactly one semantic manuscript revision.");
  }
  return "v" + matches[0][1] + (Number(matches[0][2]) + 1);
}

const releaseScript = await readFile(path.join(root, "scripts/release-patch.mjs"), "utf8");
const manuscriptBump = "if (includeManuscript) manuscriptRevision = await bumpManuscriptRevision();";
const uiCheckpointUpdate = "if (includeUi) await updateUiCheckpoint();";
const bumpIndex = releaseScript.indexOf(manuscriptBump);
const checkpointIndex = releaseScript.indexOf(uiCheckpointUpdate, bumpIndex);
if (bumpIndex < 0 || checkpointIndex < 0) {
  throw new Error("Could not locate the manuscript-bump section in release-patch.mjs.");
}
const postBumpSection = releaseScript.slice(bumpIndex, checkpointIndex);
const syncLine = 'runPnpm(["thesis:ui:sync"]);';
if (!postBumpSection.split("\n").some((line) => line.trim() === syncLine)) {
  throw new Error("release-patch.mjs must synchronize bilingual site metadata after bumping the manuscript revision.");
}

const fixtureRoot = await mkdtemp(path.join(os.tmpdir(), "manuscript-only-release-sync-"));
try {
  for (const relativePath of files) {
    const sourcePath = path.join(root, relativePath);
    const targetPath = path.join(fixtureRoot, relativePath);
    await cp(sourcePath, targetPath, { recursive: true });
  }

  const expectedRevisions = new Map();
  for (const [language, relativePath] of [
    ["en", "thesis/main.tex"],
    ["es", "thesis/es/main.tex"],
  ]) {
    const sourcePath = path.join(fixtureRoot, relativePath);
    const source = await readFile(sourcePath, "utf8");
    const revision = nextManuscriptRevision(source, relativePath);
    const current = source.match(/\\newcommand\{\\revisionManuscrito\}\{v\d+\.\d+\.\d+\}/)[0];
    await writeFile(sourcePath, source.replace(current, current.replace(/v\d+\.\d+\.\d+/, revision)));
    expectedRevisions.set(language, revision);
  }

  const syncScriptUrl = pathToFileURL(path.join(fixtureRoot, "scripts/sync-manuscript-ui.mjs")).href;
  await import(syncScriptUrl + "?regression-run=1");
  for (const [language, revision] of expectedRevisions) {
    const localePath = path.join(fixtureRoot, "packages/content/src/locales", language + ".json");
    const locale = JSON.parse(await readFile(localePath, "utf8"));
    if (locale.thesis?.manuscriptRevision !== revision) {
      throw new Error(language + " site metadata did not synchronize to " + revision + ".");
    }
  }
  await import(syncScriptUrl + "?regression-run=2");
  console.log("✓ simulated manuscript-only bump synchronizes English and Spanish site metadata");
} finally {
  await rm(fixtureRoot, { recursive: true, force: true });
}
