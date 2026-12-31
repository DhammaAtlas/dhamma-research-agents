/** Deterministic MVP logical research roles. All results remain candidate data. */
import {validate} from './contracts.mjs';
import {canonical} from './core.mjs';
import {makeReceipt} from './verify.mjs';
export function planCoverageDemo(){
 return {run:validate('run',{schema_version:1,run_id:'demo_v1',question:'What can the pinned gateway establish about concept and place coverage, and does this establish a geographic identity?',source_policy:'public_metadata_only',model:'none',max_calls:1,max_bytes:65536}),locators:['/corpora/ontology/canonical_count','/corpora/historical_atlas/total_places','/corpora/jataka/verified_stories']};
}
export function metadataResearcher(plan,artifact){
 const receipts=plan.locators.map((p,i)=>makeReceipt('receipt_'+(i+1),artifact,p));
 const claims=receipts.map((r,i)=>{
  const value=artifact.data.corpora[r.locator.split('/')[2]][r.locator.split('/')[3]];
  return {schema_version:1,id:'claim_'+(i+1),proposition:`Pinned gateway metadata ${r.locator} = ${canonical(value)}`,assertion_kind:'metadata_equals',layer:'public_metadata',expected_value:value,evidence:[{receipt_id:r.id,stance:'supports',independence_group:'gateway_snapshot'}],requested_status:'candidate'};
 });
 return {receipts,claims};
}
export function scopeOppositionAgent(){
 // This is a deterministic negative case, not an independent scholarly search.
 return {heldClaim:{schema_version:1,id:'claim_geography',proposition:'The existence of indexed places establishes a specific geographic identity of Jambudipa.',assertion_kind:'historical_identity',layer:'historical',expected_value:null,evidence:[{receipt_id:'receipt_2',stance:'qualifies',independence_group:'gateway_snapshot'}],requested_status:'candidate'},contradiction:{schema_version:1,id:'edge_scope',claim_ids:['claim_2','claim_geography'],receipt_ids:['receipt_2'],relation:'does_not_entail',status:'held',reason:'Indexed place counts do not establish ancient geography or a unique textual referent.'}};
}
