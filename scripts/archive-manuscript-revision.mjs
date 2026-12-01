import { readFileSync } from "node:fs";
import { access, cp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const summaryIndex = args.indexOf("--summary");
const summary = summaryIndex >= 0 ? args[summaryIndex + 1] : "";
if (!summary || summary.startsWith("--")) {
  throw new Error('Usage: node scripts/archive-manuscript-revision.mjs --summary "Short revision summary"');
}

const read = (relative) => readFile(path.join(root, relative), "utf8");
const macro = /\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/;
const activeEn = await read("thesis/main.tex");
const activeEs = await read("thesis/es/main.tex");
const revision = activeEn.match(macro)?.[1];
if (!revision || activeEs.match(macro)?.[1] !== revision) {
  throw new Error("English and Spanish manuscript revisions must match before archiving.");
}
const versionDir = `thesis/versions/${revision}`;
const entries = await readdir(path.join(root, "thesis/versions"), { withFileTypes: true });
const previous = entries
  .filter((entry) => entry.isDirectory() && /^v\d+\.\d+\.\d+$/.test(entry.name) && entry.name !== revision)
  .map((entry) => entry.name)
  .sort((a, b) => {
    const av = a.slice(1).split(".").map(Number);
    const bv = b.slice(1).split(".").map(Number);
    return av[0] - bv[0] || av[1] - bv[1] || av[2] - bv[2];
  })
  .at(-1);
if (!previous) throw new Error("No prior manuscript snapshot exists to use as an archive template.");
try {
  await access(path.join(root, versionDir));
  throw new Error(`Snapshot ${revision} already exists; refusing to overwrite it.`);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const snapshotRoot = path.join(root, versionDir);
await cp(path.join(root, "thesis/versions", previous), snapshotRoot, { recursive: true, force: false });

async function replaceFromActive(sourceRelative, targetRelative = sourceRelative) {
  const source = path.join(root, sourceRelative);
  const target = path.join(snapshotRoot, targetRelative);
  await rm(target, { recursive: true, force: true });
  await cp(source, target, {
    recursive: true,
    force: false,
    filter: (entry) => !entry.split(path.sep).includes("__pycache__") && !entry.endsWith(".pyc")
  });
}

for (const relative of [
  "thesis/main.tex",
  "thesis/references.bib",
  "thesis/question-control.json",
  "thesis/chapters",
  "thesis/es/main.tex",
  "thesis/es/chapters",
  "thesis/figures",
  "thesis/figures/data",
  "thesis/figures/engineering",
  "thesis/literature-audit"
]) {
  try {
    await access(path.join(root, relative));
    await replaceFromActive(relative, relative.replace(/^thesis\//, ""));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
await replaceFromActive("experiments/cex_dex_mvp", "experiments/cex_dex_mvp");
await replaceFromActive("thesis/figures/data", "data");
await replaceFromActive("thesis/figures/engineering", "engineering");

const snapshotSummary = summary.replace(/\s+/g, " ").trim();
await writeFile(path.join(snapshotRoot, "README.md"), `# Manuscript snapshot ${revision}

This directory preserves the English and Spanish source editions, the active simulator source, the thesis figure inputs, the evidence tables and manifests, and the paired PDFs for this revision. The LaTeX files and archived PDFs are the manuscript revision record.

**Revision summary:** ${snapshotSummary}

The results remain conditional on the specified synthetic model. This snapshot does not add evidence about live-market performance.
`);
await writeFile(path.join(snapshotRoot, "README.es.md"), `# Instantánea del manuscrito ${revision}

Este directorio conserva las fuentes en inglés y español, el código activo del simulador, las entradas de las figuras, las tablas y manifiestos de evidencia, y los PDF correspondientes a esta revisión. Los archivos LaTeX y los PDF archivados son el registro de la revisión del manuscrito.

**Resumen de la revisión:** ${snapshotSummary}

Los resultados siguen condicionados al modelo sintético especificado. Esta instantánea no añade evidencia sobre el desempeño en mercados activos.
`);
await writeFile(path.join(snapshotRoot, "SNAPSHOT.md"), `# Snapshot record: ${revision}

- ${snapshotSummary}
- English and Spanish sources are archived together at the same manuscript revision.
- Simulator code, figure inputs, evidence data, and engineering summaries are copied from the active repository state.
- The paired PDFs below were built from this snapshot's LaTeX sources.
- The repository release version remains independently tracked in the root VERSION file.
- Results remain conditional on the specified synthetic model.
`);

const clean = spawnSync("make", ["clean"], { cwd: snapshotRoot, stdio: "inherit" });
if (clean.status !== 0) throw new Error("Could not clean copied LaTeX build artifacts.");
const build = spawnSync("make", ["pdf"], { cwd: snapshotRoot, stdio: "inherit" });
if (build.status !== 0) throw new Error(`Could not build paired PDFs for ${revision}.`);

function pdfRecord(relative) {
  const absolute = path.join(snapshotRoot, relative);
  const bytes = readFileSync(absolute);
  const info = spawnSync("pdfinfo", [absolute], { encoding: "utf8" });
  if (info.status !== 0) throw new Error(`pdfinfo failed for ${relative}.`);
  const pages = Number(info.stdout.match(/^Pages:\s+(\d+)$/m)?.[1]);
  if (!Number.isInteger(pages) || pages < 1) throw new Error(`Could not read page count for ${relative}.`);
  return { pages, sha256: createHash("sha256").update(bytes).digest("hex") };
}
const en = pdfRecord("main.pdf");
const es = pdfRecord("es/main.pdf");
const row = `| ${revision} | [\`${revision}/\`](${revision}/) | [\`main.pdf\`](${revision}/main.pdf) | ${en.pages} | \`${en.sha256}\` | [\`es/main.pdf\`](${revision}/es/main.pdf) | ${es.pages} | \`${es.sha256}\` |`;

const archivePath = path.join(root, "thesis/versions/PDF_ARCHIVE.md");
let archive = await readFile(archivePath, "utf8");
const rows = archive.split(/\r?\n/).filter((line) => /^\| v\d+\.\d+\.\d+ \|/.test(line));
const allRows = rows.filter((line) => !line.startsWith(`| ${revision} |`)).concat(row).sort((a, b) => {
  const av = a.match(/^\| v(\d+)\.(\d+)\.(\d+) \|/).slice(1).map(Number);
  const bv = b.match(/^\| v(\d+)\.(\d+)\.(\d+) \|/).slice(1).map(Number);
  return av[0] - bv[0] || av[1] - bv[1] || av[2] - bv[2];
}).slice(-5);
archive = archive.split(/\r?\n/).filter((line) => !/^\| v\d+\.\d+\.\d+ \|/.test(line)).join("\n");
const headerEnd = archive.indexOf("|---");
if (headerEnd < 0) throw new Error("PDF_ARCHIVE.md is missing its table separator.");
const insertAt = archive.indexOf("\n", headerEnd) + 1;
archive = archive.slice(0, insertAt) + allRows.join("\n") + "\n" + archive.slice(insertAt);
await writeFile(archivePath, archive.endsWith("\n") ? archive : archive + "\n");

const versionsReadmePath = path.join(root, "thesis/versions/README.md");
let versionsReadme = await readFile(versionsReadmePath, "utf8");
versionsReadme = versionsReadme.replace(/current bilingual working manuscript is v\d+\.\d+\.\d+/i, `current bilingual working manuscript is ${revision}`);
versionsReadme += `\n\nRevision ${revision} records: ${snapshotSummary}\n`;
await writeFile(versionsReadmePath, versionsReadme);
const versionsReadmeEsPath = path.join(root, "thesis/versions/README.es.md");
let versionsReadmeEs = await readFile(versionsReadmeEsPath, "utf8");
versionsReadmeEs = versionsReadmeEs.replace(/versión de trabajo bilingüe actual es v\d+\.\d+\.\d+/i, `versión de trabajo bilingüe actual es ${revision}`);
versionsReadmeEs += `\n\nLa revisión ${revision} registra: ${snapshotSummary}\n`;
await writeFile(versionsReadmeEsPath, versionsReadmeEs);

console.log(`✓ archived bilingual manuscript ${revision}; PDFs: EN ${en.pages} pages, ES ${es.pages} pages`);
