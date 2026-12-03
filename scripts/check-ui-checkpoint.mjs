import { access, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

async function collectFiles(basePath, current = basePath) {
  const entries = await import("node:fs/promises").then(({ readdir }) => readdir(path.join(root, current), { withFileTypes: true }));
  const files = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const relativePath = path.posix.join(current, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(basePath, relativePath));
    else if (entry.isFile()) files.push(relativePath.slice(`${basePath}/`.length));
  }
  return files;
}

async function normalizedUiFile(basePath, relativePath) {
  const contents = await readFile(path.join(root, basePath, relativePath));
  if (relativePath === "App.tsx") {
    return contents.toString("utf8").replace(/data-ui-version="v\d+"/, 'data-ui-version="<checkpoint>"');
  }
  if (relativePath === "locales/en.json" || relativePath === "locales/es.json") {
    const locale = JSON.parse(contents.toString("utf8"));
    if (typeof locale.question?.main === "string") locale.question.main = "<manuscript-question>";
    return `${JSON.stringify(locale, null, 2)}\n`;
  }
  return contents;
}

async function checkLiveSourceMatchesCheckpoint(checkpoint) {
  const liveRoot = "apps/web/src";
  const checkpointRoot = `apps/web/ui-versions/${checkpoint}/src`;
  const [liveFiles, checkpointFiles] = await Promise.all([
    collectFiles(liveRoot),
    collectFiles(checkpointRoot),
  ]);
  const liveSet = new Set(liveFiles);
  const checkpointSet = new Set(checkpointFiles);
  const differences = new Set([
    ...liveFiles.filter((file) => !checkpointSet.has(file)),
    ...checkpointFiles.filter((file) => !liveSet.has(file)),
  ]);
  for (const relativePath of liveFiles.filter((file) => checkpointSet.has(file))) {
    const [live, archived] = await Promise.all([
      normalizedUiFile(liveRoot, relativePath),
      normalizedUiFile(checkpointRoot, relativePath),
    ]);
    const equal = typeof live === "string" && typeof archived === "string"
      ? live === archived
      : Buffer.isBuffer(live) && Buffer.isBuffer(archived) && live.equals(archived);
    if (!equal) differences.add(relativePath);
  }
  if (differences.size) {
    throw new Error(
      `Live UI source differs from checkpoint ${checkpoint}; prepare the changes with --ui and create a new checkpoint:\n- ${[...differences].slice(0, 20).join("\n- ")}`,
    );
  }
}

