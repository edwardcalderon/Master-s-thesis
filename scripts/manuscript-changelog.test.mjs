import test from "node:test";
import assert from "node:assert/strict";
import {
  addManuscriptChangelogEntry,
  manuscriptChangelogEntries,
  manuscriptChangelogEntry,
  manuscriptChangelogSummary,
  manuscriptReadmeSection,
  manuscriptRevisionFrom,
  manuscriptSectionMarker,
} from "./manuscript-changelog.mjs";

const header = "# Manuscript changelog\n\nIntroduction.\n";
const entry = (revision, date, summaries, locale = "en") =>
  manuscriptChangelogEntry({ revision, date, locale, summaries });

test("reads the single manuscript revision macro", () => {
  assert.equal(manuscriptRevisionFrom("\\newcommand{\\revisionManuscrito}{v0.8.17}", "main.tex"), "v0.8.17");
  assert.throws(() => manuscriptRevisionFrom("no macro", "main.tex"), /exactly one/);
  assert.throws(
    () => manuscriptRevisionFrom("\\newcommand{\\revisionManuscrito}{v0.8.1}\\newcommand{\\revisionManuscrito}{v0.8.2}", "main.tex"),
    /exactly one/,
  );
});

test("a new entry goes below the header and above older entries", () => {
  const first = addManuscriptChangelogEntry(header, entry("v0.8.14", "2026-12-02", ["Older."]), "v0.8.14");
  const second = addManuscriptChangelogEntry(first, entry("v0.8.17", "2026-12-13", ["Newer.", "Second note."]), "v0.8.17");
  assert.deepEqual(manuscriptChangelogEntries(second).map((item) => item.revision), ["v0.8.17", "v0.8.14"]);
  assert.ok(second.startsWith(header.trimEnd()));
  assert.match(manuscriptChangelogSummary(second, "v0.8.17", "file"), /^### Summary\n\n- Newer\.\n- Second note\.$/);
  assert.ok(second.endsWith("\n") && !second.endsWith("\n\n"));
});

test("re-adding a revision replaces its entry instead of duplicating it", () => {
  const once = addManuscriptChangelogEntry(header, entry("v0.8.17", "2026-12-13", ["First."]), "v0.8.17");
  const again = addManuscriptChangelogEntry(once, entry("v0.8.17", "2026-12-14", ["Second."]), "v0.8.17");
  assert.equal(manuscriptChangelogEntries(again).length, 1);
  assert.equal(manuscriptChangelogEntries(again)[0].date, "2026-12-14");
  assert.equal(addManuscriptChangelogEntry(again, entry("v0.8.17", "2026-12-14", ["Second."]), "v0.8.17"), again);
});

test("Spanish entries use the Spanish heading and multi-line summaries collapse", () => {
  const text = entry("v0.8.17", "2026-12-13", ["Línea uno\n   línea dos"], "es");
  assert.match(text, /### Resumen\n\n- Línea uno línea dos\n$/);
});

test("the README section carries the revision, the entry body and the full-history link", () => {
  const changelog = addManuscriptChangelogEntry(header, entry("v0.8.17", "2026-12-13", ["Newer."]), "v0.8.17");
  const summary = manuscriptChangelogSummary(changelog, "v0.8.17", "file");
  const english = manuscriptReadmeSection({ revision: "v0.8.17", summary, locale: "en" });
  const spanish = manuscriptReadmeSection({ revision: "v0.8.17", summary, locale: "es" });
  assert.match(english, /^<!-- versioning:manuscript:start -->\n## 📄 Manuscript Changes \(v0\.8\.17\)\n\n### Summary\n\n- Newer\.\n\n/);
  assert.match(english, /\(\.\/thesis\/CHANGELOG\.md\).*\n<!-- versioning:manuscript:end -->$/);
  assert.match(spanish, /## 📄 Cambios del manuscrito \(v0\.8\.17\)/);
  assert.match(spanish, /\(\.\/thesis\/CHANGELOG\.es\.md\)/);
  assert.ok(manuscriptSectionMarker.test(english) && manuscriptSectionMarker.test(spanish));
  const readme = `intro\n\n${manuscriptReadmeSection({ revision: "v0.8.14", summary: "### Summary\n\n- Old.", locale: "en" })}\n\nrest`;
  assert.equal(readme.replace(manuscriptSectionMarker, english), `intro\n\n${english}\n\nrest`);
});

test("a missing or empty entry is rejected", () => {
  const changelog = addManuscriptChangelogEntry(header, entry("v0.8.14", "2026-12-02", ["Older."]), "v0.8.14");
  assert.throws(() => manuscriptChangelogSummary(changelog, "v0.8.17", "file"), /no populated changelog entry/);
  assert.throws(() => manuscriptChangelogSummary(`${header}\n## [v0.8.17] - 2026-12-13\n\n`, "v0.8.17", "file"), /no populated/);
});
