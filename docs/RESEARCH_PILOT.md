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

## Next pilot candidate — Jambudīpa source-scope (31 December 2026)

Question for independent review: how do AN3.80 and AN9.21 use Jambudīpa, and can these establish exact modern geography? How should the independently dated Rummindei inscription be handled? This is a quote-free evidence review fixture, not an adjudicated historical study.

Primary source: MS Pāli root edition, Mahāsaṅgīti Tipiṭaka Buddhavasse 2500, Dhamma Society 2005, Bilara adaptation. [Publication register at pin](https://github.com/suttacentral/bilara-data/blob/407bcb3a058a255100a084a35a5e32ef80fae43e/_publication.json), record scpub64 Public Domain Mark; register 328420 B SHA-256 0cb996338b4a2669e76f8c677a978b2817460c856f77bef63e589aa8fd3a9aab. Other publication entries include a respectful request against AI-derived uses; no translation text is used in the pilot, supplied to a model, stored or trained upon. Only the source-specific ancient root entry is used for deterministic local hash replay.

| Source | Edition/locator | Exact bytes / SHA-256 |
|---|---|---|
| [AN3.80](https://github.com/suttacentral/bilara-data/blob/407bcb3a058a255100a084a35a5e32ef80fae43e/root/pli/ms/sutta/an/an3/an3.80_root-pli-ms.json) | MS root :4.2 world-system enumeration; :9.8 conditional royal rule | 5059 / 5ae572068b8ec739057790be23274596cc2d5de98276805522a782943fb9edaf |
| [AN9.21](https://github.com/suttacentral/bilara-data/blob/407bcb3a058a255100a084a35a5e32ef80fae43e/root/pli/ms/sutta/an/an9/an9.21_root-pli-ms.json) | MS root :1.1/:2.1/:3.1 groups compared | 1318 / 26ca816e70c4d19af45b89509374716cd586d166d250d5f23c539aee112fdf63 |
| [Rummindei p164](https://archive.org/download/InscriptionsOfAsoka.NewEditionByE.Hultzsch/page/n338.jpg) | Hultzsch 1925 CII I, section III lines 1–5, translation A–B | 3041116 / cc19dc50ed50f250f63b9d2a46f7df6a892de73bccdc3ebd39c4fbb65e8facbe |
| [Rummindei plate](https://archive.org/download/InscriptionsOfAsoka.NewEditionByE.Hultzsch/page/n339.jpg) | upper impression facing p164 (NOT lower Nigali Sagar image) | 1219456 / 7d53e8df57aa1b4750b6249ca97eb57143784520a8cc2b3451c2bc1ce9a35bf9 |
| [Rummindei p165](https://archive.org/download/InscriptionsOfAsoka.NewEditionByE.Hultzsch/page/n340.jpg) | translation C, top continuation only | 2728471 / c6e9d765d2be499f88f8a45decc0b9fe7b1115b63b59684fadf858c0a86c3303 |

[IA item metadata](https://archive.org/metadata/InscriptionsOfAsoka.NewEditionByE.Hultzsch) declares Public Domain Mark. Three page images visually inspected, including the five-line upper impression. This is one inscription witness/source family, not three separate sources. Its 20th regnal year dates the epigraphic witness approximately to the 3rd century BCE, not the date of Buddha's birth; Hultzsch edition 1925 is a later source edition. Inscription edition and page identities do not constitute a new decipherment, contemporary eyewitness proof, or geographical conclusion. Exact five selected root Pāli segments are hashed as unmodified UTF-8 strings; scan hash binds whole exact image and bibliographic locator, not an OCR/line transcription. No source images or text in repo/public report.

Review framing: AN3.80 cosmological enumeration and conditional contextual singular may coexist without contradiction. AN9.21 comparison does not supply modern coordinates. A later dated epigraphic attribution is a distinct source genre and does not resolve cosmological semantics. Two stronger inference questions remain held non-entailment; four narrow source-scope questions may be eligible for independent readers only after exact byte replay. No asserted historical or doctrinal conclusion verified.

Actual local run: 45/45 passed (37 original + 8 new) with real pinned gateway and all five private local public source bytes; 0 skip/fail. Offline metadata-only mode 5 recorded hashes, 0 replay, all six held. Actual replay 5 exact files, 2 source families, 4 scope questions eligible for independent review, 2 held, 0 verified scholarly claims. 30 existing gold questions remain 0 scored. Hosted CI not asserted at local checkpoint. See immutable pin for segment hashes, rights, source URLs and scope; source input outside repo. No external model, no publishing or canonical data mutation.

Next: independent qualified readers review, opposing-source evidence with exact permissions and witnesses, blind gold adjudication. No automatic promotion.

## Canonical locator lookup vertical slice (v180)

The separate [receipt replay pilot](CANONICAL_RECEIPT_PILOT.md) independently verifies pinned public release assets. Two physical shards are supported, including actual 2:1 alignment. Output is locator-only, not original BJT text, and does not approve any doctrinal or historical claim.
