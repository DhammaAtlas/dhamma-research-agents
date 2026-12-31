# Canonical receipt replay pilot

**Status:** isolated local candidate, not scholarly approval or publication. Public immutable [v180 asset commit](https://github.com/DhammaAtlas/tipitaka-release-assets/tree/1a621f0bb12302541ac571e59e969e3f407e005e). Observed public Git blob IDs independently match the local released assets: manifest 74c09973a1f49889843fd3cb05d6311adc85cbc7, core fcb16d33c6925179ba5ccb4e2e5fa1bd09dbddab, dhp 55b9736433845cdaf65313771addf16d0110fd50, nc-7 6af5dccc6707978214438c79257265b52da368d0. Exact SHA-256, bytes, build ID and paths are in the hash-pinned configuration.

## What is replayed

Manifest 53,076 bytes; core 114,863 bytes; Dhammapada shard 94,982 bytes; Nanda shard 25,796 bytes. Combined four files 288,717 B, but one request reads only manifest + core + selected shard (262,921 B or 193,735 B). Each file capped 256 KiB; pinned set capped 512 KiB. The original BJT Pāli and Sinhala passages are not loaded, reproduced, hashed or interpreted by this adapter. It verifies the corresponding public locator metadata, not a new source-text or scholarly claim. A source-byte replay from a passage itself is a separate operation requiring proper rights, provenance and human review.

| Query | Exact result |
| --- | --- |
| dhp / dhp1 | indexed verse, kn-dhp/0-6, distinct canonical Pāli and BJT Sinhala translation source links |
| nc-7 / nc8.5#s01 | indexed segment, kn-nc-5/30-1 through 30-2, Pāli rows 30:1 and 30:2 aligned to Sinhala row 30:1; three indexed verified links |
| ud / ud1.1#s01 | indexed collection but not supported by pilot |
| dn / dn1 | not indexed in this pinned release |
| dhp / dhp999 | no exact reference in selected shard |

Local graph IDs (including nc8.5#s01) are not native primary edition numbering. BJT anchor/file and exact lane coordinates identify source locator; no invented one-to-one split or native section number. The read-only metadata is distinct from quotation verification, semantic inference, or historical proof. A linked verified-edge count is an upstream index fact only, not a validation of interpretation. Missing and unsupported statuses are coverage limitations, not textual nonexistence.

## Decisions and alternatives

- Fixed release pin + exact manifest/core/shard SHA-256 instead of live latest MCP requests: deterministic, no network at runtime; manually review newer release pins.
- Two selected physical shards (single record and true 2:1 range) instead of broad corpus search or automatically scanning all 116 shards: bounded testable vertical slice with genuine range coverage. Other scoped queries explicitly held.
- Separate source-layer links and quote-free output instead of fetching original text: useful locator metadata with no redistribution of protected text. Does not promote expression/translation readings or establish authorial meaning.
- Independent expected query binding on replay verification instead of trusting a candidate's own query: catches query substitutions even when two offline results are equally held.
- Static results with exact version and source coverage, not probabilistic model ranking. No model, credentials, paid services, broad network or mutation APIs.

## Validation
54/54 local tests with exact pinned gateway, previous five source receipts and actual public canonical assets; zero skip/fail. Nine new targeted checks cover exact single/range replay, selected-shard loading, wrong hash/size, unavailable and unsupported scopes, missing assets, symlink/path rejection, forged links/range/query/status, CLI limits and no scholarly promotion. Hosted CI planned to sparse-checkout only the four public assets at their immutable commit before actual replay; no source bodies or generated data tracked. Original gold evaluation remains 0/30 independently scored. No review approval or public deployment.
