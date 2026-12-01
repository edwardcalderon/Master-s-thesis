import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkReleaseState } from "./check-release-state.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [providedRef, providedSha, providedCheckedOutSha, providedMergedInto] = process.argv.slice(2).filter((argument) => argument !== "--");
const ref = providedRef ?? process.env.GITHUB_REF;
const sha = providedSha ?? process.env.GITHUB_SHA;
const checkedOutSha = providedCheckedOutSha ?? process.env.CHECKED_OUT_SHA;
const mergedInto = providedMergedInto ?? process.env.RELEASE_MERGED_INTO ?? "refs/remotes/origin/main";

if (!ref?.startsWith("refs/tags/") || !sha || !checkedOutSha) {
  throw new Error("Provide a tag ref, target commit, and checked-out commit (or run this in a tag-triggered GitHub workflow).");
}

const tag = ref.slice("refs/tags/".length);
if (sha !== checkedOutSha) {
  throw new Error(`Tag ${tag} points to ${sha}, but the checked-out commit is ${checkedOutSha}.`);
}

try {
  execFileSync("git", ["merge-base", "--is-ancestor", sha, mergedInto], { cwd: root, stdio: "ignore" });
} catch {
  throw new Error(`Release tag ${tag} must point to a commit already merged into ${mergedInto}. Fetch the default branch and tag its merged commit.`);
}

if (/^v\d+\.\d+\.\d+$/.test(tag)) {
  const workspaceVersion = (await readFile(path.join(root, "VERSION"), "utf8")).trim();
  if (tag !== `v${workspaceVersion}`) {
    throw new Error(`Workspace tag ${tag} does not match VERSION v${workspaceVersion}.`);
  }
  console.log(`✓ workspace/editorial UI tag ${tag} matches VERSION`);
} else {
  const match = tag.match(/^manuscript-(v\d+\.\d+\.\d+)$/);
  if (!match) throw new Error(`Unsupported release tag ${tag}; use vX.Y.Z or manuscript-vX.Y.Z.`);
  const source = await readFile(path.join(root, "thesis/main.tex"), "utf8");
  const revision = source.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1];
  if (match[1] !== revision) throw new Error(`Manuscript tag ${tag} does not match thesis revision ${revision ?? "missing"}.`);
  console.log(`✓ manuscript tag ${tag} matches the active bilingual revision`);
}

await checkReleaseState({ required: true, requestedTag: tag });
