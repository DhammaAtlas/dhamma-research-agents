import {validate} from './contracts.mjs';
import {sha256,hashJSON,pointer,requireThat,canonical} from './core.mjs';
import {ORIGIN,PIN} from './gateway.mjs';
export function makeReceipt(id,artifact,locator){
 const value=pointer(artifact.data,locator);
 requireThat(value===null||['number','string','boolean'].includes(typeof value),'NON_SCALAR_RECEIPT');
 return validate('receipt',{schema_version:1,id,kind:'public_metadata',artifact_sha256:sha256(artifact.bytes),locator,value_sha256:hashJSON(value),origin:ORIGIN,rights:'link_only',external_model_allowed:false});
}
export function verifyReceipt(receipt,artifact){
 try{validate('receipt',receipt);
 requireThat(hashJSON(receipt.origin)===hashJSON(ORIGIN)&&hashJSON(artifact.data.origin)===hashJSON(ORIGIN),'PIN_MISMATCH');
 requireThat(artifact.bytes.length===PIN.offline_projection_size&&sha256(artifact.bytes)===PIN.offline_projection_sha256,'UNPINNED_ARTIFACT');
 requireThat(sha256(artifact.bytes)===receipt.artifact_sha256,'ARTIFACT_HASH_MISMATCH');
 const exact=JSON.parse(artifact.bytes);requireThat(hashJSON(exact)===hashJSON(artifact.data),'PARSED_ARTIFACT_MISMATCH');
 const value=pointer(exact,receipt.locator);requireThat(value===null||['number','string','boolean'].includes(typeof value),'NON_SCALAR_RECEIPT');
 requireThat(hashJSON(value)===receipt.value_sha256,'VALUE_HASH_MISMATCH');
 return {ok:true,value};
 }catch(err){return {ok:false,reason:err.message}}
}
export function verifyClaim(claim,receiptMap,artifact,contradictions=[]){
 validate('claim',claim);
 const reasons=[],used=[],groups=new Set();
 if(claim.assertion_kind!=='metadata_equals'||claim.layer!=='public_metadata')reasons.push('SCOPE_NOT_METADATA_ENTAILMENT');
 if(!claim.evidence.length)reasons.push('MISSING_EVIDENCE');
 for(const ref of claim.evidence){
  if(used.includes(ref.receipt_id)){reasons.push('DUPLICATE_RECEIPT');continue}
  used.push(ref.receipt_id);
  const receipt=receiptMap.get(ref.receipt_id);
  if(!receipt){reasons.push('RECEIPT_NOT_FOUND');continue}
  const verified=verifyReceipt(receipt,artifact);
  if(!verified.ok){reasons.push(verified.reason);continue}
  if(ref.stance!=='supports'){reasons.push('OPPOSING_OR_QUALIFYING_EVIDENCE');continue}
  if(groups.has(ref.independence_group)){reasons.push('NONINDEPENDENT_EVIDENCE');continue}
  groups.add(ref.independence_group);
  if(canonical(verified.value)!==canonical(claim.expected_value))reasons.push('VALUE_SCOPE_MISMATCH');
  // Exact assertion grammar binds proposition to the receipt's locator; model prose is not validated semantics.
  if(claim.proposition!==`Pinned gateway metadata ${receipt.locator} = ${canonical(verified.value)}`)reasons.push('PROPOSITION_NOT_EXACT_METADATA');
 }
 if(contradictions.some(c=>c.status==='held'&&c.claim_ids.includes(claim.id)&&c.relation!=='does_not_entail'))reasons.push('UNRESOLVED_CONTRADICTION');
 return {claim_id:claim.id,status:reasons.length?'held':'supported_metadata_only',reasons:[...new Set(reasons)],receipt_ids:used};
}
export function verifyDraft(draft,artifact){
 validate('draft',draft);
 requireThat(hashJSON(draft.origin)===hashJSON(ORIGIN)&&draft.receipt_artifact_sha256===sha256(artifact.bytes),'DRAFT_ARTIFACT_MISMATCH');
 const receipts=new Map(draft.receipts.map(r=>[r.id,r]));requireThat(receipts.size===draft.receipts.length,'DUPLICATE_RECEIPT_ID');
 requireThat(new Set(draft.claims.map(c=>c.id)).size===draft.claims.length,'DUPLICATE_CLAIM_ID');
 for(const r of draft.receipts)requireThat(verifyReceipt(r,artifact).ok,'INVALID_RECEIPT');
 const ids=new Set(draft.claims.map(c=>c.id));
 requireThat(new Set(draft.contradictions.map(c=>c.id)).size===draft.contradictions.length,'DUPLICATE_CONTRADICTION_ID');
 for(const c of draft.contradictions){validate('contradiction',c);requireThat(c.claim_ids.length===2&&c.claim_ids.every(id=>ids.has(id))&&new Set(c.claim_ids).size===2&&c.receipt_ids.every(id=>receipts.has(id)),'INVALID_CONTRADICTION_REFERENCE')}
 const verdicts=draft.claims.map(c=>verifyClaim(c,receipts,artifact,draft.contradictions));
 requireThat(hashJSON(verdicts)===hashJSON(draft.verdicts),'VERDICT_TAMPERED');return verdicts;
}
