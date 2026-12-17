// Pure helpers for the bilingual manuscript changelog. Both scripts/version.mjs
// (README synchronization and checks) and scripts/release-patch.mjs (entry creation)
// import this module so the entry format has a single definition.

// The manuscript history lives beside the manuscript it describes. The workspace/UI
// changelog stays at the repository root (CHANGELOG.md), so the two never get mixed up.
export const manuscriptChangelogPaths = { en: "thesis/CHANGELOG.md", es: "thesis/CHANGELOG.es.md" };

const revisionMacro =/\\newcommand\{\\revisionManuscrito\}\{(v\d+\.\d+\.\d+)\}/g;
const entryHeading = /^##\s+\[(v\d+\.\d+\.\d+)\](?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/;

export function manuscriptRevisionFrom(source, sourcePath) {
  const matches = [...source.matchAll(revisionMacro)];
  if (matches.length !== 1) throw new Error(`${sourcePath} must declare exactly one semantic manuscript revision.`);
  return matches[0][1];
}

function normalizeSummary(summary) {
  return summary.trim().replace(/\s+/g, " ");
}

export function manuscriptChangelogEntries(changelog) {
  const lines = changelog.split(/\r?\n/);
  const entries = [];
  for (let start = 0; start < lines.length; start += 1) {
    const match = lines[start].match(entryHeading);
    if (!match) continue;
    let end = start + 1;
    while (end < lines.length && !/^#{1,2}\s/.test(lines[end])) end += 1;
    entries.push({
      revision: match[1],
      date: match[2] ?? null,
      start,
      end,
      body: lines.slice(start + 1, end).join("\n").trim(),
    });
  }
  return entries;
}

export function manuscriptChangelogSummary(changelog, revision, relativePath) {
  const entry = manuscriptChangelogEntries(changelog).find((candidate) => candidate.revision === revision);
  if (entry && /^###\s/m.test(entry.body) && /^-\s/m.test(entry.body)) return entry.body;
  throw new Error(`${relativePath} has no populated changelog entry for manuscript ${revision}.`);
}

export function manuscriptChangelogEntry({ revision, date, locale, summaries }) {
  const heading = locale === "es" ? "Resumen" : "Summary";
  const bullets = summaries.map((summary) => `- ${normalizeSummary(summary)}`).join("\n");
  return `## [${revision}] - ${date}\n\n### ${heading}\n\n${bullets}\n`;
}

export const manuscriptSectionMarker = /<!-- versioning:manuscript:start -->[\s\S]*?<!-- versioning:manuscript:end -->/;

// The root README sections that mirror the latest changelog entry. scripts/version.mjs
// writes them and checks them, so a release can never leave a README on an older revision.
export function manuscriptReadmeSection({ revision, summary, locale }) {
  const title = locale === "es"
    ? `## 📄 Cambios del manuscrito (${revision})`
    : `## 📄 Manuscript Changes (${revision})`;
  const footer = locale === "es"
    ? `Consulta el [historial completo del manuscrito](./${manuscriptChangelogPaths.es}) y el [archivo de PDF bilingües](thesis/versions/PDF_ARCHIVE.md).`
    : `For the full manuscript history, see [thesis/CHANGELOG.md](./${manuscriptChangelogPaths.en}) and the [bilingual PDF archive](thesis/versions/PDF_ARCHIVE.md).`;
  return `<!-- versioning:manuscript:start -->\n${title}\n\n${summary}\n\n${footer}\n<!-- versioning:manuscript:end -->`;
}

// Entries are newest first. Re-running a release for the same revision replaces its
// entry instead of duplicating it, matching how the workspace changelog is written.
export function addManuscriptChangelogEntry(changelog, entry, revision) {
  const lines = changelog.split(/\r?\n/);
  const existing = manuscriptChangelogEntries(changelog).find((candidate) => candidate.revision === revision);
  if (existing) lines.splice(existing.start, existing.end - existing.start);
  const next = manuscriptChangelogEntries(lines.join("\n"))[0];
  const index = next ? next.start : lines.length;
  const head = lines.slice(0, index).join("\n").replace(/\n+$/, "");
  const tail = lines.slice(index).join("\n").replace(/^\n+/, "");
  return `${head}\n\n${entry.trim()}${tail ? `\n\n${tail}` : ""}`.replace(/\n*$/, "\n");
}
