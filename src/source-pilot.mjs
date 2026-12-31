/** Fixed public-source receipt replay; deliberately no inference or publication API. */
import {readFileSync,lstatSync,openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {realpathSync} from "node:fs";
import {sha256,hashJSON,requireThat,safePath} from './core.mjs';
const PIN_SHA256='bd4389bf00c21357534cfb91355f73dd997a08b4e6cdbdf3b8d5d4a2dda22f38';
const MAX_FILE=4*1024*1024;
const PIN_RAW=readFileSync(new URL('../config/jambudipa-source-pin.json',import.meta.url));
requireThat(sha256(PIN_RAW)===PIN_SHA256,'SOURCE_PIN_CHANGED');
const PIN=JSON.parse(PIN_RAW.toString('utf8'));
const byId=new Map(PIN.sources.map(s=>[s.id,s]));
const scopeKinds=new Set(['textual_scope_observation','inscription_edition_observation']);
requireThat(byId.size===PIN.sources.length&&PIN.sources.length===5&&PIN.sources.reduce((n,s)=>n+s.bytes,0)<=PIN.max_total_bytes,'SOURCE_PIN_BUDGET');
function source(id){
 const s=byId.get(id);requireThat(s,'SOURCE_NOT_ALLOWLISTED');
 return s;
}
function project(s,status){
 return {
  source_id:s.id,source_url:s.url,document:s.document,edition_date:s.edition_date,revision:s.revision,
  ...(s.object_date?{object_date:s.object_date}:{}),retrieved_at:s.retrieved_at,source_family:s.source_family,
  layer:s.layer,rights:s.rights,rights_url:s.rights_url,publication_record:s.publication_record,
  source_sha256:s.sha256,source_bytes:s.bytes,source_status:status,
  locator_verification:s.format==='json_segment'?'exact_string_utf8_hash_on_replay':'whole_scan_page_hash_only; locator inspected, not machine-deciphered',
  locators:s.locators.map(x=>({...x})),external_model_allowed:false,raw_export_allowed:false
 };
}
/** Replay exact known file and selected source locator hashes; output metadata only. */
export function verifySourceBytes(id,b){
 const s=source(id);
 requireThat(Buffer.isBuffer(b)&&b.length===s.bytes&&b.length<=MAX_FILE,'SOURCE_SIZE_MISMATCH');
 requireThat(sha256(b)===s.sha256,'SOURCE_HASH_MISMATCH');
 if(s.format==='json_segment'){
  const x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
  requireThat(x&&typeof x==='object'&&!Array.isArray(x),'SOURCE_FORMAT_MISMATCH');
  for(const l of s.locators){
   requireThat(Object.hasOwn(x,l.id)&&typeof x[l.id]==='string','SOURCE_LOCATOR_MISSING');
   const raw=Buffer.from(x[l.id],'utf8');
   requireThat(raw.length===l.bytes&&sha256(raw)===l.sha256,'SOURCE_LOCATOR_HASH_MISMATCH');
  }
 }else if(s.format==='jpeg_page'){
  requireThat(b[0]===0xff&&b[1]===0xd8&&b.at(-2)===0xff&&b.at(-1)===0xd9,'SOURCE_FORMAT_MISMATCH');
 }else throw Error('SOURCE_FORMAT_MISMATCH');
 return project(s,'exact_source_bytes_replayed');
}
/** Only known file names in the caller's explicitly supplied local source directory.
 * No downloader, redirects, arbitrary URLs, shell or network; caller obtains lawful sources separately.
 * Source contents are retained only transiently, bounded before reading.
 */
function boundedExactRead(root,s){
 let fd;
 try{
  const p=safePath(root,s.filename);
  requireThat(!lstatSync(p).isSymbolicLink(),'SOURCE_SYMLINK');
  fd=openSync(p,constants.O_RDONLY|(constants.O_NOFOLLOW||0));
  const stat=fstatSync(fd);
  requireThat(stat.isFile()&&stat.size===s.bytes&&s.bytes<=MAX_FILE,'SOURCE_SIZE_MISMATCH');
  const raw=Buffer.alloc(s.bytes);let offset=0;
  while(offset<raw.length){
   const count=readSync(fd,raw,offset,raw.length-offset,null);requireThat(count>0,'SOURCE_TRUNCATED');offset+=count;
  }
  requireThat(readSync(fd,Buffer.alloc(1),0,1,null)===0,'SOURCE_TOO_LARGE');
  return verifySourceBytes(s.id,raw);
 }catch(e){
  // Do not propagate caller paths, OS diagnostics or source content.
  throw Error('SOURCE_REPLAY_REFUSED:'+s.id+':'+(e.message==='SYMLINK_PATH'?'SOURCE_SYMLINK':/^[A-Z_]+$/.test(e.message)?e.message:'FILE_BOUNDARY'));
 }finally{if(fd!==undefined)closeSync(fd)}
}
export function runSourcePilot(sourceDir=null){
 let root=null;
 if(sourceDir!==null){
  try{const stat=lstatSync(sourceDir);requireThat(stat.isDirectory()&&!stat.isSymbolicLink(),'SOURCE_DIRECTORY_REQUIRED');root=realpathSync(sourceDir)}catch{throw Error('SOURCE_DIRECTORY_REQUIRED')}
 }
 const receipts=PIN.sources.map(s=>root===null?project(s,'recorded_fingerprint_only'):boundedExactRead(root,s));
 const receiptMap=new Map(receipts.map(r=>[r.source_id,r]));
 const candidates=PIN.claims.map(c=>{
  const families=new Set();
  const evidence=c.evidence.map(e=>{
   const r=receiptMap.get(e.source_id);
   requireThat(r&&r.locators.some(x=>x.id===e.locator),'PINNED_CLAIM_LOCATOR_MISSING');
   families.add(r.source_family);
   return {...e,source_family:r.source_family,source_status:r.source_status};
  });
  const eligible=scopeKinds.has(c.kind)&&evidence.length>0&&evidence.every(e=>e.source_status==='exact_source_bytes_replayed');
  return {
   ...c,evidence,distinct_source_families:families.size,
   independent_corroboration_established:false,
   review_status:eligible?'candidate_eligible_for_independent_review':scopeKinds.has(c.kind)?'held_until_source_replay':'held_non_entailment',
   human_approval_required:true,verified_scholarly_claim:false,publication:'not_authorized'
  };
 });
 return {schema_version:1,pilot_id:PIN.pilot_id,pin_sha256:PIN_SHA256,source_policy:PIN.source_policy,
  source_licenses_note:PIN.source_licenses_note,replay_mode:root===null?'metadata_only':'exact_local_public_source_bytes',
  receipts,candidates,contradictions:PIN.contradictions.map(e=>({...e,claim_ids:[...e.claim_ids]})),
  counted_source_families:new Set(receipts.map(r=>r.source_family)).size,
  counts:{sources:receipts.length,source_bytes_replayed:receipts.filter(r=>r.source_status==='exact_source_bytes_replayed').length,
   candidates_eligible:candidates.filter(c=>c.review_status==='candidate_eligible_for_independent_review').length,
   held:candidates.filter(c=>c.review_status.startsWith('held')).length,verified_scholarly_claims:0},
  golden_tasks_designed:30,golden_tasks_scored:0,model:'none',publication:'not_authorized',
  caveat:'Source bytes establish identity and exact selected text-segment fingerprints; scans establish image identity only. Review questions and non-entailment guards are not historical or doctrinal conclusions.'};
}
export function verifySourcePilot(dossier,sourceDir=null){
 const expected=runSourcePilot(sourceDir);
 requireThat(hashJSON(dossier)===hashJSON(expected),'SOURCE_PILOT_DOSSIER_TAMPERED');
 return true;
}
