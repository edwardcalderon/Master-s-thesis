import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];

function requireCondition(condition, message) {
  if (!condition) problems.push(message);
}

function stripLatexComments(source) {
  let result = "";
  let inComment = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === "\n") {
      inComment = false;
      result += character;
      continue;
    }
    if (inComment) continue;

    if (character === "%") {
      let precedingSlashes = 0;
      for (let cursor = index - 1; cursor >= 0 && source[cursor] === "\\"; cursor -= 1) {
        precedingSlashes += 1;
      }
      if (precedingSlashes % 2 === 0) {
        inComment = true;
        continue;
      }
    }
    result += character;
  }

  return result;
}

function stripVerbatim(source) {
  return source
    .replace(/\\begin\{(verbatim\*?|lstlisting|minted)\}(?:\{[^}]*\})?[\s\S]*?\\end\{\1\}/g, "")
    .replace(/\\verb\*?(.)[^\n]*?\1/g, "");
}

function skipWhitespace(source, index) {
  let cursor = index;
  while (/\s/.test(source[cursor] ?? "")) cursor += 1;
  return cursor;
}

function readBalancedGroup(source, start) {
  const opening = source[start];
  const closing = opening === "[" ? "]" : opening === "{" ? "}" : null;
  if (!closing) return null;

  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (source[index] === "\\") {
      index += 1;
      continue;
    }
    if (source[index] === opening) depth += 1;
    if (source[index] === closing) {
      depth -= 1;
      if (depth === 0) return { value: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return null;
}

function collectCitations(source, sourcePath) {
  const cleanSource = stripVerbatim(stripLatexComments(source));
  const citations = new Map();
  const commandPattern = /\\([A-Za-z@]*cite[A-Za-z@]*)\*?/g;

  for (const match of cleanSource.matchAll(commandPattern)) {
    const command = match[1];
    if (command.toLowerCase() === "citetext") continue;

    let cursor = skipWhitespace(cleanSource, match.index + match[0].length);
    while (cleanSource[cursor] === "[") {
      const option = readBalancedGroup(cleanSource, cursor);
      if (!option) {
        problems.push(sourcePath + " has an unclosed optional argument for \\" + command + ".");
        break;
      }
      cursor = skipWhitespace(cleanSource, option.end);
    }

    if (cleanSource[cursor] !== "{") {
      problems.push(sourcePath + " has \\" + command + " without a braced citation key.");
      continue;
    }
    const group = readBalancedGroup(cleanSource, cursor);
    if (!group) {
      problems.push(sourcePath + " has an unclosed citation argument for \\" + command + ".");
      continue;
    }

    for (const rawKey of group.value.split(",")) {
      const key = rawKey.trim();
      if (!key || key === "*") continue;
      const locations = citations.get(key) ?? new Set();
      locations.add(sourcePath);
      citations.set(key, locations);
    }
  }

  return citations;
}

function splitTopLevel(source, delimiter) {
  const segments = [];
  let start = 0;
  let braceDepth = 0;
  let inQuotes = false;

  for (let index = 0; index < source.length; index += 1) {
    if (source[index] === "\\") {
      index += 1;
      continue;
    }
    if (source[index] === '"') inQuotes = !inQuotes;
    if (!inQuotes) {
      if (source[index] === "{") braceDepth += 1;
      if (source[index] === "}") braceDepth -= 1;
      if (braceDepth < 0) return null;
      if (source[index] === delimiter && braceDepth === 0) {
        segments.push(source.slice(start, index));
        start = index + 1;
      }
    }
  }

  if (braceDepth !== 0 || inQuotes) return null;
  segments.push(source.slice(start));
  return segments;
}

function parseBibTeX(source, label) {
  const entries = new Map();
  const cleanSource = stripLatexComments(source);
  const entryPattern = /@([A-Za-z]+)\s*([({])/g;

  for (const match of cleanSource.matchAll(entryPattern)) {
    const entryType = match[1].toLowerCase();
    if (["comment", "preamble", "string"].includes(entryType)) continue;

    const opening = match[2];
    const closing = opening === "{" ? "}" : ")";
    const start = match.index + match[0].length;
    let depth = 1;
    let inQuotes = false;
    let end = -1;

    for (let index = start; index < cleanSource.length; index += 1) {
      if (cleanSource[index] === "\\") {
        index += 1;
        continue;
      }
      if (cleanSource[index] === '"') inQuotes = !inQuotes;
      if (inQuotes) continue;
      if (cleanSource[index] === opening) depth += 1;
      if (cleanSource[index] === closing) {
        depth -= 1;
        if (depth === 0) {
          end = index;
          break;
        }
      }
    }

    if (end < 0) {
      problems.push(label + " has an unclosed @" + entryType + " entry.");
      continue;
    }

    const rawEntry = cleanSource.slice(match.index, end + 1);
    const segments = splitTopLevel(cleanSource.slice(start, end), ",");
    if (!segments?.length) {
      problems.push(label + " has malformed braces or quotes in an @" + entryType + " entry.");
      continue;
    }

    const key = segments[0].trim();
    if (!key) {
      problems.push(label + " has a bibliography entry with an empty key.");
      continue;
    }
    if (entries.has(key)) {
      problems.push(label + " defines bibliography key " + key + " more than once.");
      continue;
    }

    const fields = new Map();
    for (const segment of segments.slice(1)) {
      const field = segment.match(/^\s*([A-Za-z][A-Za-z0-9_-]*)\s*=\s*([\s\S]*)$/);
      if (field) {
        const fieldName = field[1].toLowerCase();
        if (fields.has(fieldName)) {
          problems.push(label + " defines field " + fieldName + " twice for key " + key + ".");
        } else {
          fields.set(fieldName, field[2].trim());
        }
      }
    }
    entries.set(key, { fields, rawEntry: rawEntry.replace(/\s+/g, " ").trim() });
  }

  return entries;
}

async function listTexFiles(directory) {
  const results = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) results.push(...(await listTexFiles(entryPath)));
    else if (entry.isFile() && entry.name.endsWith(".tex")) results.push(entryPath);
  }
  return results.sort();
}

async function readCitations(label, mainPath, chaptersPath) {
  const sourcePaths = [
    path.join(rootDir, mainPath),
    ...(await listTexFiles(path.join(rootDir, chaptersPath)))
  ];
  const citations = new Map();

  for (const absolutePath of sourcePaths) {
    const relativePath = path.relative(rootDir, absolutePath);
    const fileCitations = collectCitations(await readFile(absolutePath, "utf8"), relativePath);
    for (const [key, locations] of fileCitations) {
      const combined = citations.get(key) ?? new Set();
      for (const location of locations) combined.add(location);
      citations.set(key, combined);
    }
  }

  return { label, citations };
}

function compareKeySets(left, right, label) {
  const missing = [...left].filter((key) => !right.has(key)).sort();
  const extra = [...right].filter((key) => !left.has(key)).sort();
  requireCondition(
    missing.length === 0 && extra.length === 0,
    label + " differs (missing: " + (missing.join(", ") || "none") + "; extra: " + (extra.join(", ") || "none") + ")."
  );
}

function requireSubset(subset, superset, label) {
  const missing = [...subset].filter((key) => !superset.has(key)).sort();
  requireCondition(
    missing.length === 0,
    label + " contains cited key(s) absent from the audit: " + missing.join(", ") + "."
  );
}

function assertBibliographyTarget(mainSource, mainPath, expectedPath) {
  const matches = [...mainSource.matchAll(/\\bibliography\s*\{([^}]+)\}/g)];
  requireCondition(matches.length === 1, mainPath + " must declare exactly one BibTeX bibliography.");
  if (matches.length !== 1) return;

  const bibPath = matches[0][1].trim();
  const resolved = path.resolve(path.dirname(path.join(rootDir, mainPath)), bibPath + ".bib");
  requireCondition(
    resolved === path.join(rootDir, expectedPath),
    mainPath + " points to " + bibPath + ".bib instead of " + expectedPath + "."
  );
}

function assertCitedMetadata(citations, bibliography, label, auditedKeys) {
  for (const [key, locations] of citations) {
    const entry = bibliography.get(key);
    requireCondition(
      Boolean(entry),
      label + " cites missing BibTeX key " + key + " (" + [...locations].join(", ") + ")."
    );
    requireCondition(
      auditedKeys.has(key),
      label + " cites " + key + ", which is absent from the verified reference audit."
    );
    if (!entry) continue;

    const fields = entry.fields;
    const hasAuthor = ["author", "editor", "organization"].some((field) => fields.has(field));
    const hasYear = fields.has("year") || fields.has("date");
    const missing = [];
    if (!hasAuthor) missing.push("author/editor/organization");
    if (!fields.has("title")) missing.push("title");
    if (!hasYear) missing.push("year/date");
    requireCondition(
      missing.length === 0,
      label + " cites " + key + " without required bibliography field(s): " + missing.join(", ") + "."
    );
  }
}

async function main() {
  const currentMainPath = "thesis/main.tex";
  const currentMain = await readFile(path.join(rootDir, currentMainPath), "utf8");
  const versionMatch = currentMain.match(/\\newcommand\{\\revisionManuscrito\}\{([^}]+)\}/);
  requireCondition(versionMatch, currentMainPath + " is missing \\revisionManuscrito.");
  if (!versionMatch) return;

  const manuscriptVersion = versionMatch[1];
  requireCondition(/^v\d+\.\d+\.\d+(?:[-.][A-Za-z0-9.-]+)?$/.test(manuscriptVersion), "Invalid manuscript revision: " + manuscriptVersion + ".");

  const editions = [
    {
      label: "current",
      enMain: "thesis/main.tex",
      enChapters: "thesis/chapters",
      esMain: "thesis/es/main.tex",
      esChapters: "thesis/es/chapters",
      bibliographyPath: "thesis/references.bib",
      auditPath: "thesis/literature-audit/references_verified.bib"
    },
    {
      label: "archive " + manuscriptVersion,
      enMain: "thesis/versions/" + manuscriptVersion + "/main.tex",
      enChapters: "thesis/versions/" + manuscriptVersion + "/chapters",
      esMain: "thesis/versions/" + manuscriptVersion + "/es/main.tex",
      esChapters: "thesis/versions/" + manuscriptVersion + "/es/chapters",
      bibliographyPath: "thesis/versions/" + manuscriptVersion + "/references.bib",
      auditPath: "thesis/versions/" + manuscriptVersion + "/literature-audit/references_verified.bib"
    }
  ];

  const results = [];
  let activeBibliography;
  let activeAuditKeys;
  let activeCitedKeys;

  for (const edition of editions) {
    const [enMain, esMain, bibSource, auditSource] = await Promise.all([
      readFile(path.join(rootDir, edition.enMain), "utf8"),
      readFile(path.join(rootDir, edition.esMain), "utf8"),
      readFile(path.join(rootDir, edition.bibliographyPath), "utf8"),
      readFile(path.join(rootDir, edition.auditPath), "utf8")
    ]);
    assertBibliographyTarget(enMain, edition.enMain, edition.bibliographyPath);
    assertBibliographyTarget(esMain, edition.esMain, edition.bibliographyPath);

    const bibliography = parseBibTeX(bibSource, edition.bibliographyPath);
    const auditBibliography = parseBibTeX(auditSource, edition.auditPath);
    const en = await readCitations(edition.label + " EN", edition.enMain, edition.enChapters);
    const es = await readCitations(edition.label + " ES", edition.esMain, edition.esChapters);
    const enKeys = new Set(en.citations.keys());
    const esKeys = new Set(es.citations.keys());
    const auditKeys = new Set(auditBibliography.keys());

    compareKeySets(enKeys, esKeys, edition.label + " English/Spanish citation keys");
    assertCitedMetadata(en.citations, bibliography, en.label, auditKeys);
    assertCitedMetadata(es.citations, bibliography, es.label, auditKeys);
    results.push({ edition, bibliography, auditBibliography, enKeys, esKeys });

    if (edition.label === "current") {
      activeBibliography = bibliography;
      activeAuditKeys = auditKeys;
      activeCitedKeys = enKeys;
    } else {
      compareKeySets(activeCitedKeys, enKeys, "Active manuscript and " + manuscriptVersion + " archived citations");
      compareKeySets(new Set(activeBibliography.keys()), new Set(bibliography.keys()), "Active and archived bibliography keys");
      for (const [key, entry] of activeBibliography) {
        const archived = bibliography.get(key);
        requireCondition(
          entry.rawEntry === archived?.rawEntry,
          "BibTeX entry " + key + " differs between active and archived references."
        );
      }
      compareKeySets(activeAuditKeys, auditKeys, "Active and archived verified reference audits");
      requireSubset(activeCitedKeys, auditKeys, "The verified reference audit");
      for (const [key, entry] of activeAuditKeys.size ? results[0].auditBibliography : []) {
        const archived = auditBibliography.get(key);
        requireCondition(
          entry.rawEntry === archived?.rawEntry,
          "Verified reference audit entry " + key + " differs between active and archived files."
        );
      }
    }
  }

  if (problems.length > 0) {
    console.error("Citation coherence check failed:");
    for (const problem of problems) console.error("- " + problem);
    process.exitCode = 1;
    return;
  }

  console.log(
    "Citation coherence check passed: " +
      activeCitedKeys.size +
      " cited references resolve, have author/title/year metadata, match the verified audit, and are coherent across English, Spanish, and " +
      manuscriptVersion + "."
  );
  console.log("This deterministic check verifies reference structure and version parity; it does not assess whether each source supports its claim.");
}

try {
  await main();
} catch (error) {
  console.error("Citation coherence check could not complete:", error.message);
  process.exitCode = 1;
}
