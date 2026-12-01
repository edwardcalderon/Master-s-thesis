import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bibliographyPath = "thesis/references.bib";

async function texFiles(directory) {
  const absolute = path.join(root, directory);
  const entries = await readdir(absolute, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const relativePath = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await texFiles(relativePath));
    else if (entry.isFile() && entry.name.endsWith(".tex")) files.push(relativePath);
  }
  return files;
}

function uncomment(source) {
  return source.split(/\r?\n/).map((line) => {
    let backslashes = 0;
    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === "%" && backslashes % 2 === 0) return line.slice(0, index);
      backslashes = character === "\\" ? backslashes + 1 : 0;
    }
    return line;
  }).join("\n");
}

function bibliographyKeys(source) {
  const keys = new Set();
  const duplicates = new Set();
  const entryPattern = /@([a-z]+)\s*\{\s*([^,\s]+)\s*,/gi;
  for (const match of source.matchAll(entryPattern)) {
    if (["comment", "preamble", "string"].includes(match[1].toLowerCase())) continue;
    const key = match[2];
    if (keys.has(key)) duplicates.add(key);
    keys.add(key);
  }
  return { keys, duplicates };
}

async function citationsFor(directories, entryFiles) {
  const files = [...entryFiles];
  for (const directory of directories) files.push(...await texFiles(directory));
  const citations = new Map();
  const commandPattern = /\\([A-Za-z]*cite[A-Za-z]*|nocite)\*?(?:\s*\[[^\]]*\])*\s*\{([^{}]*)\}/g;
  for (const file of files) {
    const source = uncomment(await readFile(path.join(root, file), "utf8"));
    for (const match of source.matchAll(commandPattern)) {
      for (const key of match[2].split(",").map((item) => item.trim()).filter((item) => item && item !== "*")) {
        if (!citations.has(key)) citations.set(key, []);
        const line = source.slice(0, match.index).split("\n").length;
        citations.get(key).push(`${file}:${line}`);
      }
    }
  }
  return citations;
}

const bibliography = bibliographyKeys(await readFile(path.join(root, bibliographyPath), "utf8"));
if (bibliography.duplicates.size) {
  throw new Error(`Duplicate BibTeX keys in ${bibliographyPath}: ${[...bibliography.duplicates].sort().join(", ")}`);
}

const [english, spanish] = await Promise.all([
  citationsFor(["thesis/chapters"], ["thesis/main.tex"]),
  citationsFor(["thesis/es/chapters"], ["thesis/es/main.tex"]),
]);

function missingFromBibliography(citations) {
  return [...citations.keys()].filter((key) => !bibliography.keys.has(key)).sort();
}

const missingEnglish = missingFromBibliography(english);
const missingSpanish = missingFromBibliography(spanish);
if (missingEnglish.length || missingSpanish.length) {
  const lines = [
    ...missingEnglish.map((key) => `English citation ${key}: ${english.get(key).join(", ")}`),
    ...missingSpanish.map((key) => `Spanish citation ${key}: ${spanish.get(key).join(", ")}`),
  ];
  throw new Error(`Citation keys must resolve in ${bibliographyPath}:\n- ${lines.join("\n- ")}`);
}

const englishKeys = new Set(english.keys());
const spanishKeys = new Set(spanish.keys());
const englishOnly = [...englishKeys].filter((key) => !spanishKeys.has(key)).sort();
const spanishOnly = [...spanishKeys].filter((key) => !englishKeys.has(key)).sort();
if (englishOnly.length || spanishOnly.length) {
  throw new Error([
    "The English and Spanish manuscript cite different source sets.",
    ...(englishOnly.length ? [`Only in English: ${englishOnly.join(", ")}`] : []),
    ...(spanishOnly.length ? [`Only in Spanish: ${spanishOnly.join(", ")}`] : []),
  ].join("\n"));
}

console.log(`✓ ${englishKeys.size} unique citation keys resolve in the shared bibliography and match across both editions`);
