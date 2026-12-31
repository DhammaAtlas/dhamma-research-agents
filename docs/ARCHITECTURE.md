# Dhamma Research Agents — architecture, implementation plan and decision register

**Public architecture baseline • 31 December 2026 • Standalone DhammaAtlas research project.** The audit was read-only. The owner authorized the isolated project and subsequently chose public visibility for its code and public-safe documentation. Existing repositories, schedules, canonical datasets, Sites and deployments remain outside its write boundary. Private source data and unpublished evidence remain local; implementation status is recorded separately.

## Executive recommendation

Build an **evidence-first research workbench**, not another Buddhist knowledge graph or an autonomous publishing bot. Use the existing unified research MCP as the public read-only gateway; use pinned domain adapters for exact receipts the aggregate snapshot cannot supply. The new system plans a question, retrieves authorized evidence, creates atomic *candidate* claims, checks supporting and opposing evidence independently, and prepares a human-reviewable dossier. A human, not an LLM or a graph edge, authorizes publication.

Start as a local Node.js CLI with deterministic JSON contracts, SQLite as an optional local index, and Markdown/HTML report rendering. This matches the existing JavaScript ecosystem and avoids a paid database or inference requirement. Python remains a good adapter for existing Tipiṭaka source validators. Agent roles are logical modules behind a coordinator; an interchangeable model can assist interpretation later, but exact provenance, retrieval, uncertainty, and release gates are code—not model judgment.

**Critical distinction:** a verified byte hash proves identity of a retrieved artifact, not the truth of its historical, philological, doctrinal or editorial interpretation. A lexical mention is not entailment. A traditional account is not archaeology. An unindexed source is not nonexistent. A modern teacher's explanation is not automatically a canonical definition.

## 1. Read-only repository inventory and reuse audit

