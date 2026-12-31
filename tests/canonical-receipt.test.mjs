import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync,copyFileSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {lookupCanonicalReceipt,verifyCanonicalReceipt,verifyCanonicalAsset} from '../src/canonical-receipt.mjs';
import {checkEvalPlan} from '../src/eval-plan.mjs';
const q={collection:'dhp',ref:'dhp1'},dir=process.env.DHAMMA_CANONICAL_ASSET_DIR;
const clone=x=>JSON.parse(JSON.stringify(x));
test('offline receipt lookup remains held, not canonical source replay',()=>{
 const d=lookupCanonicalReceipt(q);assert.equal(d.status,'held_until_asset_replay');assert.equal(d.receipt,null);
 assert.equal(d.release,'v180');assert.equal(d.indexed_physical_shards,116);
 assert.equal(d.verified_scholarly_claim,false);assert.equal(d.publication,'not_authorized');assert.equal(checkEvalPlan().golden_tasks_scored,0);
 assert.equal(verifyCanonicalReceipt(d,q),true);
});
test('wrong hash, wrong size and arbitrary asset ID refuse',()=>{
 assert.throws(()=>verifyCanonicalAsset('manifest',Buffer.alloc(53076)),/ASSET_HASH_MISMATCH/);
 assert.throws(()=>verifyCanonicalAsset('manifest',Buffer.alloc(5)),/ASSET_SIZE_MISMATCH/);
 assert.throws(()=>verifyCanonicalAsset('other',Buffer.alloc(1)),/ASSET_NOT_ALLOWLISTED/);
});
test('invalid refs, arbitrary path and scope ambiguity held',()=>{
 assert.throws(()=>lookupCanonicalReceipt({...q,ref:'../../secret'}),/INVALID_RECEIPT_QUERY/);
 assert.throws(()=>lookupCanonicalReceipt({...q,collection:'../dn'}),/INVALID_RECEIPT_QUERY/);
 const d=lookupCanonicalReceipt({collection:'dn',ref:'dn1'});
 assert.equal(d.status,'unsupported_pilot_scope');assert.equal(d.receipt,null);
});
test('missing and symlink assets fail closed without caller path disclosure',()=>{
 const t=mkdtempSync(join(tmpdir(),'dra-canonical-'));
 try{
  assert.throws(()=>lookupCanonicalReceipt({...q,sourceDir:t}),/CANONICAL_REPLAY_REFUSED:manifest:FILE_BOUNDARY/);
  symlinkSync(join(t,'unknown'),join(t,'asset-manifest.json'));
  assert.throws(()=>lookupCanonicalReceipt({...q,sourceDir:t}),/CANONICAL_REPLAY_REFUSED:manifest:SYMLINK_PATH/);
 }finally{rmSync(t,{recursive:true,force:true})}
});
test('forged receipt, source status and scholarly promotion refuse',()=>{
 const d=lookupCanonicalReceipt(q);
 for(const mutate of [x=>x.receipt={ref:'dhp1'},x=>x.status='exact_release_receipt_metadata_replayed',x=>x.verified_scholarly_claim=true,x=>x.publication='public',x=>x.query.collection='nc-7']){
  const x=clone(d);mutate(x);assert.throws(()=>verifyCanonicalReceipt(x,q),/RECEIPT_TAMPERED/);
 }
});
test('CLI offline lookup rejects arbitrary external URL and returns metadata only',()=>{
 const cwd=new URL('../',import.meta.url);
 const d=JSON.parse(execFileSync(process.execPath,['src/cli.mjs','canonical-receipt','--collection','dhp','--ref','dhp1'],{cwd,encoding:'utf8'}));
 assert.deepEqual(d,lookupCanonicalReceipt(q));
 assert.throws(()=>execFileSync(process.execPath,['src/cli.mjs','canonical-receipt','--collection','dhp','--ref','dhp1','--url','https://example.org'],{cwd,stdio:'pipe'}));
});
test('actual v180 manifest/core and single bilingual receipt replay',{skip:!dir},()=>{
 const d=lookupCanonicalReceipt({...q,sourceDir:dir});assert.equal(d.status,'exact_release_receipt_metadata_replayed');
 assert.equal(d.receipt.bjt_anchor,'kn-dhp/0-6');assert.equal(d.receipt.alignment,'single_indexed_record');
 assert.deepEqual(d.receipt.layers,[{layer:'canonical_bjt_pali',url:'https://tipitaka.lk/kn-dhp/0-6/pali'},{layer:'bjt_sinhala_translation',url:'https://tipitaka.lk/kn-dhp/0-6/sinh'}]);
 assert.equal(d.original_bjt_text_replayed,false);assert.equal(verifyCanonicalReceipt(d,q,dir),true);
 const f=clone(d);f.receipt.layers[0].url='https://tipitaka.lk/kn-dhp/1-0/pali';assert.throws(()=>verifyCanonicalReceipt(f,q,dir),/RECEIPT_TAMPERED/);
});
test('actual native range preserves Nanda 2:1 Pali/Sinhala coordinates, not fake 1:1',{skip:!dir},()=>{
 const x=lookupCanonicalReceipt({collection:'nc-7',ref:'nc8.5#s01',sourceDir:dir});
 assert.equal(x.receipt.alignment,'2:1');assert.equal(x.receipt.bjt_anchor_end,'kn-nc-5/30-2');assert.equal(x.receipt.indexed_verified_link_count,3);
 assert.deepEqual(x.receipt.source_entries,{pali:[{page_idx:30,entry_idx:1},{page_idx:30,entry_idx:2}],sinhala:[{page_idx:30,entry_idx:1}]});
 assert.equal(x.receipt.reference_system.includes('local section number'),true);
 const f=clone(x);f.receipt.source_entries.sinhala.push({page_idx:30,entry_idx:2});assert.throws(()=>verifyCanonicalReceipt(f,{collection:'nc-7',ref:'nc8.5#s01'},dir),/RECEIPT_TAMPERED/);
});
test('actual scope distinctions and missing selected shard remain negative/held',{skip:!dir},()=>{
 const query=(collection,ref)=>lookupCanonicalReceipt({collection,ref,sourceDir:dir});
 assert.equal(query('dn','dn1').status,'not_indexed_at_pinned_release');
 assert.equal(query('ud','ud1.1#s01').status,'indexed_but_unsupported_pilot_scope');
 assert.equal(query('dhp','dhp999').status,'reference_not_found_in_selected_shard');
 const t=mkdtempSync(join(tmpdir(),'dra-canonical-'));
 try{mkdirSync(join(t,'data/mcp_collections'),{recursive:true});for(const p of ['asset-manifest.json','data/mcp_core_index.json'])copyFileSync(join(dir,p),join(t,p));
 assert.throws(()=>lookupCanonicalReceipt({...q,sourceDir:t}),/CANONICAL_REPLAY_REFUSED:dhp:FILE_BOUNDARY/);
 // No all-shard fetch: only selected shard is required.
 copyFileSync(join(dir,'data/mcp_collections/dhp.json'),join(t,'data/mcp_collections/dhp.json'));
 assert.equal(lookupCanonicalReceipt({...q,sourceDir:t}).status,'exact_release_receipt_metadata_replayed');
 assert.throws(()=>lookupCanonicalReceipt({collection:'nc-7',ref:'nc8.5#s01',sourceDir:t}),/CANONICAL_REPLAY_REFUSED:nc-7:FILE_BOUNDARY/);
 }finally{rmSync(t,{recursive:true,force:true})}
});
