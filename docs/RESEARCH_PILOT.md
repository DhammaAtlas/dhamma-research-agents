# Research pilot v0.1.0 — observed evidence and limits

Date: 31 December 2026. Standalone DhammaAtlas public-code, local-first research project. No external model, private corpus, raw transcript, canonical data mutation, or public deployment was used.

## Exact source and evidence

The existing public [research MCP gateway](https://github.com/DhammaAtlas/dhamma-research-mcp/tree/a104199dc4f2ab23a6723df26fb01882837da48e) was checked out locally at exact Git commit `a104199dc4f2ab23a6723df26fb01882837da48e`, clean tree. Its manifest SHA-256 is `eebcf263e928a318eafeaa68d7c197c732e33ca1a72ff39f950ffaf3faddacfc`; snapshot SHA-256 `97f13becaad68f68a6a3aa1a00f5fef282960b60d47c3e9f12a59bb26612c4e0` (2,006,308 bytes); existing engine SHA-256 `bc27ff00f46281b25e28360d58ec7c94e4e5e4b938043d9123671360415b4bf9`. Those SHA-256 values refer to exact bytes, not the Git commit hash.

The adapter invokes only the existing `corpus_overview` method after checking its read-only tool annotation and the above pins. It uses a bounded, explicitly allowlisted scalar projection; no private source identifiers or primary passages are included. The projected fixture is 1,056 bytes, SHA-256 `ca8f0427c636b2f00da3344c9974e20693c9df00af434a19d68143904ef5d8e6`, exact canonical JSON bytes from the pinned engine. The actual gateway read and offline fixture generated identical bytes and identical demo dossier.

| Claim | Exact projected field | Observed result | Status |
|---|---|---:|---|
| Gateway's pinned ontology concept count | /corpora/ontology/canonical_count | 214 | supported_metadata_only |
| Gateway's historical atlas indexed place count | /corpora/historical_atlas/total_places | 30 | supported_metadata_only |
| Gateway's Jātaka verified story count | /corpora/jataka/verified_stories | 30 | supported_metadata_only |
| Indexed places establish a specific geographic identity of Jambudīpa | No exact compatible historical evidence; place-count metadata is qualification only | not established | held |

The last claim is a deliberate negative test, not a proposed scholarly conclusion. The held ledger edge records `does_not_entail`: indexed metadata counts do not establish ancient geography or a unique textual referent. No canonical Pāli, Sinhala translation, archaeological source, commentary or modern exposition passage is retrieved or verified by this MVP. The above scope reflects the gateway's v0.5 pinned snapshot (ontology v153), *not* newer Tipiṭaka live release counts. Unknown tool, wrong revision or origin fail closed.

Deterministic draft hash: `59736578530786791db0cace78318c7e04a8fadce8d4f82f14f9ef3880bed916`.

## Local verification record

- Node 24.24.0, offline `npm test` plus exact optional actual-gateway integration: **37 passed, 0 failed, 0 skipped**. The test suite includes 32 adversarial contract cases and five positive/structural checks. It detects mismatched hashes/locators, forged self-consistent artifacts, repeated source-family evidence, unknown external origins, mixed private content, stale/expired approval, fake semantic entailment, changed verdicts, unauthorized tools and path traversal.
- `npm run eval`: 30 independent gold questions designed, **0 scored**, 32 adversarial contract cases; no measured scholarly accuracy claim. Independent oracle remains pending.
- `npm run demo`: three metadata results, one explicit held claim, no publication. Actual gateway projection replay matched offline fixture byte-for-byte.
- CLI `demo --write`, `approve`, and `export` smoke-tested using a simulated local test reviewer, not the owner's substantive scholarly approval. Draft confirmation digest exact, one-hour expiry, held result preserved, publication remained unauthorized. Files 0600, output directories 0700. Outputs ignored and excluded from source package.
- CI workflow generated but hosted CI not yet run at this local checkpoint. It checks out the exact existing public gateway into an ignored directory and runs the same integration suite; no credentials persisted, no publishing steps.

## Next research phase

Implement bounded canonical receipt lookup and edition alignment, explicit opposition search, source-family grouping derived from native provenance rather than candidate assertions, and independent blinded evaluation. Before adding private sources or any external model, obtain explicit source-policy and cost approval; no public export tool exists. Do not interpret 37 unit/contract test successes as doctrinal or historical research accuracy.
