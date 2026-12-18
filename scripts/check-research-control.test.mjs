import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extractBlock, validateControl, approvalDigest, verifyApproval, validateProtectedStructure, authorizedApprovers } from './check-research-control.mjs';
const baseline = JSON.parse(await readFile(new URL('../thesis/research-control.json', import.meta.url)));
const clone = value => structuredClone(value);
const actual = baseline.records.at(-1).claims;
function candidate() {
  const control = clone(baseline);
  const claims = clone(actual);
  claims.oe3.en += ' Proposed scope change.';
  const record = {
    id: 'RC-TEST', date: '2026-12-13', status: 'approved', previous: control.activeRecord,
    rationale: 'Clarify the scope of the factorial comparison with an explicitly approved change.',
    provenance: 'Explicit author decision in the linked repository issue discussion.',
    approvedBy: 'edwardcalderon',
    approvalUrl: 'https://github.com/edwardcalderon/Master-s-thesis/issues/23#issuecomment-123', claims,
  };
  record.approvalSha256 = approvalDigest(record);
  control.records.push(record); control.activeRecord = record.id;
  return { control, claims, record };
}
test('preserved bilingual baseline passes', () => validateControl(baseline, actual, baseline));
test('unapproved objective, question and proposition edits fail', () => {
  for (const id of ['general', 'oe1', 'oe3', 'main', 'h2', 'h3', 'prop1', 'prop2']) {
    const changed = clone(actual); changed[id].es += ' Cambio no autorizado.';
    assert.throws(() => validateControl(baseline, changed, baseline), /Protected wording/);
  }
});
test('prior decision cannot be overwritten or removed', () => {
  const changed = clone(baseline); changed.records[0].rationale += ' overwritten';
  assert.throws(() => validateControl(changed, actual, baseline), /history is immutable/);
  changed.records = []; assert.throws(() => validateControl(changed, actual, baseline));
});
test('append requires exact wording, reason, chain and explicit evidence', () => {
  const { control, claims } = candidate(); validateControl(control, claims, baseline);
  for (const field of ['approvalUrl', 'approvedBy', 'rationale', 'approvalSha256', 'previous']) {
    const bad = clone(control); bad.records.at(-1)[field] = '';
    assert.throws(() => validateControl(bad, claims, baseline));
  }
  control.records.at(-1).claims.oe3.es += ' Altered after approval.';
  assert.throws(() => validateControl(control, claims, baseline), /digest/);
});
test('duplicated or reversed source markers fail', () => {
  assert.equal(extractBlock('% RESEARCH_LOCK:oe1:BEGIN\n Text here \n% RESEARCH_LOCK:oe1:END', 'oe1'), 'Text here');
  assert.throws(() => extractBlock('% RESEARCH_LOCK:oe1:BEGIN\n% RESEARCH_LOCK:oe1:BEGIN\n% RESEARCH_LOCK:oe1:END', 'oe1'));
  assert.throws(() => extractBlock('% RESEARCH_LOCK:oe1:END\n% RESEARCH_LOCK:oe1:BEGIN', 'oe1'));
});
test('GitHub evidence must be an exact approval by the author', async () => {
  const { record } = candidate();
  const comment = { user: { login: 'edwardcalderon' }, html_url: record.approvalUrl,
    body: `APPROVE RESEARCH CHANGE ${record.id} ${record.approvalSha256}` };
  const mock = value => async () => ({ ok: true, json: async () => value });
  await verifyApproval(record, authorizedApprovers, mock(comment));
  await assert.rejects(verifyApproval(record, authorizedApprovers, async () => ({
    ok: false, status: 403, statusText: 'Forbidden', json: async () => ({}),
  })), /HTTP 403 Forbidden/);
  await assert.rejects(verifyApproval(record, authorizedApprovers, mock({ ...comment, user: { login: 'someone-else' } })));
  await assert.rejects(verifyApproval(record, authorizedApprovers, mock({ ...comment, body: 'Looks good' })));
  await assert.rejects(verifyApproval(record, authorizedApprovers, mock({ ...comment, body: comment.body.replace(record.approvalSha256, 'different-digest') })));
  await assert.rejects(verifyApproval(record, authorizedApprovers, mock({ ...comment, html_url: record.approvalUrl.replace('#issuecomment-123', '#issuecomment-999') })));
});

test('the main maintainer may approve, but the record must name the account that commented', async () => {
  assert.deepEqual(authorizedApprovers, ['edwardcalderon', 'edcalderon']);
  const { control, claims, record } = candidate();
  const mock = value => async () => ({ ok: true, json: async () => value });
  const byMaintainer = { ...record, approvedBy: 'edcalderon' };
  const comment = { user: { login: 'edcalderon' }, html_url: record.approvalUrl,
    body: `APPROVE RESEARCH CHANGE ${record.id} ${record.approvalSha256}` };
  control.records.at(-1).approvedBy = 'edcalderon';
  validateControl(control, claims, baseline);
  await verifyApproval(byMaintainer, authorizedApprovers, mock(comment));
  // A comment by one authorized account cannot be recorded as another account's approval.
  await assert.rejects(verifyApproval({ ...record, approvedBy: 'edwardcalderon' }, authorizedApprovers, mock(comment)));
  // The account must be on the allowlist, in both the ledger record and the live comment.
  control.records.at(-1).approvedBy = 'someone-else';
  assert.throws(() => validateControl(control, claims, baseline), /authorized approver/);
  await assert.rejects(verifyApproval({ ...record, approvedBy: 'someone-else' }, authorizedApprovers,
    mock({ ...comment, user: { login: 'someone-else' } })));
  // The ledger-level authority is still the thesis author and cannot be swapped silently.
  const swapped = clone(baseline); swapped.approver = 'edcalderon';
  assert.throws(() => validateControl(swapped, actual, baseline), /ledger approval authority/);
});

test('unapproved new objectives and hypotheses cannot bypass the existing blocks', async () => {
  const objectives = await readFile(new URL('../thesis/chapters/05-objectives.tex', import.meta.url), 'utf8');
  const propositions = await readFile(new URL('../thesis/chapters/04-hypotheses.tex', import.meta.url), 'utf8');
  validateProtectedStructure(objectives, propositions);
  assert.throws(() => validateProtectedStructure(objectives.replace('\\end{enumerate}', '\\item Unapproved fifth objective.\n\\end{enumerate}'), propositions));
  assert.throws(() => validateProtectedStructure(objectives, propositions + '\n\\section{New hypothesis}\nUnapproved claim.'));
  assert.throws(() => validateProtectedStructure(objectives.replace('% RESEARCH_LOCK:oe1:END', '% RESEARCH_LOCK:oe1:END\nUnapproved expansion.'), propositions));
});
