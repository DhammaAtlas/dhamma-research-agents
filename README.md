# Dhamma Research Agents

Public-code, local-first [**DhammaAtlas**](https://dhamma.lankaatlas.org/) & [**LankaAtlas.org**](https://lankaatlas.org/) research workbench. Private research remains local. This MVP is an **evidence harness**, not a chatbot, a new canonical graph, a public website, or a research-accuracy claim. It uses the existing read-only Dhamma Research MCP gateway at an exact revision. No model key, paid API, raw private content, or deployment required.

- **Planned Subdomain:** `research.lankaatlas.org` *(in development — track progress in this repository)*
- **LankaAtlas Main Portal:** https://lankaatlas.org/
- **DhammaAtlas Portal & Quote Verifier:** https://dhamma.lankaatlas.org/ ([`/verify/`](https://dhamma.lankaatlas.org/verify/))
- **Public Read-Only MCP Endpoint (No API Key):** https://mcp.lankaatlas.org/api/mcp

- [Architecture, public-safe repository audit, implementation plan and decisions](docs/ARCHITECTURE.md)
- [Status and scope](docs/MVP_STATUS.md)
- [Research pilot and verification log](docs/RESEARCH_PILOT.md)
- [Source policy](docs/SOURCE_POLICY.md)

## Run (Node 22+, no dependencies)

```bash
npm test
npm run eval
npm run demo
# Write private local draft (refuses existing filenames)
node src/cli.mjs demo --write example
# Explicit local approval: copy the exact digest printed by demo; identity is self-attested
node src/cli.mjs approve --draft out/private/example.json --reviewer local_owner --confirm-sha EXACT_PRINTED_HASH --write example
node src/cli.mjs export --draft out/private/example.json --approval out/private/example.approval.json --write example
```

The last command writes a private local review export in ignored `out/approved/`. It does **not** publish, transmit externally, or promote the held geographic claim. Approval expires within one hour and fails if draft bytes/structured verdict are changed. The CLI output is local-only; do not place these folders on public hosting. No GitHub/deployment write tools exist in the implementation.

## Real public gateway integration (optional)

Clone the existing public gateway into a separate local checkout at exact commit `a104199dc4f2ab23a6723df26fb01882837da48e` and keep its tree clean. The gateway is read only; this project never changes it.

```bash
node src/cli.mjs gateway-overview --gateway /path/to/clean/dhamma-research-mcp
DHAMMA_GATEWAY_CHECKOUT=/path/to/clean/dhamma-research-mcp npm test
```

The adapter checks exact Git commit, clean tree, manifest/snapshot/engine SHA-256 and tool read-only annotation, then invokes the existing engine's `corpus_overview` only. It outputs a strict projected public metadata subset, no primary text or private identifiers. Offline demo uses the exact same projection captured from that pin, hash-pinned and byte-replayed. Unsupported tool calls and revision drift fail closed. More search, receipt lookup, scholarly interpretation, and human benchmark scoring are future work.

## Primary-source review pilot

```bash
npm run source-pilot
node src/cli.mjs source-pilot --source-dir /path/to/private-reviewed-public-sources
```

First command reports recorded fingerprints only. Second replays exact allowlisted local files outside Git, no network or model. [Source pin](config/jambudipa-source-pin.json) specifies filenames, URLs, editions, hashes and rights. Obtain sources independently where permitted. Output contains quote-free metadata and review questions only; four eligible for independent human review on exact replay, two held, zero verified scholarly claims. See [research pilot](docs/RESEARCH_PILOT.md) and [implementation checkpoint](docs/IMPLEMENTATION.md). No publication or canonical graph modification.

## Boundaries

- Metadata receipt verification is not semantic entailment; no canonical, historical, or doctrinal claim is *verified* by this MVP.
- 30 gold tasks are predesigned, unscored pending independent review. The adversarial contract fixture suite is executable; see test output for actual results.
- Existing DhammaAtlas repositories, corpora, schedules, Sites and publication flows are out of scope. This repository contains public code and permitted public metadata only; private research remains local. No license or research publication decision has been made.

### Pinned canonical receipt lookup (v180)

The read-only pilot supports physical shards `dhp` and `nc-7`. Use a separate local directory containing the four exact files in the [canonical asset pin](config/canonical-receipt-pin.json) from the immutable public release commit. It does not download, search all shards, or fetch original passages:

```sh
npm run canonical-receipt -- --collection dhp --ref dhp1
npm run canonical-receipt -- --collection nc-7 --ref 'nc8.5#s01' --source-dir /path/to/exact-public-assets
```

The first command returns a held status, not replayed evidence. The second replays the manifest/core and only the selected shard, emitting source-layer links and exact range metadata (not text). See [canonical receipt pilot](docs/CANONICAL_RECEIPT_PILOT.md) for provenance, coverage and limitations.

## Machine-Readable & AI Access

- **Ecosystem Discovery:** [`https://lankaatlas.org/llms.txt`](https://lankaatlas.org/llms.txt) · [`https://lankaatlas.org/llms-full.txt`](https://lankaatlas.org/llms-full.txt) · [`https://lankaatlas.org/ecosystem.json`](https://lankaatlas.org/ecosystem.json) · [`https://lankaatlas.org/sitemap.xml`](https://lankaatlas.org/sitemap.xml)
- **DhammaAtlas Discovery:** [`https://dhamma.lankaatlas.org/llms.txt`](https://dhamma.lankaatlas.org/llms.txt) · [`https://dhamma.lankaatlas.org/sitemap.xml`](https://dhamma.lankaatlas.org/sitemap.xml)
- **Public Read-Only MCP Endpoint:** `https://mcp.lankaatlas.org/api/mcp` ([Health](https://mcp.lankaatlas.org/healthz))
