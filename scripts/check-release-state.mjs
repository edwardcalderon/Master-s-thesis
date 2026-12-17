import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { manuscriptChangelogEntries, manuscriptChangelogPaths } from "./manuscript-changelog.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function read(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

function manuscriptRevision(source, sourcePath) {
  const match = source.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/);
  if (!match) throw new Error(`${sourcePath} has no semantic manuscript revision.`);
  return match[1];
}

export async function checkReleaseState({ required = false, requestedTag } = {}) {
  let state;
  try {
    state = JSON.parse(await read("release-state.json"));
  } catch (error) {
    if (error.code === "ENOENT" && !required) {
      console.log("✓ no release preparation record is present (required only for version commits and release tags)");
      return;
    }
    throw error;
  }

  if (state.schemaVersion !== 1 || state.preparedBy !== "pnpm release:patch") {
    throw new Error("release-state.json is not a supported release-patch preparation record.");
  }

  const allowedScopes = new Set(["manuscript", "ui"]);
  if (!Array.isArray(state.scopes) || !state.scopes.length || new Set(state.scopes).size !== state.scopes.length || state.scopes.some((scope) => !allowedScopes.has(scope))) {
    throw new Error("release-state.json must list one or both unique scopes: manuscript, ui.");
  }

  const [workspaceVersion, packageJson, english, spanish, checkpoint] = await Promise.all([
    read("VERSION").then((value) => value.trim()),
    read("package.json").then(JSON.parse),
    read("thesis/main.tex"),
    read("thesis/es/main.tex"),
    read("apps/web/ui-versions/current.json").then(JSON.parse),
  ]);
  const revisionEn = manuscriptRevision(english, "thesis/main.tex");
  const revisionEs = manuscriptRevision(spanish, "thesis/es/main.tex");

  if (revisionEn !== revisionEs) throw new Error(`Active manuscript editions differ: ${revisionEn} / ${revisionEs}.`);
  if (packageJson.version !== workspaceVersion || state.workspaceVersion !== workspaceVersion) {
    throw new Error("Prepared workspace version does not match VERSION and package.json.");
  }
  if (state.manuscriptRevision !== revisionEn) throw new Error("Prepared manuscript revision does not match both active language editions.");
  if (state.uiCheckpoint !== checkpoint.current) throw new Error("Prepared UI checkpoint does not match apps/web/ui-versions/current.json.");

  const expectedTags = [
    ...(state.scopes.includes("ui") ? [`v${workspaceVersion}`] : []),
    ...(state.scopes.includes("manuscript") ? [`manuscript-${revisionEn}`] : []),
  ];
  if (JSON.stringify(state.tags) !== JSON.stringify(expectedTags)) {
    throw new Error(`Prepared tags must exactly match the selected scopes: ${expectedTags.join(", ")}.`);
  }

  if (!state.summaries || typeof state.summaries !== "object") throw new Error("release-state.json must include scope summaries.");
  for (const scope of state.scopes) {
    if (typeof state.summaries[scope] !== "string" || !state.summaries[scope].trim()) {
      throw new Error(`release-state.json is missing the ${scope} summary.`);
    }
  }
  for (const scope of allowedScopes) {
    if (!state.scopes.includes(scope) && Object.hasOwn(state.summaries, scope)) {
      throw new Error(`release-state.json includes a ${scope} summary without selecting that scope.`);
    }
  }

  // Spanish summaries are recorded alongside the English ones from the release that added
  // the manuscript changelog; earlier records may omit them, but a present block must be exact.
  if (state.summariesEs !== undefined) {
    if (!state.summariesEs || typeof state.summariesEs !== "object") throw new Error("release-state.json summariesEs must be an object.");
    for (const scope of allowedScopes) {
      const selected = state.scopes.includes(scope);
      if (selected && (typeof state.summariesEs[scope] !== "string" || !state.summariesEs[scope].trim())) {
        throw new Error(`release-state.json is missing the Spanish ${scope} summary.`);
      }
      if (!selected && Object.hasOwn(state.summariesEs, scope)) {
        throw new Error(`release-state.json includes a Spanish ${scope} summary without selecting that scope.`);
      }
    }
  }

  // A manuscript release must be recorded in both manuscript changelogs with the summaries
  // from this record, so the READMEs that mirror those entries describe the prepared revision.
  if (state.scopes.includes("manuscript")) {
    const changelogs = [
      { path: manuscriptChangelogPaths.en, summary: state.summaries.manuscript },
      ...(state.summariesEs ? [{ path: manuscriptChangelogPaths.es, summary: state.summariesEs.manuscript }] : []),
    ];
    for (const { path: changelogPath, summary } of changelogs) {
      const entry = manuscriptChangelogEntries(await read(changelogPath)).find((candidate) => candidate.revision === revisionEn);
      if (!entry) throw new Error(`${changelogPath} has no entry for the prepared manuscript ${revisionEn}.`);
      if (!entry.body.includes(`- ${summary.trim().replace(/\s+/g, " ")}`)) {
        throw new Error(`${changelogPath} does not record the ${revisionEn} summary from release-state.json.`);
      }
    }
  }

  if (requestedTag && !expectedTags.includes(requestedTag)) {
    throw new Error(`Tag ${requestedTag} was not prepared by the selected release-patch scope(s).`);
  }

  console.log(`✓ release-patch record matches ${state.scopes.join(" + ")} scope${state.scopes.length === 1 ? "" : "s"}${requestedTag ? ` and tag ${requestedTag}` : ""}`);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).filter((argument) => argument !== "--");
  const tagIndex = args.indexOf("--tag");
  await checkReleaseState({
    required: args.includes("--required"),
    requestedTag: tagIndex >= 0 ? args[tagIndex + 1] : undefined,
  });
}
