import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const snapshotRoot = process.argv[2];
if (!snapshotRoot) throw new Error("Use scripts/check-release-preparation.sh to provide staged or pull-request snapshots.");

async function readSnapshot(side, filePath) {
  try {
    return await readFile(path.join(snapshotRoot, side, filePath), "utf8");
  } catch {
    return null;
  }
}

async function readChangedFileSnapshot(side, filePath) {
  return readSnapshot(side, path.join("files", filePath));
}

function jsonValue(source, field) {
  if (!source) return null;
  try {
    return JSON.parse(source)[field] ?? null;
  } catch {
    return null;
  }
}

function manuscriptValue(source) {
  return source?.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1] ?? null;
}

function normalizeWorkspaceVersion(source) {
  return source?.replace(
    /(\\newcommand\{\\versionTesis\}\{)v\d+\.\d+\.\d+(\})/g,
    "$1<workspace-version>$2",
  ) ?? null;
}

function normalizeJson(source, normalize) {
  if (source === null) return null;
  try {
    return JSON.stringify(normalize(JSON.parse(source)));
  } catch {
    return source;
  }
}

function normalizeAppLocale(source) {
  return normalizeJson(source, (locale) => {
    if (typeof locale.question?.main === "string") locale.question.main = "<manuscript-question>";
    return locale;
  });
}

function normalizeContentLocale(source) {
  return normalizeJson(source, (locale) => {
    if (locale.thesis) {
      if (locale.thesis.abstract) locale.thesis.abstract = "<manuscript-abstract>";
      if (typeof locale.thesis.manuscriptRevision === "string") {
        locale.thesis.manuscriptRevision = "<manuscript-revision>";
      }
    }
    return locale;
  });
}

function normalizeCheckpointMetadata(source) {
  return normalizeJson(source, (history) => {
    history.releaseVersion = "<workspace-version>";
    history.manuscriptRevision = "<manuscript-revision>";
    return history;
  });
}

const startsWithAny = (filePath, prefixes) => prefixes.some((prefix) => filePath.startsWith(prefix));

async function changedContent(filePath, normalize = (value) => value) {
  const [before, after] = await Promise.all([
    readChangedFileSnapshot("before", filePath),
    readChangedFileSnapshot("after", filePath),
  ]);
  return normalize(before) !== normalize(after);
}

async function changedReleaseScopes(changedFiles) {
  const scopes = new Set();
  const manuscriptSourcePrefixes = [
    "experiments/cex_dex_mvp/",
    "thesis/chapters/",
    "thesis/es/chapters/",
    "thesis/figures/",
    "thesis/data/",
    "thesis/experiments/",
    "thesis/engineering/",
    "thesis/literature-audit/",
    "thesis/reproducibility/",
  ];

  for (const filePath of changedFiles) {
    // Backfilling a missing historical PDF pair does not change manuscript content.
    // New manuscript revisions still trigger the scope through their sources and
    // versioned snapshot directory; check-manuscript-archive validates PDF immutability.
    if (/^thesis\/versions\/v\d+\.\d+\.\d+\/(?:es\/)?main\.pdf$/.test(filePath)) continue;

    if (filePath === "thesis/main.tex" || filePath === "thesis/es/main.tex") {
      if (await changedContent(filePath, normalizeWorkspaceVersion)) scopes.add("manuscript");
      continue;
    }

    if (filePath === "apps/web/src/locales/en.json" || filePath === "apps/web/src/locales/es.json") {
      if (await changedContent(filePath, normalizeAppLocale)) scopes.add("ui");
      continue;
    }

    if (filePath === "packages/content/src/locales/en.json" || filePath === "packages/content/src/locales/es.json") {
      if (await changedContent(filePath, normalizeContentLocale)) scopes.add("ui");
      continue;
    }

    if (filePath === "apps/web/ui-versions/current.json") {
      if (await changedContent(filePath, normalizeCheckpointMetadata)) scopes.add("ui");
      continue;
    }

    if (filePath.startsWith("thesis/figures/data/web_replay/")) {
      scopes.add("ui");
      continue;
    }

    if (startsWithAny(filePath, manuscriptSourcePrefixes) ||
        [
          "thesis/references.bib",
          "thesis/question-control.json",
          "thesis/Makefile",
          "thesis/main.pdf",
          "thesis/es/main.pdf",
        ].includes(filePath) ||
        /^thesis\/versions\/v\d+\.\d+\.\d+\//.test(filePath)) {
      scopes.add("manuscript");
    }

    if (filePath.startsWith("apps/web/") ||
        filePath.startsWith("packages/ui/") ||
        filePath.startsWith("packages/content/")) scopes.add("ui");
  }

  return ["manuscript", "ui"].filter((scope) => scopes.has(scope));
}