function gitPathExists(relativePath, revision) {
  try {
    execFileSync("git", ["cat-file", "-e", `${revision}:${relativePath}`], { cwd: root, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function checkCheckpointImmutability(current) {
  const baseRef = process.env.RELEASE_BASE_REF ?? "origin/main";
  execFileSync("git", ["rev-parse", "--verify", `${baseRef}^{commit}`], { cwd: root, stdio: "ignore" });
  const status = execFileSync("git", ["status", "--porcelain", "--untracked-files=all", "--", "apps/web/ui-versions"], {
    cwd: root,
    encoding: "utf8",
  });
  // Compare endpoint trees, not the merge base. This matches the release scope
  // guard and avoids treating an equivalent rebuilt history as checkpoint edits.
  const baseDiff = execFileSync(
    "git",
    ["diff", "--name-status", "--no-renames", baseRef, "HEAD", "--", "apps/web/ui-versions"],
    { cwd: root, encoding: "utf8" },
  );
  const allowed = new Set(["apps/web/ui-versions/current.json", "apps/web/ui-versions/README.md"]);
  const violations = [];
  const currentPath = `apps/web/ui-versions/${current}/`;
  const isNewWorkingCheckpoint = (filePath, state) =>
    filePath.startsWith(currentPath) && !gitPathExists(filePath, "HEAD") && (state.includes("?") || state.includes("A"));
  const isNewCheckpointInRelease = (filePath, state) =>
    /^apps\/web\/ui-versions\/v\d+\//.test(filePath) && state === "A" && !gitPathExists(filePath, baseRef);

  for (const line of status.split(/\r?\n/).filter(Boolean)) {
    const state = line.slice(0, 2).trim();
    const filePath = line.slice(3).replace(/^"|"$/g, "");
    if (!allowed.has(filePath) && !isNewWorkingCheckpoint(filePath, state)) violations.push(filePath);
  }
  for (const line of baseDiff.split(/\r?\n/).filter(Boolean)) {
    const [state, filePath] = line.split(/\s+/, 2);
    if (filePath && !allowed.has(filePath) && !isNewCheckpointInRelease(filePath, state)) violations.push(filePath);
  }
  if (violations.length) {
    throw new Error(`Released UI checkpoints are immutable. Restore existing checkpoint files; add changes under a new checkpoint instead:\n- ${[...new Set(violations)].join("\n- ")}`);
  }
}

async function check() {
  const historyPath = "apps/web/ui-versions/current.json";
  const history = JSON.parse(await read(historyPath));
  if (!/^v\d+$/.test(history.current ?? "")) throw new Error(`${historyPath} has an invalid active checkpoint.`);
  const currentEntries = history.checkpoints.filter((entry) => entry.status === "current");
  if (currentEntries.length !== 1 || currentEntries[0].version !== history.current ||
      currentEntries[0].path !== `${history.current}/src`) {
    throw new Error(`${historyPath} must identify exactly one current checkpoint and its src path.`);
  }
  if (new Set(history.checkpoints.map((entry) => entry.version)).size !== history.checkpoints.length) {
    throw new Error(`${historyPath} contains duplicate checkpoint versions.`);
  }

  if (process.argv.includes("--immutability-only")) {
    checkCheckpointImmutability(history.current);
    console.log("✓ existing UI checkpoints are unchanged");
    return;
  }

  const workspaceVersion = (await read("VERSION")).trim();
  const [english, spanish, appSource, dashboardSource, evidenceSource, stylesheet] = await Promise.all([
    read("thesis/main.tex"),
    read("thesis/es/main.tex"),
    read("apps/web/src/App.tsx"),
    read("apps/web/src/features/playground/SimulatorDashboard.tsx"),
    read("apps/web/src/features/research/EvidenceReplay.tsx"),
    read("apps/web/src/styles.css"),
  ]);
  const enRevision = english.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1];
  const esRevision = spanish.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1];
  if (history.releaseVersion !== workspaceVersion) {
    throw new Error(`${historyPath} releaseVersion ${history.releaseVersion} does not match VERSION ${workspaceVersion}.`);
  }
  if (!enRevision || enRevision !== esRevision || history.manuscriptRevision !== enRevision) {
    throw new Error(`${historyPath} manuscriptRevision must match the bilingual LaTeX sources.`);
  }
  if (!appSource.includes(`data-ui-version="${history.current}"`)) {
    throw new Error(`The live UI's data-ui-version marker must match ${history.current}.`);
  }
  if (!dashboardSource.includes(`data-ui-version="${history.current}"`)) {
    throw new Error(`The simulator dashboard's data-ui-version marker must match ${history.current}.`);
  }
  const styleScopes = [...stylesheet.matchAll(/data-ui-version="(v\d+)"/g)].map((match) => match[1]);
  if (!styleScopes.length || styleScopes.some((version) => version !== history.current)) {
    throw new Error(`Checkpoint-scoped rules in apps/web/src/styles.css must all match ${history.current}.`);
  }
  if (!evidenceSource.includes('href="#simulator"') || /dashboardUrl\s*=/.test(evidenceSource)) {
    throw new Error("The simulator dashboard action must use the local #simulator route instead of a hard-coded production URL.");
  }

  for (const relativePath of [
    `apps/web/ui-versions/${history.current}/README.md`,
    `apps/web/ui-versions/${history.current}/src/App.tsx`,
  ]) {
    if (!(await fileExists(relativePath))) throw new Error(`The active UI checkpoint is incomplete: missing ${relativePath}.`);
  }

  await checkLiveSourceMatchesCheckpoint(history.current);
  checkCheckpointImmutability(history.current);
  console.log(`✓ UI checkpoint ${history.current}, workspace version, and manuscript revision are synchronized`);
}

await check();
