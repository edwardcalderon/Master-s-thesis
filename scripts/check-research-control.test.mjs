import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  extractBlock, extractTitles, validateControl, approvalDigest, verifyApproval, validateProtectedStructure,
  authorizedApprovers, approvedIds, frozenIds, legacyIds, frameworkSources, idsFor, readFramework,
} from './check-research-control.mjs';
const live = JSON.parse(await readFile(new URL('../thesis/research-control.json', import.meta.url)));
const clone = value => structuredClone(value);
const approvalUrl = 'https://github.com/edwardcalderon/Master-s-thesis/issues/23#issuecomment-123';
// Tests build candidate records on a copy of the ledger whose active record carries a comment URL, so they
// exercise the rules whether or not the live record's approval comment has been read back yet.
const baseline = clone(live);
baseline.records.at(-1).approvalUrl ||= approvalUrl;
baseline.records.at(-1).approvalSha256 = approvalDigest(baseline.records.at(-1));
function candidate(mutate = claims => { claims.prop1.en += ' Proposed clarification.'; }) {
  const control = clone(baseline);
  const claims = clone(baseline.records.at(-1).claims);
  mutate(claims);
  const record = {
    id: 'RC-TEST', date: '2026-12-21', status: 'approved', previous: control.activeRecord,
    rationale: 'Clarify a supporting proposition with an explicitly approved change.',
    provenance: 'Explicit author decision in the linked repository issue discussion.',
    approvedBy: 'edwardcalderon', approvalUrl, claims,
  };
  record.approvalSha256 = approvalDigest(record);
  control.records.push(record); control.activeRecord = record.id;
  return { control, claims, record };
}
const activeClaims = baseline.records.at(-1).claims;

test('the approved proposal framework is the active snapshot', () => {
  assert.deepEqual(Object.keys(activeClaims).sort(), [...approvedIds].sort());
  assert.equal(idsFor(activeClaims), approvedIds);
  assert.equal(idsFor(baseline.records[0].claims), legacyIds);
  assert.equal(authorizedApprovers.includes(baseline.records.at(-1).approvedBy), true);
  validateControl(baseline, activeClaims, baseline);
});

test('the six specific objectives and the single question carry the approved Spanish wording', () => {
  assert.match(activeClaims.title.es, /^Micromundo de simulación multi-agente/);
  assert.match(activeClaims.main.es, /^¿Qué patrones emergentes de liquidez, arbitraje, volatilidad y riesgo/);
  assert.match(activeClaims.general.es, /^Diseñar, implementar y analizar un micromundo/);
  assert.match(activeClaims.oe1.es, /^Caracterizar, a partir del estado del arte/);
  assert.match(activeClaims.oe3.es, /^Implementar cuatro tipos mínimos de agentes/);
  assert.match(activeClaims.oe4.es, /línea base, shock de precio, retiro de liquidez y cascada de ventas/);
  assert.match(activeClaims.oe6.es, /notebooks y guías reproducibles/);
  assert.equal(Object.keys(activeClaims).filter(id => /^oe\d$/.test(id)).length, 6);
  assert.ok(!('h2' in activeClaims) && !('h3' in activeClaims));
});

test('unapproved title, question, objective and proposition edits fail', () => {
  for (const id of approvedIds) {
    const changed = clone(activeClaims); changed[id].es += ' Cambio no autorizado.';
    assert.throws(() => validateControl(baseline, changed, baseline), /Protected wording/);
  }
});

test('the approved proposal wording cannot be replaced by an ordinary approved record', () => {
  for (const id of frozenIds) {
    const { control, claims } = candidate(next => { next[id].es += ' Cambio posterior.'; });
    assert.throws(() => validateControl(control, claims, baseline), /frozen/);
  }
  // Supporting propositions are protected but not frozen: an ordinary approved record may amend them.
  const { control, claims } = candidate(); validateControl(control, claims, baseline);
});

test('written institutional authorization is the only way to reopen frozen wording', () => {
  const { control, claims } = candidate(next => { next.oe5.es += ' Aclaración autorizada.'; });
  control.records.at(-1).institutionalAuthorization = 'Acta del comité asesor del 2027-02-01 que autoriza el cambio.';
  control.records.at(-1).approvalSha256 = approvalDigest(control.records.at(-1));
  validateControl(control, claims, baseline);
  control.records.at(-1).institutionalAuthorization = 'sí';
  assert.throws(() => validateControl(control, claims, baseline), /frozen/);
});

