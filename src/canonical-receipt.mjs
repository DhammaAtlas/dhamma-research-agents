// Quote-free receipt lookup, fixed release and deliberately narrow replay scope.
import {readFileSync,lstatSync,realpathSync,openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {sha256,hashJSON,requireThat,safePath} from './core.mjs';
const rawPin=readFileSync(new URL('../config/canonical-receipt-pin.json',import.meta.url));
requireThat(sha256(rawPin)==='6464c0ee59111738c1446f128315a18beb8d524f5082d22385a5999851f173af','CANONICAL_PIN_CHANGED');
const pin=JSON.parse(rawPin);
const MAX_FILE=256*1024, MAX_TOTAL=512*1024, MAX_ROWS=10000;
const scope=new Set(['dhp','nc-7']);
requireThat(Object.values(pin.assets).reduce((s,a)=>s+a.bytes,0)<=MAX_TOTAL,'CANONICAL_BUDGET');
const version=x=>x.schema_version===pin.schema_version&&x.build_id===pin.build_id&&x.mcp_partition_version===pin.mcp_partition_version;
const safeRef=x=>typeof x==='string'&&/^[a-z][a-z0-9.-]{1,48}(?:#s[0-9]{1,5})?$/.test(x);
const safeCollection=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,30}$/.test(x);
const asset=id=>{requireThat(Object.hasOwn(pin.assets,id),'ASSET_NOT_ALLOWLISTED');return pin.assets[id]};
function projection(){return {release:pin.release,asset_repository:pin.repository,asset_commit:pin.commit,build_id:pin.build_id,manifest_sha256:pin.assets.manifest.sha256,indexed_physical_shards:pin.indexed_physical_shards,supported_physical_shards:[...scope],coverage_note:'Only two allowlisted physical shards are replayable here. Missing or unsupported is not evidence of textual absence.',verified_scholarly_claim:false,human_approval_required:true,publication:'not_authorized',raw_text_exported:false,external_model_allowed:false}}
function decodeCanonicalAsset(id,b){
 const a=asset(id);requireThat(Buffer.isBuffer(b)&&b.length===a.bytes&&b.length<=MAX_FILE,'ASSET_SIZE_MISMATCH');
 requireThat(sha256(b)===a.sha256,'ASSET_HASH_MISMATCH');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
}
export function verifyCanonicalAsset(id,b){decodeCanonicalAsset(id,b);return true}
function read(root,id){
 const a=asset(id);let fd;
 try{
  const p=safePath(root,a.path);
  fd=openSync(p,constants.O_RDONLY|(constants.O_NOFOLLOW||0)|(constants.O_NONBLOCK||0));
  const stat=fstatSync(fd);requireThat(stat.isFile()&&stat.size===a.bytes&&a.bytes<=MAX_FILE,'ASSET_SIZE_MISMATCH');
  const b=Buffer.alloc(a.bytes);let offset=0;
  while(offset<b.length){const n=readSync(fd,b,offset,b.length-offset,null);requireThat(n>0,'ASSET_TRUNCATED');offset+=n}
  requireThat(readSync(fd,Buffer.alloc(1),0,1,null)===0,'ASSET_TOO_LARGE');
  return decodeCanonicalAsset(id,b);
 }catch(e){throw Error('CANONICAL_REPLAY_REFUSED:'+id+':'+(/^[A-Z_]+$/.test(e.message)?e.message:'FILE_BOUNDARY'))}
 finally{if(fd!==undefined)closeSync(fd)}
}
function anchorFor(a,file){
 const m=typeof a==='string'&&a.match(/^(kn-[a-z0-9-]+)\/([0-9]+)-([0-9]+)$/);
 requireThat(m&&m[1]===file,'ANCHOR_SCOPE_MISMATCH');return a;
}
function position(x){
 requireThat(x&&Object.keys(x).sort().join(',')==='entry_idx,page_idx'&&[x.page_idx,x.entry_idx].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1000000),'SOURCE_ENTRIES_INVALID');
 return {page_idx:x.page_idx,entry_idx:x.entry_idx};
}
function native(id,ref,row,shard){
 const a=asset(id),[,anchor,index,kind,sutta,anchorFlag,commit,origin,entries,end]=row;
 requireThat(row.length>=6&&row.length<=10&&shard.collection_ids[index]===id&&safeRef(ref)&&['verse','segment'].includes(kind),'RECEIPT_SCOPE_MISMATCH');
 requireThat(anchorFlag===true||anchorFlag===anchor,'ANCHOR_SCOPE_MISMATCH');
 const unit=sutta===true?ref.split('#')[0]:sutta;requireThat(safeRef(unit)&&unit===ref.split('#')[0],'UNIT_SCOPE_MISMATCH');
 const start=anchorFor(anchor,a.source_file),first=[+start.match(/\/(\d+)-/)[1],+start.match(/-(\d+)$/)[1]];
 let lanes=null;
 if(entries!=null||end!=null){
  requireThat(entries&&Object.keys(entries).sort().join(',')==='pali,sinhala'&&end,'RANGE_SCOPE_MISMATCH');
  lanes={};for(const lang of ['pali','sinhala']){
   requireThat(Array.isArray(entries[lang])&&entries[lang].length>0&&entries[lang].length<=64,'SOURCE_ENTRIES_INVALID');
   lanes[lang]=entries[lang].map(position);
   const k=lanes[lang].map(x=>x.page_idx*1000000+x.entry_idx);
   requireThat(k.every((x,i)=>i===0||x>k[i-1]),'SOURCE_ENTRIES_INVALID');
  }
  requireThat(lanes.pali[0].page_idx===first[0]&&lanes.pali[0].entry_idx===first[1],'RANGE_START_MISMATCH');
  const last=lanes.pali.at(-1);
  requireThat(anchorFor(end,a.source_file)===a.source_file+'/'+last.page_idx+'-'+last.entry_idx,'RANGE_END_MISMATCH');
 }
 const laneAnchor=lang=>lanes?a.source_file+'/'+lanes[lang][0].page_idx+'-'+lanes[lang][0].entry_idx:start;
 return {ref,local_sutta_id:unit,reference_system:'tipitaka_cosmos_local_reference; native BJT locator is the source anchor, not the local section number',physical_shard:id,canonical_book:a.canonical_book,kind,bjt_anchor:start,...(lanes?{bjt_anchor_end:end,source_entries:lanes,alignment:lanes.pali.length+':'+lanes.sinhala.length}:{alignment:'single_indexed_record'}),layers:[{layer:'canonical_bjt_pali',url:'https://tipitaka.lk/'+laneAnchor('pali')+'/pali'},{layer:'bjt_sinhala_translation',url:'https://tipitaka.lk/'+laneAnchor('sinhala')+'/sinh'}],receipt_scope:'indexed_bilingual_locator_metadata_only; original source text not replayed',shard_sha256:a.sha256,shard_bytes:a.bytes,record_fingerprint:hashJSON(row)};
}
export function lookupCanonicalReceipt({collection,ref,sourceDir=null}){
 requireThat(safeRef(ref)&&safeCollection(collection),'INVALID_RECEIPT_QUERY');
 let result={...projection(),query:{collection,ref},receipt:null};
 if(sourceDir===null)return {...result,status:scope.has(collection)?'held_until_asset_replay':'unsupported_pilot_scope'};
 let root;
 try{const s=lstatSync(sourceDir);requireThat(s.isDirectory()&&!s.isSymbolicLink(),'ASSET_DIRECTORY_REQUIRED');root=realpathSync(sourceDir)}catch{throw Error('ASSET_DIRECTORY_REQUIRED')}
 const manifest=read(root,'manifest'),core=read(root,'core');
 requireThat(version(core)&&Object.keys(core.collections).length===pin.indexed_physical_shards,'CORE_VERSION_MISMATCH');
 for(const id of ['core',...scope]){
  const a=asset(id),p=manifest['/'+a.path];
  requireThat(p?.size===a.bytes&&p?.sha256===a.sha256,'MANIFEST_SCOPE_MISMATCH');
  if(id!=='core')requireThat(core.collection_paths[id]==='/'+a.path&&core.collections[id]?.filename===a.source_file&&(core.collections[id].canonical_book??id)===a.canonical_book,'CORE_SCOPE_MISMATCH');
 }
 if(!Object.hasOwn(core.collections,collection))return {...result,status:'not_indexed_at_pinned_release'};
 if(!scope.has(collection))return {...result,status:'indexed_but_unsupported_pilot_scope'};
 const sh=read(root,collection);
 requireThat(version(sh)&&sh.kind==='collection'&&sh.collection===collection&&sh.wire_format==='mcp-partition-tuples-v1'&&Array.isArray(sh.records)&&sh.records.length<=MAX_ROWS&&Array.isArray(sh.edges)&&sh.edges.length<=MAX_ROWS,'PARTITION_SCOPE_MISMATCH');
 const matches=sh.records.map((r,i)=>[r,i]).filter(([r])=>Array.isArray(r)&&r[0]===ref);
 if(matches.length===0)return {...result,status:'reference_not_found_in_selected_shard'};
 requireThat(matches.length===1,'DUPLICATE_RECEIPT');
 const [row,i]=matches[0];
 const linked=sh.edges.filter(e=>Array.isArray(e)&&e[3]===i);
 if(linked.length===0)return {...result,status:'held_no_verified_link_in_selected_shard'};
 const receipt=native(collection,ref,row,sh);
 return {...result,status:'exact_release_receipt_metadata_replayed',receipt:{...receipt,indexed_verified_link_count:linked.length},original_bjt_text_replayed:false};
}
export function verifyCanonicalReceipt(candidate,expectedQuery,sourceDir=null){
 requireThat(candidate&&candidate.query&&Object.keys(candidate.query).sort().join(',')==='collection,ref','RECEIPT_QUERY_REQUIRED');
 requireThat(expectedQuery&&hashJSON(candidate.query)===hashJSON(expectedQuery),'RECEIPT_TAMPERED');
 const expected=lookupCanonicalReceipt({...expectedQuery,sourceDir});
 requireThat(hashJSON(candidate)===hashJSON(expected),'RECEIPT_TAMPERED');return true;
}
