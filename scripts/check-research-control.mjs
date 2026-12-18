import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ledgerPath = 'thesis/research-control.json';
const ids = ['general', 'oe1', 'oe2', 'oe3', 'oe4', 'prop1', 'prop2', 'main', 'h2', 'h3'];
// GitHub accounts whose comments count as explicit approval. The ledger's own `approver` stays the thesis
// author and repository owner; `edcalderon` was added as main maintainer on explicit repository-maintainer instruction (2026-12-17).
// Widening this list is a reviewed change to this file, never a ledger edit.
export const authorizedApprovers = ['edwardcalderon', 'edcalderon'];
const fail = (condition, message) => assert.ok(condition, message);
function git(args, options = {}) {
  try { return execFileSync('git', args, { cwd: root, ...options }); }
  catch (error) {
    // Restricted runtimes can report EPERM after a successful child has exited.
    if (error.status === 0 && error.stdout != null) return error.stdout;
    throw error;
  }
}

export function extractBlock(source, id, prefix = 'RESEARCH_LOCK') {
  const begin = `% ${prefix}:${id}:BEGIN`;
  const end = `% ${prefix}:${id}:END`;
  fail(source.split(begin).length === 2 && source.split(end).length === 2,
    `Exactly one complete ${prefix} block is required for ${id}.`);
  const start = source.indexOf(begin) + begin.length;
  fail(source.indexOf(end) > start, `Reversed lock markers for ${id}.`);
  return source.slice(start, source.indexOf(end)).trim().replace(/\s+/g, ' ');
}

