import {sha256,requireThat,hashJSON} from './core.mjs';
import {verifyClaim,verifyDraft} from './verify.mjs';
import {ORIGIN} from './gateway.mjs';
import {planCoverageDemo,metadataResearcher,scopeOppositionAgent} from './agents.mjs';
export function runDemo(artifact){
 const plan=planCoverageDemo(),run=plan.run;
 requireThat(artifact.bytes.length<=run.max_bytes,'RUN_BUDGET_EXCEEDED');
 const {receipts,claims}=metadataResearcher(plan,artifact);
 const opposed=scopeOppositionAgent();claims.push(opposed.heldClaim);
 const contradictions=[opposed.contradiction];
 const map=new Map(receipts.map(r=>[r.id,r]));
 const draft={schema_version:1,run,origin:ORIGIN,receipt_artifact_sha256:sha256(artifact.bytes),receipts,claims,contradictions,verdicts:claims.map(c=>verifyClaim(c,map,artifact,contradictions)),publication:'not_authorized',scope_note:'Pinned metadata only. The geographic proposition is an illustrative negative case and remains held. No textual or historical claim is promoted.'};
 verifyDraft(draft,artifact);return draft;
}
export function renderDraft(draft){
 const lines=['# Local research dossier (draft)','',draft.run.question,'',draft.scope_note,'','## Evidence results',''];
 for(const [i,c] of draft.claims.entries()){const v=draft.verdicts[i];lines.push(`- **${v.status}**: ${c.proposition} (${v.receipt_ids.join(', ')||'no receipt'})`);if(v.reasons.length)lines.push('  - '+v.reasons.join('; '))}
 lines.push('','## Contradictions and scope limits','',...draft.contradictions.map(c=>`- ${c.relation}: ${c.reason} (held)`),'','## Provenance','',`Gateway commit: ${draft.origin.commit}`,`Snapshot SHA-256: ${draft.origin.snapshot_sha256}`,`Draft SHA-256: ${hashJSON(draft)}`,'','Publication: not authorized. Human review required.','');
 return lines.join('\n');
}
