# Research change control

The thesis author requested this control on 2026-12-13. Existing objective and research-question wording is preserved. The manuscript currently states analytical propositions and evaluation questions, rather than empirical market hypotheses; the propositions are protected too. The first research-control record establishes a preservation baseline after the authorized notation and explanatory review. It is not approval of proposed new objectives, an advisor decision, or a forecast protocol.

`thesis/research-control.json` stores complete English/Spanish snapshots of the general objective, OE1–OE4, both propositions, and the three questions. Each subsequent record preserves the previous record and stores the complete replacement snapshot, date, reason, decision provenance and explicit approval evidence. The existing `thesis/question-control.json` question history remains intact and must also be updated when questions change. Both checks run through `pnpm thesis:questions:check`, `pnpm language:check`, PDF builds and release verification. The source archive retains both ledgers.

## Approved thesis title

The title in the Faculty Council-approved proposal (July 2026; source document supplied as `propuesta_tesis_micromundo_cex_dex-1.pdf`) is **“Micromundo de simulación multi-agente para el análisis de dinámicas emergentes de liquidez, arbitraje y riesgo en mercados cripto híbridos CEX/DEX.”** This Spanish wording is the controlling title. The English title used in the bilingual manuscript is only its translation: **“Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets.”** Keep this title in every manuscript revision unless the thesis advisory committee or Faculty Council gives explicit written authorization to change it. A change to the research question or objectives does not itself authorize a title change.

Repository change-control approval and institutional academic approval are separate. A `research-control.json` record or GitHub approval token only records the repository workflow; it does not replace any approval required from the directors, advisory committee or Faculty. The objective and question wording carried forward from v0.8.18 is being submitted for that institutional review. The v0.8.19 local candidate is prepared to make the title correction and proposed wording reviewable; its preparation is not evidence that those academic changes were approved or published.

## Propose and approve a change

1. Keep a proposed revision outside the active locked manuscript text. Record the old text or its baseline record, exact proposed English and Spanish text, reason, impact on scope/methods/results, and whether further advisor review is needed. The initial proposals are in [the editorial review](../thesis/editorial-reviews/2026-12-13.md).
2. Obtain explicit approval of the exact wording and reason from an authorized approver (see below). Do not interpret a general editorial request, silence, passing checks or an advisor's unrelated comment as approval.
3. Append a record to `research-control.json` with `status: "approved"`, a unique ID, `previous` pointing to the last record, an ISO date, `approvedBy` set to the authorized approver who commented (`"edwardcalderon"` or `"edcalderon"`), substantive `rationale` and `provenance`, the complete bilingual `claims`, and the approver's `approvalUrl`. Update `activeRecord`. Preserve every historical record. Changes to questions also require the existing question-ledger approval record.
4. Bind approval to the exact candidate with the SHA-256 returned by `approvalDigest(record)` in [the checker](../scripts/check-research-control.mjs). It hashes `JSON.stringify({ claims: record.claims, rationale: record.rationale })`. Store it as `approvalSha256` and request this exact line in a comment by an authorized approver in a repository issue:

   ```text
   APPROVE RESEARCH CHANGE <record-id> <approvalSha256>
   ```

   `approvalUrl` must be that comment's full `https://github.com/edwardcalderon/Master-s-thesis/issues/<number>#issuecomment-<id>` URL. The comment is a decision record, not permission to start experiments whose advisor prerequisites remain unmet. The assistant must not post a comment on the author's behalf.
5. Update the protected source blocks to the approved wording. Run the question guard and `node --test scripts/check-research-control.test.mjs`. Run `node scripts/check-research-control.mjs --base-ref origin/main --verify-approvals` to validate the author comment. CI verifies the comment through GitHub's API, checking its author, URL, decision ID and wording/rationale digest. Offline checks validate text and append-only history but cannot authenticate a remote decision.
6. Prepare a manuscript release with `pnpm release:patch -- --manuscript ...`, then complete the normal PR and release flow. The draft is not published by appending a decision.

If the author approves in chat, preserve the exact instruction and rationale in the proposal's provenance, then have the author confirm the digest in the linked issue comment before changing protected text. Do not fabricate approval evidence. Rejections and superseded proposals stay in the proposal history; they do not become active approval records.

## Authorized approvers

Two GitHub accounts may approve research changes: `edwardcalderon`, the thesis author and repository owner, and `edcalderon`, the main maintainer. The maintainer was added on 2026-12-17 on explicit repository-maintainer instruction. The list is `authorizedApprovers` in [the checker](../scripts/check-research-control.mjs), and the ledger's `approver` remains `edwardcalderon`. CI requires the commenting account to be on the list and to match the record's `approvedBy`, so a comment cannot be recorded under the other account's name. No other account, including a collaborator or the assistant, can approve. Changing the list is a reviewed change to the checker, its tests and this page; it is never a ledger edit. The maintainer's approval does not replace the advisor prerequisites for THESIS-006 or the DATA-001 pause.

## Enforcement limits

The guard prevents accidental or silent wording changes and rejects deleted or rewritten decisions against the Git base. It is a repository check, not a cryptographic restriction on who can edit the checker itself. Repository administrators must require CI and human review through branch rules to enforce it at merge time. No repository-settings change is implied by this editorial review. Advisor approval for THESIS-006 forecast work and the pause on DATA-001 remain separate constraints.

## Repository citations

Use one bibliography citation for the research repository, then descriptive hyperlinks for the exact source, protocol, data or manifest. Use commit-pinned file/directory links for existing evidence; do not point evidence references at a moving branch or an unpublished candidate tag. Link a paper's finding to its specific run manifest and original summary, not only the repository homepage. GitHub documents [commit-pinned permanent links](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files). If a preservation archive is later deposited, cite its actual version-specific DOI; [Zenodo distinguishes version DOIs from a concept DOI](https://zenodo.org/help/versioning). No DOI is claimed or invented here. The manuscript macros suppress repository URLs in anonymous PDFs.

[Español](es/research-change-control.md)