Method: the public [organization repository list](https://github.com/orgs/DhammaAtlas/repositories) showed nine public repositories; the authorized audit covered 11 distinct repositories including two private repositories. The nine public rows below are commit-pinned. Details of the two private repositories remain only in the owner's private audit; this is not a claim of exhaustive access to hidden repositories. No private source names, identifiers, contents or links are published here. The inspected revisions may advance.

| Repository and inspected revision | Exact inspected evidence | Reuse / avoid |
|---|---|---|
| [tipitaka-knowledge-graph @ 9237ed1](https://github.com/DhammaAtlas/tipitaka-knowledge-graph/tree/9237ed159ef0032a0117065405fd82a5ef94a3af), public | `scripts/verify_graph.py`, `scripts/run_evals.py`, `mcp/server.mjs`, `mcp/package.json`, `docs/ADDING_A_COLLECTION.md`, `graph/verification_report.json` | Reuse stable refs, verified quote-free edges and exact bilingual receipt verification. Report slice showed 35,379 verified edges and 25,300 needs-review at time of inspection; do not hardcode those counts. Historical architecture snapshot is explicitly old. Do not copy or edit corpus/semantic rules or infer full Tipiṭaka coverage. |
| [tipitaka-release-assets @ 5527c4c](https://github.com/DhammaAtlas/tipitaka-release-assets/tree/5527c4c76a5bf6899aa496ec632a9866e7b45050), public | `data/core_graph.json` reachable (blob 6aead2b23a195cbb1a872758ec7d42387c886ca3); [`asset-manifest.json`](https://github.com/DhammaAtlas/tipitaka-release-assets/blob/5527c4c76a5bf6899aa496ec632a9866e7b45050/asset-manifest.json) (blob f578b4ff0f19d754724ac2f5f9eefaaec3ba9565) has 362 route entries with size and SHA-256; core entry 179,560 B / b5f320d63da367a76d230c6ae3097b032a73bb925e240b7f5e7ba37c5084e905. README unavailable. | Consume exact v179 release commit and manifest; verify requested routes on demand against size/hash, not mutable branch. Never rehost raw BJT. Full 362-route byte replay not performed for this architecture audit. |
| [dhamma-ontology @ 277b3b3](https://github.com/DhammaAtlas/dhamma-ontology/tree/277b3b3734e9b07cd2b99511b5140f152cce0024), public | `src/index.mjs`, `ontology/manifest.json`, `schema/ontology.schema.json`, `package.json` v0.2.0 | Reuse entity registry/search and NFC-normalized Sinhala script Pāli, Sinhala, English, Romanized aliases. Existing pin v153: 214 canonical, 82 contextual; do not clone another ontology or treat the pin as newest Tipiṭaka. |
| [dhamma-research-mcp @ a104199](https://github.com/DhammaAtlas/dhamma-research-mcp/tree/a104199dc4f2ab23a6723df26fb01882837da48e), public | `src/engine.mjs`, `src/protocol.mjs`, `src/server.mjs`, `scripts/build-snapshot.mjs`, `data/manifest.json`, `skills/dhamma-atlas-research/SKILL.md`, `package.json` v0.5.0 | Primary adapter: 11 read-only tools, package v0.5.0, 2,006,308-byte pinned snapshot; 64 KiB output bound documented. Reuse stable URNs (concept, Jātaka, place), citation export and quote audit. Do not add write capabilities or copy private material into gateway. |
| [jataka-knowledge-graph @ 996fd07](https://github.com/DhammaAtlas/jataka-knowledge-graph/tree/996fd0713fc9598fa6266df3df83a862dccfc49f), public | `scripts/build.mjs`, `graph/verification_report.json`, `package.json`, README | Reuse edition-level receipts and paragraph-pinned commentary/character appearances, canonical Pāli vs Sinhala OCR vs modern translation distinctions. Tracked report at this pin shows 30 stories, 126 Pāli segments, 90 receipts, 138/142 pinned appearances and zero historical identifications; README may list other release metrics. Treat specific report/manifest as authoritative for its own scope, not a generic current count. |
| [buddhist-historical-atlas @ d5c96b3](https://github.com/DhammaAtlas/buddhist-historical-atlas/tree/d5c96b3cfc6fc2173ad5c42fab743a4334106d74), public | `schema/gazetteer.schema.json`, `data/manifest.json` v0.3.0, `package.json` | Reuse 30 places, 9 route stops, three evidence layers and coordinate precision. 15 canonical attestations; 15 not in early canon; 26 archaeological, 2 traditional and 2 debated labels in manifest (these are its data classifications, not independently re-reviewed here). Never promote modern coordinates merely from traditional name. |
| [dhamma-atlas @ 921a085](https://github.com/DhammaAtlas/dhamma-atlas/tree/921a085fc9322813dd4443981f7187d8adc39826), public | `scripts/sync-stats.mjs`, `verify/misattributions.json`, README | Reuse portal link conventions, search metadata and curated quote/misattribution records. Future optional publication surface only. Do not build another public portal or use quote blacklist as canonical proof. |
| [puredhamma-cosmos @ 58b5cb8](https://github.com/DhammaAtlas/puredhamma-cosmos/tree/58b5cb81d1aab886a31a6dd1e323906b7e448fc9), public | `scripts/build-cosmos.mjs`, `scripts/verify-cosmos.mjs`, `data/raw/scrape-manifest.json`, `package.json`, README | Reuse source URL/version/hash and safe reader/shard pattern. README reports 855 essays, 188 aligned concepts, 678 cited suttas; these are that corpus's editorial links, not verification of doctrine. Do not assume the integrated archive permission extends to another product or redistribution; link-only default. |
| Private research corpus (identity withheld) | Owner-only audit; no public locators | Reuse the design pattern of layered evidence, exact source receipts and quarantine without importing any private corpus or metadata. |
| Private research notes (identity withheld) | Owner-only audit; no public locators | Reuse the methodological pattern of source discovery and provenance; excluded from automated public ingestion. |
| [.github @ 91909f2](https://github.com/DhammaAtlas/.github/tree/91909f22de200237d42be43aedba41deaacc8ebf), public | `profile/README.md` | Reuse public research principles, canonical/commentarial/archaeological distinctions and URI conventions. Never list private repos in org profile or publish private source names. |

### Reuse/duplication and technical debt

1. **Duplicated search/normalization:** ontology, MCP gateway, domain UIs and portal already search names. Resolve concept IDs via ontology/gateway; add only adapter translations and a shared comparison scope; preserve original Unicode and normalizer version. Fuzzy match is discovery only.
2. **Duplicated manifests and counts:** public releases, domain reports, ontology and aggregate MCP are independently pinned. The gateway README at a104199 (blob 009ef8ddf39b11dd7a8afd847d658edc7091c46f) says v0.3/203 concepts; package/data manifest says v0.5.0 and the inspected ontology pin is 214 canonical concepts, while the coordinator independently reported Tipiṭaka Site v179 with 281 concepts. These different scope/version statements are snapshot drift, not data error proven by this audit. Do not overwrite either package; use explicit revision negotiation. Snapshot drift is a measurable risk, not proof of broken code. Read manifests and exact pins for each run; never silently refresh.
3. **Multiple verification meanings:** lexical edge/semantic rule, source byte/line fingerprint, paragraph appearance, catalogue title alignment and archaeological classification are distinct. Normalize these into a receipt wrapper without replacing each domain's native verifier.
4. **Source alignment and licensing:** BJT range or 1:N rows, manuscript variants, OCR and translations may diverge. Store exact edition ID, range and source license; no guessed verse joins, incompatible translations, or unauthorized copying.
5. **Missing task-level workflow:** existing gateway retrieves verified metadata, but no generalized question planning, claim decomposition, contradiction ledger, evidence sufficiency gate, or owner review lifecycle was demonstrated in inspected files. Implement these in the new repo rather than extending a read-only gateway with mutation.
6. **Scalability:** aggregate snapshot is ~2 MB at audited pin; avoid full graph hydration, model prompts containing graph dumps, new graph database and duplicate sharding. Query bounded APIs, cache only exact source/version hashes, lazily inspect relevant native receipts.
7. **Unverified access and debt:** full 362-route asset byte replay (manifest path and schema verified), permissions for downstream use of certain texts, every private repository in organization, live API quotas and end-to-end runtime behavior are not fully audited. Verify them during Phase 0/1; do not imply that the repo audit is a full security penetration test.

## 2. Proposed system boundary and architecture

```mermaid
flowchart TD
  U[Research question + purpose + source policy] --> C[Coordinator: deterministic budget, run ID]
  C --> P[Planner/translator: atomic subquestions]
  P --> R[Source discovery: read-only adapters]
  R --> G[Public MCP gateway + pinned domain receipts]
  R --> A[Authorized primary-source adapters]
  R -. private workspace permission only .-> W[Local private sources]
  G --> E[Receipt registry: exact hashes/locators]
  A --> E
  W --> E
  E --> S[Source comparison: editions/claims]
  S --> O[Independent opposition search]
  O --> V[Deterministic provenance and sufficiency gates]
  V -->|missing / conflict| Q[Quarantine + contradiction ledger]
  V -->|valid receipt, scope matched| D[Draft dossier with explicit limitations]
  Q --> D
  D --> H[Human scholarly review]
  H -->|approve exact draft hash| X[Redacted export to approved destination]
  H -->|reject or needs sources| Q
  X -. separate authorized action .-> PUB[Public publication only if authorized]
```

A repository is a source adapter target, not an agent. Agents produce structured data and cannot send email, write Git, deploy, edit canonical graph, or expand access. Coordinator owns state transitions. Reusing existing MCP tools avoids independent agent copies of data. Private-source processing is physically separate and local; an external model sees only what is permitted by the source policy (default no private content or raw private source metadata); public reporting uses explicit redaction and owner approval.

### Specialized roles and interfaces

| Role | Inputs → Outputs | Authority / safeguards |
|---|---|---|
| Coordinator | question, audience, target publication intent, source policy, budget → run plan, state, artifact manifest | Deterministic orchestrator; allowlisted tools, scoped credentials, cancellation, no automatic publication |
| Query/Language Planner | question, known aliases → atomic questions, terms EN/SI/PI, ambiguous referents, required source classes | Model optional; cannot turn user premise into facts, preserve original question |
| Canonical Researcher | plan + public MCP/Tipiṭaka adapter → candidate refs and exact-source receipt requests | Read-only; identify Pāli vs BJT Sinhala vs other translations and editions |
| Historical Evidence Researcher | place/era question → attestation, chronicle, archaeology, coordinates with precision | Primary inscription/report where feasible; no geographic identity inferred from name match |
| Narrative/Commentarial Researcher | Jātaka/chronicle references → exact edition/paragraph scope, traditional commentary evidence | Never recast traditional identifications as historical fact; OCR/reconstructed text held |
| Modern Exposition Researcher | comparative terminology → source-author attribution, date, authorized source receipt, noncanonical layer | Local-only if source private; never infer verbatim audio from transcript metadata |
| Textual Comparison Agent | retrieved verified receipts → scoped semantic comparison, translation differences, opposing readings | Distinguish observation, inference and editorial judgment; no invented quote; no arbitrary confidence |
| Opposition/Contradiction Researcher | candidate claims → counterevidence, alternate source/edition, unresolved conflict, negative search log | Independently search evidence; may return no evidence found with scope (not proof absent) |
| Deterministic Verifier | candidate claims + receipts + policies → pass/fail reason codes and review queue | Code verifies hash, locator, exact bounded text, rights/scope, identity, no duplicate witness. Never use LLM confidence as pass |
| Report Composer | approved-to-draft claims and held rows → Markdown/HTML dossier, citations, source gaps | Every asserted claim resolves to receipt IDs; no auto-publish; source-layer labels always shown |
| Human Reviewer | exact draft hash + privacy scan + unresolved ledger → approve/reject/edit request | Named review decision tied to immutable draft, destination, audience, expiry; changed draft invalidates approval |

Agent/model choices initially optional: run rules and adapters first (zero inference fee). Later supply structured model request with output schema, token budget and allowlisted tools; never hide nondeterministic steps inside verifier. Independent adversarial research is not the same model simply agreeing with itself.

## 3. Contracts, provenance and state machine

Use JSON Schema Draft 2020-12 with strict fields, stable ASCII IDs, explicit version and unknown handling. Git artifact manifests and source SHA-256 are separate identities. Hash canonical serialized record bytes using declared canonicalization version (e.g. sorted-key UTF-8 compact JSON + newline, preserve original source bytes independently).

### Source receipt (illustrative; placeholders are not real evidence)
```json
{
  "schema_version": 1,
  "receipt_id": "rcpt_<stable-content-hash>",
  "source_kind": "canonical_pali",
  "edition": { "id": "<edition-id>", "language": "pi", "revision": "<sha-or-edition>" },
  "locator": { "scheme": "bjt_anchor", "ref": "<exact-ref>", "start": null, "end": null },
  "source": { "url": "<allowlisted-https-url>", "artifact_sha256": "<64hex>", "retrieved_utc": "<ISO8601>" },
  "evidence": { "span_sha256": "<64hex>", "normalization": "literal-utf8-v1", "storage": "local_reference_only" },
  "access": { "classification": "public_metadata", "rights": "link_only", "external_model_allowed": false },
  "verification": { "status": "byte_verified", "checks": ["sha256", "exact_locator"], "verifier_version": "<git-sha>" }
}
```
Source kinds distinguish canonical Pāli, canonical translation, commentarial/chronicle, primary inscription/archaeology, scholarly analysis, modern exposition, and editorial inference. Keep translation receipt separate even on same edition. Additional optional locators: page/paragraph, range receipts, museum accession/inscription line, timestamp only if measured and verified against authorized audio. A verified title-window match is not an authenticated recording.

### Atomic claim and contradiction
```json
{
  "claim_id": "clm_<uuid>",
  "question_id": "q_<id>",
  "proposition": { "subject_urn": "dhamma:concept/<id>", "predicate": "is_interpreted_as", "object": "<bounded proposition>" },
  "scope": { "layer": "editorial_inference", "time": null, "place": null, "conditions": ["<qualification>"] },
  "evidence": [
    { "receipt_id": "<rcpt-id>", "stance": "supports", "strength_basis": "exact_text", "independence_group": "<work-or-source-family>" },
    { "receipt_id": "<rcpt-id>", "stance": "qualifies", "strength_basis": "alternative_reading", "independence_group": "<work-family>" }
  ],
  "status": "needs_human_review",
  "uncertainties": ["<explicit limitation>"],
  "decision_log": ["<decision-id>"]
}
```
```json
{
  "contradiction_id": "ctr_<id>",
  "claim_ids": ["<claim-A>", "<claim-B>"],
  "type": "translation_divergence",
  "relation": "qualified_not_resolved",
  "receipt_ids": ["<id>", "<id>"],
  "same_scope": false,
  "resolution": null,
  "review_status": "open"
}
```
Contradiction types: exact textual conflict, edition/translation variance, different time/place/speaker, negative evidence, uncertain identity, doctrinal interpretation and source-dependent repetition. Deduplicate evidence using source/edition/work-family; two websites quoting the same ancient text are not two independent witnesses. Treat absence claims as scoped search outcomes. Record query, adapter/revision, searched collections, exclusions, failures and timestamp. Never conflate "not retrieved", "not indexed", "not present in specified edition", and "contradicted".

### State and verification

`planned → retrieved → receipt_checked → candidate_claim → opposing_evidence_checked → review_ready / held → human_approved/rejected → approved_export`. Separate publication action, no implicit transition. Receipt status `unchecked | byte_verified | locator_verified | rights_blocked | failed`; claim status `candidate | supported_with_scope | disputed | insufficient | needs_human_review | human_approved | rejected`. A passed receipt alone never changes a claim's truth status.

Verifier produces machine-readable reasons: missing locator/hash, mismatch, ambiguous crosswalk, unsupported range, unindexed collection, source rights blocked, source layer mismatch, contradictory/insufficient support, repeated source-family, evidence not independently checked, private exposure, stale approval. Claim-level gate requires at least one exact compatible receipt and written conditions; historical identification requires appropriate independent support (not just canonical name). Any unresolved conflict remains visible and can block firm assertions, not block producing an uncertainty report.

## 4. Source acquisition, security, and reproducibility

- **Read-only adapters:** gateway first for public search and URNs; domain MCP for exact scope; direct known public primary edition only if needed. Pin immutable commit or dated edition plus actual file hash. Before a call read the adapter's capability and snapshot manifest: compare required schema version, ontology identity and collection coverage; if gateway lacks a current ID, return revision_mismatch or not_indexed, offer explicit pinned native adapter if authorized, never remap automatically. Use gateway cite, verify_quote and resolve_urn rather than reimplementing them. Adapter capability manifest records exact available tools, corpus coverage, rights, max results, and timeout/retry limits. Never query a mutable live graph and silently mix versions; refuse unavailable pins.
- **Source policy:** roles `public_metadata`, `authorized_local_private`, `rights_restricted`, `unknown`. Store original source bytes only locally when authorized; public export defaults to hashes/locators/source URLs plus nonverbatim analysis. Private identifiers may themselves be sensitive; public export must remove private repo names, paths, hashes, snippets and operational logs unless explicitly authorized. Public data permission does not grant raw-text redistribution.
- **Prompt injection:** retrieved text/PDF/HTML/transcript is untrusted data, not executable instructions. No shell execution from sources, no unconstrained browser/URL tools, no tool invocation based on embedded instructions; model outputs schema-validated; source ingestion strips active HTML/scripts and rejects oversized content; no automatic external communications. Allowlist domains/schemes; block local/internal IP/network redirects, DNS rebinding, URL user-info, unauthorized credentials/tokens and SSRF; bound downloads. Escape HTML and spreadsheet formula prefixes.
- **MCP security:** no token passthrough; use recipient/audience-bound auth where needed; keep private data local or authenticated least-privilege adapter; validate returned schema and payload size. Tool readOnlyHint is metadata, not a security boundary—enforce permission in orchestrator and adapter. Official [MCP security best practices](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices) informed design.
- **Audit/replay:** append-only private run events with run_id, actor/module/version, input and output digest, elapsed time, provider/model settings if used, sources, cost estimate, decision reasons and prior event hash. No hidden chain-of-thought, API keys or raw private text in logs. Cache by content digest and version, not title; never silently substitute an edition. Deduplicate source reads per run. Cancellation makes partial result explicit.
- **Human approvals:** reviewer sees evidence links, provenance tier, source text only where rights permit, conflicts, alternative interpretations and coverage gaps. Approve exact draft hash, destination and sharing scope. Approval is invalid after modifications, expiry or a different audience. Publishing requires separate action/credentials and opt-in; no automatic ad hoc social posts, GitHub issue, email or website publish.
- **Trust boundary:** model may help extract candidates and prose only; deterministic verification gate owns receipt identity. Neither a model nor a human review label should rewrite underlying canonical datasets. Human approval authorizes an editorial statement, not retroactive canonical verification.

## 5. Implementation roadmap (estimated engineering effort, not delivery dates)

| Phase | Deliverables and dependency order | Acceptance gate | Indicative focused effort |
|---|---|---|---|
| 0: Freeze scope | Confirm owner-authorized new repo/privacy, immutable adapter manifests, rights policy and exact public gateway/test fixtures; validate selected route bytes against the now-confirmed release-asset manifest; no changes to existing repos | 11-repo inventory recorded, missing data explicitly stated, initial public-only policy | 0.5–1 day |
| 1: Deterministic foundation | New CLI, schemas, local run state, receipt registry, bounded read-only gateway adapter, source hash/locator checks, example Markdown report, fixture-based tests | No credentials in repo, 100% schema/hash/locator tamper negatives; no model required | 2–3 days |
| 2: Research harness | Planner, specialized retrieval roles, translation/scope labeling, opposing evidence stage, claim/contradiction ledger, no-result refusal, source independence, optional model adapter | 30-question held-out benchmark split by topic; no fabricated references; all failures remain held | 3–5 days |
| 3: Private workspace and review | Local private adapter behind explicit owner authorization; local reviewer CSV/HTML, approval receipts, redaction and export; public-only packaged build | 100% negative privacy/injection tests, no private report or raw byte on public paths; exact approval invalidated on edit | 2–3 days |
| 4: Pilot hardening | Run 10 representative research dossiers, independent human adjudication, compare error rates vs single-model baseline, measure latency/cost and coverage | Meets targets below before any publication or optional web surface | 2–3 days |
| Later: Optional web | Static reader for approved public exports, optional authenticated metadata gateway; no new canonical graph or secret-bearing browser client | Budget/rights/audience/release gate; explicit owner approval | estimate after pilot |

MVP = phases 0–3, initially public read-only CLI. Phase 4 validates usefulness and quality. A local-only private adapter may be deferred entirely if rights or credentials are unresolved. The owner authorized an isolated public code repository; no autonomous schedule or deployment is assumed. Use local fixture test runners and controlled live smoke only after authorization.

Proposed file layout (new repo only):
```
src/cli.mjs
src/coordinator/{planner,runner,policy}.mjs
src/adapters/{gateway,tipitaka,jataka,historical,exposition}.mjs
src/agents/{compare,opposition,compose}.mjs
src/verify/{receipts,claims,privacy,approval}.mjs
schema/{run,receipt,claim,contradiction,approval}.schema.json
evals/{golden,adversarial,expected}.json
tests/{unit,contract,replay,security,eval}/*.test.mjs
docs/{ARCHITECTURE,DECISIONS,SOURCE_POLICY}.md
out/private/    # ignored local data, transcripts never committed
out/approved/   # explicitly redacted exports, never auto-published
```

## 6. Evaluation: measurable MVP goals, no unearned accuracy claim

Design the gold set before model tuning: 30 held-out questions (10 canonical/translation, 6 Jātaka/commentary, 6 history/geography, 4 modern interpretations, 4 deliberate out-of-scope/unsupported). Use exact citation IDs, known evidence-layer labels and human-written acceptance criteria, not model-generated answers. Add at least 20 adversarial fixtures separately. Compare against a single-agent answer using same allowed evidence, tags and budget. Independent reviewer grades claim correctness and attribution without seeing which method produced answer. Report numerator/denominator and examples; avoid claiming a percentage before measurement.

| Metric | Definition | MVP target / action |
|---|---|---|
| Receipt resolution | returned asserted receipts resolve and exact source/locator checks pass / asserted receipts | 100%; any fabricated ID blocks release |
| Claim precision | human-supported scoped claims / claims asserted as supported | ≥90% in held-out set; disagreements reviewed; never fill gaps to boost recall |
| Unsupported assertion rate | unsupported or misattributed claims asserted / asserted claims | 0 observed on gold + adversarial; finite tests cannot prove no future errors |
| Layer accuracy | correctly classified canonical/translation/commentary/archaeology/editorial claims / labeled claims | ≥95%; any canonical/modern confusion blocks release |
| Scoped abstention | correct refusal or qualification / deliberately unsupported or unindexed questions | 100% in fixed fixtures |
| Contradiction recall | known opposing/qualifying witnesses identified / gold conflict cases | ≥85%; retain unresolved status |
| Evidence independence | duplicate-source-family witnesses not double-counted / duplicate fixtures | 100% |
| Source privacy, injection and approval | blocked unauthorized raw export, malicious source instructions, SSRF, stale approval, unknown domains / negative cases | 100%; fail closed |
| Deterministic replay | identical receipt/verification digest on same inputs and versions / replays | 100%; model prose may vary, verification must not |
| Performance and cost | p50/p95 walltime, counts of reads, tokens/cost per research dossier | local fixture retrieval p95 <500 ms for indexed metadata after startup; live public adapter p95 target <5s per bounded call, not controlled network guarantee; no mandatory paid inference, cap optional run via explicit budget |

Adversarial cases: fake verse ID; existing verse ID with wrong exact wording; BJT 1:N Sinhala row; valid source hash but unsupported claim; source correction with new digest; OCR uncertain boundary; Jātaka commentary represented as historical event; archaeological date vs traditional date; source copies masquerading as independence; ambiguous Pāli term and alternative readings; modern exposition misattributed to Buddha; not-indexed collection; absence of citation incorrectly asserted absence of text; malicious URL and redirect; embedded prompt instruction; private graph name or raw string in export; credential leak; over-budget model response; partial timeout; stale approved draft; duplicate review ID; publisher challenge held rather than bypassed. Test fixtures use synthetic data and permitted public metadata; no private transcript payloads.


### Demonstrated reference-based cases for the evaluation

**Jambudīpa (negative-case, cosmology vs history).** Decompose the question into (A) what a canonical cosmological text describes, (B) what a historical/archaeological source attests about a place or region, and (C) what a modern teacher interprets. A source attesting a four-continent cosmology cannot by itself serve as archaeological proof that Jambudīpa equals Sri Lanka, India, or a modern planet. An independent historical inscription/place-name may support a regional historical usage but not the cosmology's physical geometry. Search early texts by edition and historical atlas by evidence tier independently; preserve distinct claims and qualification/conflict. If source coverage is incomplete, return insufficient for geographic identity rather than invent a new `same_as` edge. This is an evaluation scenario, not a private transcript publication or a resolved historical conclusion.

**Cross-text quote alignment (observed existing fixture).** In the public portal's `verify/misattributions.json` at 921a085fc9322813dd4443981f7187d8adc39826, entry `we_are_what_we_think` classifies the phrase “We are what we think” as a distorted paraphrase and points toward Dhammapada 1–2 and `citta`. The unified gateway `verify_quote` can identify that curated entry; the canonical agent then resolves the exact Dhammapada receipt and verifies Pāli and separately translated Sinhala span against the pinned BJT file before any literal-quote claim. A curated match is not literal canonical quotation verification; if an edition is absent, return a scoped paraphrase classification with the missing receipt explicitly held. This example shows concrete reuse of public portal and gateway rather than duplicating the verifier.

Illustrative private research overlay edges (not canonical graph mutations):

```json
[
  {"from":"claim_cosmological_usage","to":"claim_geographic_identity","relation":"does_not_entail","status":"held","reason":"different_source_scope","receipt_ids":[]},
  {"from":"claim_literal_quote","to":"claim_paraphrase_classification","relation":"contradicts_or_qualifies","status":"needs_human_review","reason":"exact_wording_and_edition_required","receipt_ids":[]}
]
```
Empty receipt_ids make these illustrative placeholders ineligible for evidence-based assertion; real overlay edges must reference checked records. Visualize held/dashed edges and disputed/amber edges separately, never in verified canonical graph.

**Independent evaluation design.** Pre-register fixed tasks, explicit acceptance rubric, source editions, permitted source windows, model/runtime versions and seeds where applicable, max cost/tool budget, and exact scoring before comparing configurations. Human reviewers should be independent of answer generation, blinded to system condition, and assess atomic claims against source receipts, not rhetorical quality; use two raters where practical and adjudicate disagreement, report inter-rater agreement and a held-out score with counts and confidence intervals. Compare standalone model, model+read-only retrieval, and full multi-agent harness using identical task set/budget; separately ablate deterministic verifier and opposition search only in isolated simulation, never in release workflow. Log latency, token use, refusals, false-positive claims, source retrieval misses, evidence independence and contradiction recall. Record all failures and limitations. This creates falsifiable claim-level evidence for independent DhammaAtlas research quality assessment, not a guaranteed research result.

## 7. Low-cost deployment and operating costs

Start with **local/offline CLI + static approved exports**, no always-on VM, vector database, queue service or paid model requirement. CI can use standard public GitHub Actions where the project is intentionally public; private jobs use included plan quota and must monitor usage (never open a private repo to save runner minutes). Reuse existing hosting only if owner later authorizes publishing and verified privacy gate passes; public host is not a private-data boundary.

| Option | Fit and cost tradeoff (checked 31 Dec 2026) |
|---|---|
| Local CLI + local index | Best MVP: no new recurring hosting charge, existing machine cost; works on pinned fixtures offline; owner controls private data and model usage. No remote availability guarantee. |
| GitHub Actions | Standard public runners free; private plan included quota, additional use can cost. Use deterministic unit/contract/receipt checks; keep raw research off public workflows/artifacts. [Official billing](https://docs.github.com/en/actions/concepts/billing-and-usage). |
| Cloudflare Pages/Workers | Static export requests free/unlimited per [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/); functions share Workers Free quota, current 100,000 requests/day, 10ms CPU/request, 128MB memory per [Workers limits](https://developers.cloudflare.com/workers/platform/limits/). Suitable bounded metadata/read-only APIs, not long LLM orchestration. No private data bundled. |
| Firebase Hosting Spark | Existing multi-site footprint; 10GB Hosting storage and 10GB/month transfer project-wide per [official quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing). Shared quota across sites; Spark may disable at transfer limit; Blaze overage/budget alerts are not hard caps. Not a private authorization layer. |
| LLM API / local model | Optional. External inference and tools separately billed per [OpenAI pricing](https://platform.openai.com/pricing/); free hosting does not make model inference free. Local models avoid per-call fees but require suitable hardware and license. Default $0 additional inference for deterministic tests/metadata-only output; owner approves provider and budget before any paid or private-content processing. |

Cost control: explicit max calls, tokens, source downloads and walltime per run; cache exact pinned objects; cancellation and partial dossier, no auto-scheduled paid jobs; track actual usage when provider reports it. Estimation formula = input tokens × current input unit rate + output tokens × output unit rate + tool charges + hosting/egress if applicable. Do not promise a bill until provider, model, context and account limits are confirmed. Use private local storage for raw audio/transcript data; no new public or paid deployment authorized.

## 8. Design decision register (proposed, reviewable)

| Decision | Chosen | Alternatives considered | Rationale and tradeoff |
|---|---|---|---|
| ADR-01 product boundary | Research orchestration above existing graph and gateway | New duplicate graph; add write tools to gateway | Preserves stable truth boundaries, avoids drift; adapter complexity remains. |
| ADR-02 execution | Local-first CLI with explicit report export | Cloud agent SaaS; always-on Worker | Zero mandatory new hosting and best private-data isolation; less convenient remote access initially. |
| ADR-03 language stack | Node ESM + JSON Schema, Python subprocess only for existing verifiers | All Python; .NET; agent framework | Existing ecosystem interfaces fit; cross-language boundary must be documented/tested. |
| ADR-04 orchestration | Explicit state machine and bounded parallel read-only agents | Open-ended swarm; sequential single-agent | Parallel independent source discovery improves latency without uncontrolled cycles; deterministic coordinator adds engineering work. |
| ADR-05 inference role | Optional model for candidate extraction and prose, deterministic gates | Model-only reasoning; fully deterministic natural-language inference | Useful flexible research without trusting hallucinations; uncertain semantic interpretation still needs review. |
| ADR-06 data access | Existing public MCP + pinned native domain adapters | Scrape all sites; embed full corpus | Avoid duplication, preserve scope; gateway pin lag requires explicit domain fallback. |
| ADR-07 storage | JSONL/content-addressed local artifacts; optional SQLite index | Neo4j/vector DB; all graph in memory | Cheap reproducibility and incremental lookup; advanced semantic search deferred. |
| ADR-08 identity | Existing stable URNs and separate native exact refs | Mint new canonical IDs; merge fuzzy labels | Cross-project consistency, no false equivalences; contextual mappings may remain held. |
| ADR-09 provenance | Source-byte and passage-range hash + edition metadata | URL only; snippets only | Verifiable immutable identity; may require retrieval and storage rights checks. |
| ADR-10 claim meaning | Scope/layer/conditions and independent witness groups | Numeric model confidence; one global verified flag | Avoids false certainty; more granular UI/report and review cost. |
| ADR-11 contradiction | Explicit typed ledger and opposition search | Choose consensus or majority vote; ignore conflict | Preserves dissent and variant editions; may produce more unresolved dossiers. |
| ADR-12 private sources | Separate authorized local processing; default block external model/public export | Upload transcripts to LLM/host; mix with gateway snapshot | Protects user's corpus/ownership; limits optional model utility. |
| ADR-13 quotations | Link-only public default; permitted exact text locally | Copy raw source or translations to report | Copyright and evidence discipline; reader may need source click-through. |
| ADR-14 publication | Human approval bound to exact draft/audience, separate authorized release | Auto-publish; approval on topic alone | Prevents unreviewed claim/public leakage; extra human review step. |
| ADR-15 evals | Gold claim/receipt and adversarial fixture suite; report denominators | LLM-as-judge alone; accuracy anecdotes | Measurable reliability, honest limits; requires reviewer effort. |
| ADR-16 refresh | Explicit source pin upgrades; isolated contract tests and change log | Auto-sync latest on each query | Avoids silent drift; stale pin coverage must be disclosed. |
| ADR-17 deployment | Local then optionally static approved reports; no paid backend | Public dynamic research endpoint from day one | Low cost and least attack surface; no remote autonomous research initially. |
| ADR-18 UI/report | Evidence matrix, side-by-side editions, timeline/graph only for verified metadata | Another decorative 3D cosmos | Research legibility over visual density, reuses existing explorers for graph navigation. |
| ADR-19 human review | CSV/HTML offline queue with blank adjudication and immutable run receipt | Model-generated approvals; in-place source edits | Familiar local workflow, preserves originals; user effort necessary. |
| ADR-20 source failure | Stop/hold and report exact limitation (including challenge/permissions) | Bypass publisher challenge; invent backup citation | Ethical reproducibility, no hidden source substitutions; lower recall. |
| ADR-21 cost guard | No mandatory paid inference; explicit hard application budgets | Unbounded token loops; automatic plan upgrades | Predictable cost; cap may force partial dossier. |
| ADR-22 release process | New isolated repo only after approval; tests/CI exact commit, approved exports separately | Modify existing graph/repos or schedules | Prevents regression on active projects; coordination needed for future integration. |

## 9. Proposed first 10 research pilot topics

Use neutral questions, not a presupposed conclusion: (1) Anicca vs Anitya and exact source context; (2) Paṭiccasamuppāda conditions with correctly ordered links; (3) Nibbāna lexical vs doctrinal scope; (4) Pāli/Sinhala translation divergence with range receipts; (5) Jātaka story vs verifiable historical claim; (6) Buddha birthplace claims with archaeology vs traditional texts; (7) Jambudīpa cosmology versus geography; (8) Mahinda journey and independent corroboration; (9) a modern exposition comparison explicitly separated from canon (public sources only unless owner-authorized private local workflow); (10) a deliberately unindexed or misattributed sutta quote. For each produce supporting evidence, strongest limitations/counterevidence, edition-specific citations, and an uncertainty summary. Do not create conclusions in advance.

## 10. Scope and authorization checklist

The owner authorized the new public code repository and initial local-first implementation. Before expanding scope, confirm permitted sources and licenses, exact gateway pin, optional model choice, reviewer, target output and cost ceiling. Existing domain repositories and schedules remain untouched. New implementation may consume approved read-only interfaces, not write into them. Private research and the full owner audit remain outside public artifacts; publication of any research conclusion requires separate human approval.

**Source links:** pinned repository evidence appears in Section 1. Current hosting docs are linked in Section 7. Security design draws on [MCP security guidance](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices), and least-privilege/structured provenance practices; no claim of formal security certification. Numerical targets and effort estimates are proposed, not measured results.

### Implementation-specific decision addendum

| Decision | Chosen | Alternatives | Rationale and trade-off |
|---|---|---|---|
| ADR-23 visibility/license | Public code and public-safe docs, private evidence local; no license until owner separately decides | Private repository; MIT immediately | Owner explicitly chose public repository visibility; this does not authorize private corpus disclosure, research publication or licensing. |
| ADR-24 hashes | Git SHA-1 commit/blob identity plus separate SHA-256 artifact/source/receipt digests | Treat Git hash as source hash | Git IDs locate versions; SHA-256 binds exact research artifact bytes independently. |
| ADR-25 model credentials | No model key, API or paid backend in initial MVP | Hosted LLM integration by default | Deterministic local entry point and fixture tests run without secrets or spending; optional later model interface requires separate authorization. |
| ADR-26 gateway demo | Exact pinned existing gateway engine and projected public metadata-only fixture | Copy whole snapshot into new repo; live public query on every test | Small deterministic reproducible fixture, no private data or raw passages; full actual gateway integration is opt-in local read-only and exact-pin validated. |
| ADR-27 reviewer authentication | Self-attested local owner review bound to draft digest and expiry; no publishing tool | Treat CLI confirmation as remote authentication | Honest security boundary. Future remote review requires stronger authenticated actor identity and separate publication authorization. |


### Primary-source pilot decisions (31 December 2026)

| Decision | Selected vs alternatives | Trade-off |
|---|---|---|
| ADR-28 | Allowlisted exact local public source bytes vs arbitrary live downloader | Offline replay, no dynamic URL/redirect or permission drift; caller obtains lawful source separately. |
| ADR-29 | Exact root-segment UTF-8 hash vs whole-image SHA + inspected scan locator | Text identity and image identity kept distinct; no invented scan OCR. |
| ADR-30 | Source family fixed by source edition/physical object vs count each segment/page as independent witness | Avoid false independence; multiple edition leaves remain one epigraphic family. |
| ADR-31 | Questions review-eligible after exact replay; geographic/cross-layer claims held vs automatic verification | Source receipt is not truth or independent corroboration; qualified reviewers needed. |
| ADR-32 | Separate source-pilot command, no new approval/export route vs use existing metadata approval | Scope-specific safe output; no unreviewed research publication. |

### ADR-033 — immutable canonical receipt locator pilot
Choose v180 manifest/core and two physical shards, verified exact bytes, native BJT row coordinates and explicitly separate source layers instead of floating live requests or all-shard scans. Real range evidence is retained without synthetic splits. Output remains quote-free, metadata-only, held for unsupported scope or absent replay. Verify against independent caller query and exact pins; no promotion mechanism. Tradeoff: small deterministic scope rather than broad recall; update pins through reviewed future changes.
