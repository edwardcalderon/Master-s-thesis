import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

const [englishSource, index] = await Promise.all([
  readFile(path.join(root, "thesis/main.tex"), "utf8"),
  readFile(path.join(root, "thesis/versions/PDF_ARCHIVE.md"), "utf8"),
]);
const activeRevision = englishSource.match(/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/)?.[1];
if (!activeRevision) throw new Error("thesis/main.tex has no semantic manuscript revision.");

const rows = index.split(/\r?\n/).filter((line) => /^\| v\d+\.\d+\.\d+ \|/.test(line));
const seen = new Set();
let validPairs = 0;
let activePairFound = false;

for (const row of rows) {
  const version = row.match(/^\| (v\d+\.\d+\.\d+) \|/)?.[1];
  if (!version) continue;
  if (seen.has(version)) throw new Error(`Duplicate PDF archive entry for ${version}.`);
  seen.add(version);

  const columns = row.split("|").slice(1, -1).map((column) => column.trim());
  const [englishFile, spanishFile] = [
    `thesis/versions/${version}/main.pdf`,
    `thesis/versions/${version}/es/main.pdf`,
  ];
  const [englishExists, spanishExists] = await Promise.all([exists(englishFile), exists(spanishFile)]);
  if (version === activeRevision) {
    activePairFound = englishExists && spanishExists;
    if (!activePairFound) throw new Error(`The active revision ${version} must have both archived PDFs.`);
  }
  if (!englishExists || !spanishExists) continue;

  const [englishBytes, spanishBytes] = await Promise.all([
    readFile(path.join(root, englishFile)),
    readFile(path.join(root, spanishFile)),
  ]);
  const englishHash = createHash("sha256").update(englishBytes).digest("hex");
  const spanishHash = createHash("sha256").update(spanishBytes).digest("hex");
  if (columns[4] !== `\`${englishHash}\``) throw new Error(`${englishFile} does not match its indexed SHA-256.`);
  if (columns[7] !== `\`${spanishHash}\``) throw new Error(`${spanishFile} does not match its indexed SHA-256.`);
  validPairs += 1;
}

if (!activePairFound) throw new Error(`The active revision ${activeRevision} is missing from thesis/versions/PDF_ARCHIVE.md.`);
if (validPairs < 3) throw new Error(`Only ${validPairs} indexed bilingual PDF pairs are valid; at least three are required.`);

console.log(`✓ ${validPairs} bilingual PDF pairs match their archived SHA-256 values; active revision ${activeRevision} is indexed`);
