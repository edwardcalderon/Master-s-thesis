import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeAbstractText } from "./thesis-text-normalization.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const locales = {
  en: {
    mainSource: "thesis/main.tex",
    questionSource: "thesis/chapters/01-introduction.tex",
    abstractSource: "thesis/chapters/00-abstract.tex",
    questionTarget: "apps/web/src/locales/en.json",
    contentTarget: "packages/content/src/locales/en.json",
    abstractHeading: "Abstract",
    keywordMarker: "\\textbf{Keywords:}",
  },
  es: {
    mainSource: "thesis/es/main.tex",
    questionSource: "thesis/es/chapters/01-introduction.tex",
    abstractSource: "thesis/es/chapters/00-abstract.tex",
    questionTarget: "apps/web/src/locales/es.json",
    contentTarget: "packages/content/src/locales/es.json",
    abstractHeading: "Resumen",
    keywordMarker: "\\textbf{Palabras clave:}",
  },
};

function extractManuscriptRevision(source, sourcePath) {
  const matches = [...source.matchAll(/\\newcommand\{\\revisionManuscrito\}\{([^}]+)\}/g)];
  if (matches.length !== 1 || !/^v\d+\.\d+\.\d+$/.test(matches[0][1])) {
    throw new Error(sourcePath + " must declare exactly one semantic \\revisionManuscrito value.");
  }
  return matches[0][1];
}

function extractMainQuestion(source, sourcePath) {
  const beginMarker = "% QUESTION_LOCK:main:BEGIN";
  const endMarker = "% QUESTION_LOCK:main:END";
  const begin = source.indexOf(beginMarker);
  const end = source.indexOf(endMarker);

  if (begin < 0 || end < 0 || end <= begin || source.indexOf(beginMarker, begin + 1) >= 0 ||
      source.indexOf(endMarker, end + 1) >= 0) {
    throw new Error(sourcePath + " must contain exactly one complete main-question lock block.");
  }

  const lockedText = source.slice(begin + beginMarker.length, end).trim();
  const wrapped = lockedText.match(/^\\emph\{([\s\S]*)\}$/);
  const question = (wrapped ? wrapped[1] : lockedText).replace(/\s+/g, " ").trim();
  if (!question) throw new Error(sourcePath + " must contain the locked main question text.");
  return question;
}

function extractAbstract(source, sourcePath, heading, keywordMarker) {
  const headingMarker = "\\section{" + heading + "}";
  const headingIndex = source.indexOf(headingMarker);
  const bodyStart = headingIndex + headingMarker.length;
  const keywordIndex = source.indexOf(keywordMarker, bodyStart);

  if (headingIndex < 0 || keywordIndex <= bodyStart) {
    throw new Error(sourcePath + " must contain its " + heading + " and keyword sections.");
  }

  const paragraphs = source.slice(bodyStart, keywordIndex)
    .trim()
    .split(/\n\s*\n/)
    .map(normalizeAbstractText)
    .filter(Boolean);
  const keywords = source.slice(keywordIndex + keywordMarker.length)
    .trim()
    .replace(/\.$/, "")
    .split(";")
    .map((keyword) => keyword.trim());

  return { heading, paragraphs, keywords };
}

function changedAbstract(current, expected) {
  return current?.heading !== expected.heading ||
    JSON.stringify(current?.paragraphs) !== JSON.stringify(expected.paragraphs) ||
    JSON.stringify(current?.keywords) !== JSON.stringify(expected.keywords);
}

let hasMismatch = false;
const manuscriptRevisions = new Map();
for (const [language, config] of Object.entries(locales)) {
  const source = await readFile(path.join(root, config.mainSource), "utf8");
  manuscriptRevisions.set(language, extractManuscriptRevision(source, config.mainSource));
}
if (new Set(manuscriptRevisions.values()).size !== 1) {
  throw new Error("The English and Spanish LaTeX sources must declare the same manuscript revision.");
}

for (const [language, config] of Object.entries(locales)) {
  const manuscriptRevision = manuscriptRevisions.get(language);
  const questionSource = await readFile(path.join(root, config.questionSource), "utf8");
  const abstractSource = await readFile(path.join(root, config.abstractSource), "utf8");
  const expectedQuestion = extractMainQuestion(questionSource, config.questionSource);
  const expectedAbstract = extractAbstract(
    abstractSource,
    config.abstractSource,
    config.abstractHeading,
    config.keywordMarker,
  );

  const questionLocalePath = path.join(root, config.questionTarget);
  const questionLocale = JSON.parse(await readFile(questionLocalePath, "utf8"));
  if (typeof questionLocale.question?.main !== "string") {
    throw new Error(config.questionTarget + " is missing the question.main string.");
  }
  const questionMismatch = questionLocale.question.main !== expectedQuestion;

  const contentPath = path.join(root, config.contentTarget);
  const content = JSON.parse(await readFile(contentPath, "utf8"));
  if (!content.thesis?.abstract) throw new Error(config.contentTarget + " is missing thesis.abstract.");
  const abstractMismatch = changedAbstract(content.thesis.abstract, expectedAbstract);
  const revisionMismatch = content.thesis.manuscriptRevision !== manuscriptRevision;

  if (!questionMismatch && !abstractMismatch && !revisionMismatch) continue;
  if (checkOnly) {
    if (questionMismatch) console.error(config.questionTarget + " is out of sync with " + config.questionSource + ".");
    if (abstractMismatch) console.error(config.contentTarget + " thesis.abstract is out of sync with " + config.abstractSource + ".");
    if (revisionMismatch) console.error(config.contentTarget + " thesis.manuscriptRevision is out of sync with " + config.mainSource + ".");
    hasMismatch = true;
    continue;
  }

  if (questionMismatch) {
    questionLocale.question.main = expectedQuestion;
    await writeFile(questionLocalePath, JSON.stringify(questionLocale, null, 2) + "\n");
    console.log("Synchronized " + config.questionTarget + " from " + config.questionSource + ".");
  }
  if (abstractMismatch || revisionMismatch) {
    if (abstractMismatch) content.thesis.abstract = expectedAbstract;
    if (revisionMismatch) content.thesis.manuscriptRevision = manuscriptRevision;
    await writeFile(contentPath, JSON.stringify(content, null, 2) + "\n");
    if (abstractMismatch) console.log("Synchronized " + config.contentTarget + " thesis.abstract from " + config.abstractSource + ".");
    if (revisionMismatch) console.log("Synchronized " + config.contentTarget + " thesis.manuscriptRevision from " + config.mainSource + ".");
  }
}

if (checkOnly && hasMismatch) {
  console.error("Run pnpm thesis:ui:sync to update the website copy from the bilingual manuscript.");
  process.exitCode = 1;
} else if (checkOnly) {
  console.log("Website research questions, abstracts, and manuscript revisions match their bilingual manuscript sources.");
} else {
  console.log("Website research questions, abstracts, and manuscript revisions are synchronized with the bilingual manuscript.");
}
