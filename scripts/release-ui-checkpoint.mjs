import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const metadataOnly = args.includes("--metadata-only");
const summaryIndex = args.indexOf("--summary");
const summary = summaryIndex >= 0 ? args[summaryIndex + 1] : "";
if (!metadataOnly && (!summary || summary.startsWith("--"))) {
  throw new Error('Usage: node scripts/release-ui-checkpoint.mjs --summary "Short UI change summary"');
}
const read = (relative) => readFile(path.join(root, relative), "utf8");
const packageJson = JSON.parse(await read("package.json"));
const main = await read("thesis/main.tex");
const revision = main.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1];
if (!revision) throw new Error("thesis/main.tex is missing its manuscript revision.");
const indexPath = path.join(root, "apps/web/ui-versions/current.json");
const index = JSON.parse(await read("apps/web/ui-versions/current.json"));

index.releaseVersion = packageJson.version;
index.manuscriptRevision = revision;
if (metadataOnly) {
  await writeFile(indexPath, JSON.stringify(index, null, 2) + "\n");
  console.log("✓ current UI metadata synchronized; no UI checkpoint was created");
  process.exit(0);
}

const currentNumber = Number(index.current.match(/^v(\d+)$/)?.[1]);
if (!Number.isInteger(currentNumber)) throw new Error("current.json has an invalid UI checkpoint number.");
const next = `v${currentNumber + 1}`;
if (index.checkpoints.some((checkpoint) => checkpoint.version === next)) {
  throw new Error(`UI checkpoint ${next} already exists; refusing to overwrite it.`);
}
const target = path.join(root, "apps/web/ui-versions", next);
await mkdir(target, { recursive: false });
await cp(path.join(root, "apps/web/src"), path.join(target, "src"), { recursive: true, force: false });
const note = summary.replace(/\s+/g, " ").trim();
await writeFile(path.join(target, "README.md"), `# Web UI ${next}

- Project release: \`${packageJson.version}\`
- Manuscript revision: \`${revision}\`
- UI checkpoint: \`${next}\` (design history)

${note}
`);
for (const checkpoint of index.checkpoints) {
  if (checkpoint.version === index.current) checkpoint.status = "archived";
}
index.checkpoints.push({ version: next, path: `${next}/src`, status: "current" });
index.current = next;
await writeFile(indexPath, JSON.stringify(index, null, 2) + "\n");

const readmePath = path.join(root, "apps/web/ui-versions/README.md");
let readme = await readFile(readmePath, "utf8");
const marker = "- `current.json` identifies the active UI checkpoint";
const entry = `- \`${next}/\` records the current editorial UI: ${note}`;
if (readme.includes(marker)) readme = readme.replace(marker, `${entry}\n${marker}`);
else readme += `\n${entry}\n`;
await writeFile(readmePath, readme);
console.log(`✓ editorial UI source captured as ${next}`);
