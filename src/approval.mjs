import {requireThat,sha256,canonicalBytes} from './core.mjs';
import {validate} from './contracts.mjs';
import {verifyDraft} from './verify.mjs';
// Local reviewer identity is self-attested. This is not authenticated publication authority.
export function approveDraft(draft,artifact,{reviewer,confirmSha,now=new Date(),ttlMinutes=60}={}){
 verifyDraft(draft,artifact);
 const bytes=canonicalBytes(draft),digest=sha256(bytes);
 requireThat(confirmSha===digest,'EXACT_DRAFT_CONFIRMATION_REQUIRED');
 requireThat(Number.isInteger(ttlMinutes)&&ttlMinutes>=1&&ttlMinutes<=60,'INVALID_APPROVAL_TTL');
 const result={schema_version:1,draft_sha256:digest,reviewer,audience:'local_private',destination:'local_approved_export',decision:'approved',approved_at:now.toISOString(),expires_at:new Date(now.getTime()+ttlMinutes*60000).toISOString()};
 return validate('approval',result);
}
export function localApprovedExport(draft,artifact,approval,now=new Date()){
 verifyDraft(draft,artifact);validate('approval',approval);
 requireThat(approval.draft_sha256===sha256(canonicalBytes(draft)),'STALE_APPROVAL');
 const from=Date.parse(approval.approved_at),until=Date.parse(approval.expires_at);
 requireThat(Number.isFinite(from)&&Number.isFinite(until)&&new Date(from).toISOString()===approval.approved_at&&new Date(until).toISOString()===approval.expires_at&&until>from&&until-from<=3600000&&now.getTime()>=from&&now.getTime()<until,'APPROVAL_EXPIRED_OR_INVALID');
 // Privacy: only exact public metadata and held, structured editorial descriptions. No public destination exists.
 requireThat(draft.run.source_policy==='public_metadata_only'&&draft.receipts.every(r=>r.kind==='public_metadata'&&r.rights==='link_only'&&r.external_model_allowed===false),'PRIVACY_BLOCK');
 return {schema_version:1,scope:'local_private_review_export_not_publication',draft,approval,publication:'not_authorized'};
}