const changedFiles = (await readFile(path.join(snapshotRoot, "changed.txt"), "utf8")).split(/\r?\n/).filter(Boolean);
if (!changedFiles.length) {
  console.log("✓ no staged or pull-request files to inspect for release scopes");
  process.exit(0);
}

const [beforeVersion, afterVersion, beforePackage, afterPackage, beforeEnglish, afterEnglish, beforeSpanish, afterSpanish, beforeCheckpoint, afterCheckpoint, stateSource, beforeBaselineSource, baselineSource] = await Promise.all([
  readSnapshot("before", "VERSION"), readSnapshot("after", "VERSION"),
  readSnapshot("before", "package.json"), readSnapshot("after", "package.json"),
  readSnapshot("before", "thesis/main.tex"), readSnapshot("after", "thesis/main.tex"),
  readSnapshot("before", "thesis/es/main.tex"), readSnapshot("after", "thesis/es/main.tex"),
  readSnapshot("before", "apps/web/ui-versions/current.json"), readSnapshot("after", "apps/web/ui-versions/current.json"),
  readSnapshot("after", "release-state.json"),
  readSnapshot("before", "release-patch-state.json"), readSnapshot("after", "release-patch-state.json"),
]);
const workspaceChanged = (beforeVersion?.trim() ?? null) !== (afterVersion?.trim() ?? null)
  || jsonValue(beforePackage, "version") !== jsonValue(afterPackage, "version");
const manuscriptChanged = manuscriptValue(beforeEnglish) !== manuscriptValue(afterEnglish)
  || manuscriptValue(beforeSpanish) !== manuscriptValue(afterSpanish);
const checkpointChanged = jsonValue(beforeCheckpoint, "current") !== jsonValue(afterCheckpoint, "current");