export function validateProtectedStructure(objectives, propositions) {
  const blocks = [...objectives.matchAll(/% RESEARCH_LOCK:([^:]+):BEGIN/g)].map(match => match[1]);
  assert.deepEqual(blocks, ['general', 'oe1', 'oe2', 'oe3', 'oe4'],
    'The approved objective inventory cannot change without updating research control.');
  fail((objectives.match(/\\section\{/g) ?? []).length === 3,
    'Objective sections cannot be added or removed silently.');
  fail((propositions.match(/\\section\{/g) ?? []).length === 4,
    'New hypotheses, propositions or questions require an explicit approved control update.');
  const list = objectives.match(/\\begin\{enumerate\}(?:\[[^\n]*\])?([\s\S]*?)\\end\{enumerate\}/);
  fail(list, 'The specific-objective list is missing.');
  let outside = list[1].replace(/% RESEARCH_LOCK:oe[1-4]:BEGIN[\s\S]*?% RESEARCH_LOCK:oe[1-4]:END/g, '');
  fail((outside.match(/\\item\b/g) ?? []).length === 4,
    'The approved four-objective inventory cannot change silently.');
  outside = outside.replace(/\\item\b/g, '').trim();
  fail(outside === '', 'Every specific-objective statement must be inside its protected block.');
}

export function approvalDigest(record) {
  return createHash('sha256').update(JSON.stringify({
    claims: record.claims, rationale: record.rationale,
  })).digest('hex');
}

export function validateControl(control, actual, baseline) {
  fail(control.schemaVersion === 1 && control.records?.length > 0, 'Research control needs a baseline.');
  fail(control.approver === 'edwardcalderon', 'The thesis author is the ledger approval authority.');
  const seen = new Set();
  for (const [index, record] of control.records.entries()) {
    fail(record.id && !seen.has(record.id), 'Research decision IDs must be unique.');
    seen.add(record.id);
    fail(/^\d{4}-\d{2}-\d{2}$/.test(record.date), 'A dated research decision is required.');
    fail(record.rationale?.trim().length >= 30 && record.provenance?.trim().length >= 30,
      'Every research decision needs a substantive reason and provenance.');
    fail(record.status === (index === 0 ? 'preserved-baseline' : 'approved'),
      'Only the initial record may preserve a baseline; later changes require approval.');
    fail(Object.keys(record.claims ?? {}).sort().join() === [...ids].sort().join(),
      'Every decision must preserve the complete objective, proposition and question snapshot.');
    for (const id of ids) for (const locale of ['en', 'es']) {
      fail(record.claims[id]?.[locale]?.length > 20, `Missing ${locale}.${id}.`);
    }
    if (index > 0) {
      fail(record.previous === control.records[index - 1].id, 'Decisions must form an append-only chain.');
      fail(authorizedApprovers.includes(record.approvedBy), 'Explicit approval by an authorized approver is required.');
      fail(/^https:\/\/github\.com\/edwardcalderon\/Master-s-thesis\/issues\/\d+#issuecomment-\d+$/.test(record.approvalUrl ?? ''),
        'Approval must link to an explicit author comment in this repository.');
      fail(record.approvalSha256 === approvalDigest(record), 'Approval digest does not bind this wording and rationale.');
    }
  }
  fail(control.activeRecord === control.records.at(-1).id, 'Active research record must be the latest decision.');
  if (baseline) {
    fail(control.approver === baseline.approver, 'Approval authority cannot change silently.');
    fail(control.records.length >= baseline.records.length, 'Research decision history cannot be shortened.');
    baseline.records.forEach((record, index) => {
      assert.deepEqual(control.records[index], record, 'Research decision history is immutable; append a decision.');
    });
  }
  assert.deepEqual(actual, control.records.at(-1).claims,
    'Protected wording changed without a matching approved decision. Keep proposals separate until explicitly approved.');
}

export async function verifyApproval(record, approvers = authorizedApprovers, fetcher = fetch) {
  const commentId = record.approvalUrl.match(/issuecomment-(\d+)$/)[1];
  const response = await fetcher(`https://api.github.com/repos/edwardcalderon/Master-s-thesis/issues/comments/${commentId}`, {
    headers: { Accept: 'application/vnd.github+json',
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
  });
  fail(response.ok,
    `Cannot verify explicit author approval with GitHub (HTTP ${response.status} ${response.statusText}).`);
  const comment = await response.json();
  const login = comment.user?.login;
  fail(approvers.includes(login) && login === record.approvedBy && comment.html_url === record.approvalUrl,
    'Approval comment must be authored, at the recorded URL, by the authorized approver named in the record.');
  fail(comment.body?.split(/\r?\n/).some(line => line.trim() ===
    `APPROVE RESEARCH CHANGE ${record.id} ${record.approvalSha256}`),
    'Author comment must explicitly approve this decision ID and exact wording/rationale digest.');
}

export async function checkResearchControl() {
  const control = JSON.parse(await readFile(path.join(root, ledgerPath), 'utf8'));
  const actual = Object.fromEntries(ids.map(id => [id, {}]));
  for (const locale of ['en', 'es']) {
    const directory = locale === 'en' ? 'thesis/chapters' : 'thesis/es/chapters';
    const objectives = await readFile(path.join(root, directory, '05-objectives.tex'), 'utf8');
    const propositions = await readFile(path.join(root, directory, '04-hypotheses.tex'), 'utf8');
    const problem = await readFile(path.join(root, directory, '02-problem-and-state-of-the-art.tex'), 'utf8');
    validateProtectedStructure(objectives, propositions);
    for (const id of ids) {
      actual[id][locale] = ['main', 'h2', 'h3'].includes(id)
        ? extractBlock(id === 'main' ? problem : propositions, id, 'QUESTION_LOCK')
        : extractBlock(id.startsWith('prop') ? propositions : objectives, id);
    }
  }
  const baseIndex = process.argv.indexOf('--base-ref');
  const baseRef = baseIndex >= 0 ? process.argv[baseIndex + 1] : 'HEAD';
  fail(baseRef && !baseRef.startsWith('--'), '--base-ref requires a Git ref.');
  const baseCommit = git(['rev-parse', '--verify', baseRef], { encoding: 'utf8' }).trim();
  let baseline;
  // A missing file is permitted only for the first introduction of this ledger.
  try { git(['cat-file', '-e', `${baseCommit}:${ledgerPath}`], { stdio: 'ignore' }); }
  catch (error) { if (error.status !== 128 && error.status !== 1) throw error; }
  const exists = git(['ls-tree', '--name-only', baseCommit, ledgerPath], { encoding: 'utf8' }).trim();
  if (exists) baseline = JSON.parse(git(['show', `${baseCommit}:${ledgerPath}`], { encoding: 'utf8' }));
  validateControl(control, actual, baseline);
  // Network evidence is required in CI; offline local checks still validate all content and history.
  if (process.argv.includes('--verify-approvals') || process.env.CI === 'true') {
    for (const record of control.records.slice(1)) await verifyApproval(record, authorizedApprovers);
  }
  console.log(`Research control passed: 10 bilingual objectives, propositions and questions match ${control.activeRecord}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await checkResearchControl();
