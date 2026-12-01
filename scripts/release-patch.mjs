import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const node = process.execPath;
const args = process.argv.slice(2);
if (args[0] === "--") args.shift();
const scopes = { manuscript: false, ui: false };
const summaries = { manuscript: "", ui: "" };
let dryRun = false;
const usage = `Usage: pnpm release:patch -- --manuscript [--ui] --manuscript-summary "..." [--ui-summary "..."]
       pnpm release:patch -- --ui --ui-summary "..."
       pnpm release:patch -- --manuscript --ui --manuscript-summary "..." --ui-summary "..."

At least one scope is required. The repository patch version always advances; manuscript
revision and UI checkpoint advance only for their selected scopes.`;
if (args.includes("--help")) { console.log(usage); process.exit(0); }

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === "--manuscript") scopes.manuscript = true;
  else if (arg === "--ui") scopes.ui = true;
  else if (arg === "--dry-run") dryRun = true;
  else if (arg === "--manuscript-summary" || arg === "--ui-summary") {
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`${arg} requires a short summary in quotes.`);
    summaries[arg === "--manuscript-summary" ? "manuscript" : "ui"] = value.trim();
    index += 1;
  } else {
    throw new Error(`Unknown release option: ${arg}. Run pnpm release:patch -- --help for usage.`);
  }
}
if (!scopes.manuscript && !scopes.ui) throw new Error("Choose --manuscript, --ui, or both. No version is changed without an explicit scope.");
if (scopes.manuscript && !summaries.manuscript) throw new Error("--manuscript requires --manuscript-summary \"...\".");
if (scopes.ui && !summaries.ui) throw new Error("--ui requires --ui-summary \"...\".");
if (!scopes.manuscript && summaries.manuscript) throw new Error("--manuscript-summary requires --manuscript.");
if (!scopes.ui && summaries.ui) throw new Error("--ui-summary requires --ui.");

const read = (relative) => readFile(path.join(rootDir, relative), "utf8");
const packageJson = JSON.parse(await read("package.json"));
const macro = /\\newcommand\{\\revisionManuscrito\}\{v(\d+)\.(\d+)\.(\d+)\}/;
const main = await read("thesis/main.tex");
const match = main.match(macro);
if (!match) throw new Error("thesis/main.tex is missing a semantic manuscript revision.");
const currentManuscript = `v${match[1]}.${match[2]}.${match[3]}`;
const nextManuscript = `v${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
const currentUi = JSON.parse(await read("apps/web/ui-versions/current.json")).current;
const nextUi = `v${Number(currentUi.slice(1)) + 1}`;
const [major, minor, patch] = packageJson.version.split(".").map(Number);
const nextProject = `${major}.${minor}.${patch + 1}`;
const previous = {
  projectVersion: packageJson.version,
  manuscriptRevision: currentManuscript,
  uiCheckpoint: currentUi
};
const priorState = JSON.parse(await read("release-patch-state.json"));
const priorCurrent = priorState.status === "baseline"
  ? { projectVersion: priorState.projectVersion, manuscriptRevision: priorState.manuscriptRevision, uiCheckpoint: priorState.uiCheckpoint }
  : priorState.current;
if (JSON.stringify(priorCurrent) !== JSON.stringify(previous)) {
  throw new Error("Release versions differ from release-patch-state.json. Restore the partial edit or finish it with the release patch flow before starting another patch.");
}

if (dryRun) {
  console.log(`Project release: ${packageJson.version} -> ${nextProject}`);
  if (scopes.manuscript) console.log(`Bilingual manuscript: v${match[1]}.${match[2]}.${match[3]} -> ${nextManuscript}; archive source and paired PDFs`);
  else console.log("Bilingual manuscript: unchanged");
  if (scopes.ui) console.log(`Editorial UI checkpoint: ${currentUi} -> ${nextUi}; archive live source`);
  else console.log(`Editorial UI checkpoint: ${currentUi} unchanged`);
  process.exit(0);
}

function runPnpm(commandArgs) {
  execFileSync(pnpm, commandArgs, { cwd: rootDir, stdio: "inherit" });
}
function runNode(scriptArgs) {
  execFileSync(node, scriptArgs, { cwd: rootDir, stdio: "inherit" });
}

runPnpm(["exec", "versioning", "patch", "--config", "versioning.config.json", "--no-commit", "--no-tag"]);
runPnpm(["exec", "versioning", "sync", "--config", "versioning.config.json"]);

if (scopes.manuscript) {
  for (const relative of ["thesis/main.tex", "thesis/es/main.tex"]) {
    const source = await read(relative);
    const next = source.replace(macro, `\\newcommand{\\revisionManuscrito}{${nextManuscript}}`);
    if (next === source) throw new Error(`${relative} is missing the manuscript revision macro.`);
    await writeFile(path.join(rootDir, relative), next);
  }
  runPnpm(["thesis:ui:sync"]);
  runNode(["scripts/archive-manuscript-revision.mjs", "--summary", summaries.manuscript]);
} else {
  runPnpm(["thesis:ui:sync"]);
}

runPnpm(["version:sync"]);
runPnpm(["readme:update"]);
if (scopes.ui) runNode(["scripts/release-ui-checkpoint.mjs", "--summary", summaries.ui]);
else runNode(["scripts/release-ui-checkpoint.mjs", "--metadata-only"]);

const nextPackageJson = JSON.parse(await read("package.json"));
const nextMain = await read("thesis/main.tex");
const nextRevision = nextMain.match(macro)?.[0]?.match(/v\d+\.\d+\.\d+/)?.[0];
const nextUiCheckpoint = JSON.parse(await read("apps/web/ui-versions/current.json")).current;
const current = {
  projectVersion: nextPackageJson.version,
  manuscriptRevision: nextRevision,
  uiCheckpoint: nextUiCheckpoint
};
await writeFile(path.join(rootDir, "release-patch-state.json"), `${JSON.stringify({
  schemaVersion: 1,
  status: "prepared",
  previous,
  current,
  scopes: ["manuscript", "ui"].filter((scope) => scopes[scope]),
  summaries: {
    manuscript: scopes.manuscript ? summaries.manuscript : null,
    ui: scopes.ui ? summaries.ui : null
  }
}, null, 2)}\n`);
runPnpm(["release:verify"]);

console.log("\nPatch release prepared. Review the generated bilingual changelog, archived artifacts, and diff, then commit and tag v<project-version> deliberately.");