function hasWorkspaceReleaseTag(version) {
  try {
    execFileSync("git", ["show-ref", "--verify", "--quiet", `refs/tags/v${version}`], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function isPreparedCandidateCheckpointRefinement() {
  if (workspaceChanged || !checkpointChanged || !stateSource) return false;
  let state;
  try {
    state = JSON.parse(stateSource);
  } catch {
    return false;
  }
  const version = afterVersion?.trim();
  return Boolean(version)
    && afterPackage?.trim()
    && jsonValue(afterPackage, "version") === version
    && state.preparedBy === "pnpm release:patch"
    && state.scopes?.includes("ui")
    && state.workspaceVersion === version
    && state.uiCheckpoint === jsonValue(afterCheckpoint, "current")
    && state.tags?.includes(`v${version}`)
    && !hasWorkspaceReleaseTag(version);
}

const preparedCandidateCheckpointRefinement = isPreparedCandidateCheckpointRefinement();

// PR #21 introduces the release gate while carrying forward the already-prepared
// v0.1.12 / manuscript-v0.8.12 / UI-v22 baseline. Accept that one-time bootstrap
// only when the base has no baseline record and every recorded version matches.
if (!beforeBaselineSource?.trim() && baselineSource?.trim() && changedFiles.includes("release-patch-state.json")) {
  const baseline = JSON.parse(baselineSource);
  const baselineIsConsistent = baseline.status === "baseline"
    && baseline.projectVersion === afterVersion?.trim()
    && baseline.projectVersion === jsonValue(afterPackage, "version")
    && baseline.manuscriptRevision === manuscriptValue(afterEnglish)
    && baseline.manuscriptRevision === manuscriptValue(afterSpanish)
    && baseline.uiCheckpoint === jsonValue(afterCheckpoint, "current");
  if (!baselineIsConsistent) throw new Error("The one-time release baseline must match the active project, bilingual manuscript, and UI checkpoint versions.");
  if (stateSource?.trim()) throw new Error("A bootstrap baseline cannot be combined with a prepared release-state.json.");
  console.log("✓ initial release baseline matches active project, manuscript, and UI versions; future version changes require pnpm release:patch");
  process.exit(0);
}

const sourceScopes = await changedReleaseScopes(changedFiles);
const versionScopes = [
  ...(manuscriptChanged ? ["manuscript"] : []),
  ...(workspaceChanged || checkpointChanged ? ["ui"] : []),
];
if (!sourceScopes.length && !versionScopes.length) {
  if (changedFiles.includes("release-state.json")) {
    throw new Error("release-state.json changed without a matching manuscript or editorial UI version release.");
  }
  console.log("✓ no manuscript or editorial UI sources or versions changed");
  process.exit(0);
}

const requiredScopes = sourceScopes;
if (!requiredScopes.length) {
  throw new Error("A manuscript or UI version changed without its source archive/checkpoint. Prepare it with pnpm release:patch.");
}
if (JSON.stringify(versionScopes) !== JSON.stringify(requiredScopes)) {
  throw new Error(`Changed sources require ${requiredScopes.join(" + ")} version scopes, but staged versions show ${versionScopes.join(" + ") || "none"}. Run pnpm release:patch with the matching scope(s).`);
}

if (requiredScopes.includes("manuscript") && !manuscriptChanged) {
  throw new Error("Manuscript sources changed without advancing the bilingual manuscript revision. Run pnpm release:patch -- --manuscript.");
}
if (requiredScopes.includes("ui") && ((!workspaceChanged && !preparedCandidateCheckpointRefinement) || !checkpointChanged)) {
  throw new Error("Editorial UI sources changed without advancing the workspace/UI version and checkpoint, or without updating the checkpoint of an untagged prepared candidate. Run pnpm release:patch -- --ui.");
}

if (!stateSource || !changedFiles.includes("release-state.json")) {
  throw new Error("A manuscript or UI version changed without a staged release-state.json. Prepare versions with pnpm release:patch.");
}
const state = JSON.parse(stateSource);
if (state.preparedBy !== "pnpm release:patch" || JSON.stringify(state.scopes) !== JSON.stringify(requiredScopes)) {
  throw new Error(`release-state.json scopes must match the changed versions: ${requiredScopes.join(" + ")}.`);
}

const workspaceVersion = afterVersion?.trim();
const manuscriptRevision = manuscriptValue(afterEnglish);
const uiCheckpoint = jsonValue(afterCheckpoint, "current");
const packageVersion = jsonValue(afterPackage, "version");

if (workspaceVersion !== packageVersion || workspaceVersion !== state.workspaceVersion) {
  throw new Error("Prepared workspace version must match staged VERSION, package.json, and release-state.json.");
}
if (!manuscriptRevision || manuscriptRevision !== manuscriptValue(afterSpanish) || manuscriptRevision !== state.manuscriptRevision) {
  throw new Error("Prepared manuscript revision must match both staged language editions and release-state.json.");
}
if (uiCheckpoint !== state.uiCheckpoint) throw new Error("Prepared UI checkpoint must match staged current.json and release-state.json.");

const expectedTags = [
  ...(requiredScopes.includes("ui") ? [`v${workspaceVersion}`] : []),
  ...(requiredScopes.includes("manuscript") ? [`manuscript-${manuscriptRevision}`] : []),
];
if (JSON.stringify(state.tags) !== JSON.stringify(expectedTags)) throw new Error("Prepared release tags do not match the changed version scopes.");

console.log(`✓ release-patch manifest matches changed source/version scopes (${requiredScopes.join(" + ")})`);