test('the earlier claim set cannot be reinstated after the approved framework', () => {
  const { control } = candidate();
  const old = baseline.records[0].claims;
  control.records.at(-1).claims = clone(old);
  control.records.at(-1).approvalSha256 = approvalDigest(control.records.at(-1));
  assert.throws(() => validateControl(control, old, baseline), /cannot be replaced by the earlier claim set/);
});

test('prior decision cannot be overwritten or removed', () => {
  const changed = clone(baseline); changed.records[0].rationale += ' overwritten';
  assert.throws(() => validateControl(changed, activeClaims, baseline), /history is immutable/);
  changed.records = []; assert.throws(() => validateControl(changed, activeClaims, baseline));
});

test('append requires exact wording, reason, chain and explicit evidence', () => {
  const { control, claims } = candidate(); validateControl(control, claims, baseline);
  for (const field of ['approvalUrl', 'approvedBy', 'rationale', 'approvalSha256', 'previous']) {
    const bad = clone(control); bad.records.at(-1)[field] = '';
    assert.throws(() => validateControl(bad, claims, baseline));
  }
  control.records.at(-1).claims.prop2.es += ' Altered after approval.';
  assert.throws(() => validateControl(control, claims, baseline), /digest/);
});

test('duplicated or reversed source markers fail', () => {
  assert.equal(extractBlock('% RESEARCH_LOCK:oe1:BEGIN\n Text here \n% RESEARCH_LOCK:oe1:END', 'oe1'), 'Text here');
  assert.throws(() => extractBlock('% RESEARCH_LOCK:oe1:BEGIN\n% RESEARCH_LOCK:oe1:BEGIN\n% RESEARCH_LOCK:oe1:END', 'oe1'));
  assert.throws(() => extractBlock('% RESEARCH_LOCK:oe1:END\n% RESEARCH_LOCK:oe1:BEGIN', 'oe1'));
});

test('the title must be identical in PDF metadata and on both title pages', () => {
  const title = 'Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets';
  const page = '{\\LARGE\\bfseries Agent-Based Simulation Microworld for\\\\\n  Analyzing Emergent Liquidity, Arbitrage, and\\\\\n  Risk Dynamics in Hybrid CEX/DEX Crypto Markets\\par}';
  const source = `pdftitle={${title}},\n${page}\n${page}`;
  assert.equal(extractTitles(source), title);
  assert.throws(() => extractTitles(source.replace('Emergent', 'Dynamic')), /identical/);
  assert.throws(() => extractTitles(`pdftitle={${title}},\n${page}`), /both print the title/);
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
  assert.throws(() => validateControl(swapped, activeClaims, baseline), /ledger approval authority/);
});

async function manuscript(locale) {
  const directory = new URL(locale === 'en' ? '../thesis/' : '../thesis/es/', import.meta.url);
  const read = file => readFile(new URL(file, directory), 'utf8');
  return {
    framework: await read(frameworkSources.framework),
    supporting: await read(frameworkSources.supporting),
  };
}

test('unapproved new objectives and propositions cannot bypass the existing blocks', async () => {
  for (const locale of ['en', 'es']) {
    const { framework, supporting } = await manuscript(locale);
    validateProtectedStructure(framework, supporting);
    assert.throws(() => validateProtectedStructure(framework.replace('\\end{enumerate}', '\\item Unapproved seventh objective.\n\\end{enumerate}'), supporting));
    assert.throws(() => validateProtectedStructure(framework, supporting + '\n% RESEARCH_LOCK:prop3:BEGIN\nUnapproved claim.\n% RESEARCH_LOCK:prop3:END'));
    assert.throws(() => validateProtectedStructure(framework.replace('% RESEARCH_LOCK:oe1:END', '% RESEARCH_LOCK:oe1:END\nUnapproved expansion.'), supporting));
    assert.throws(() => validateProtectedStructure(framework + '\n% QUESTION_LOCK:h2:BEGIN\n\\emph{A second question.}\n% QUESTION_LOCK:h2:END', supporting));
  }
});

test('the manuscript text of both editions equals the active ledger snapshot', async () => {
  assert.deepEqual(await readFramework(), activeClaims);
});
