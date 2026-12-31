import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,symlinkSync,rmSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {runSourcePilot,verifySourcePilot,verifySourceBytes} from '../src/source-pilot.mjs';
import {checkEvalPlan} from '../src/eval-plan.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const d=runSourcePilot();
test('5 actual recorded public source fingerprints with independent groups derived from source pins',()=>{
 assert.equal(d.receipts.length,5);assert.equal(d.counted_source_families,2);
 assert.equal(d.receipts.filter(x=>x.source_family==='ms_pali_an').length,2);
 assert.equal(d.receipts.filter(x=>x.source_family==='rummindei_pillar').length,3);
 for(const r of d.receipts){assert.match(r.source_sha256,/^[a-f0-9]{64}$/);assert.equal(r.external_model_allowed,false);assert.equal(r.raw_export_allowed,false)}
 assert.equal(d.receipts[0].locators.length,2);assert.equal(d.receipts[1].locators.length,3);
 for(const r of d.receipts.slice(2)){assert.equal(r.locators[0].sha256,null);assert.match(r.locator_verification,/whole_scan_page_hash_only/)}
});
test('offline recorded pin is not source replay or scholarly verification',()=>{
 assert.deepEqual(d.counts,{sources:5,source_bytes_replayed:0,candidates_eligible:0,held:6,verified_scholarly_claims:0});
 assert.equal(d.publication,'not_authorized');assert.equal(d.golden_tasks_scored,0);assert.equal(checkEvalPlan().golden_tasks_scored,0);
 assert.ok(d.candidates.every(x=>x.human_approval_required&&!x.verified_scholarly_claim&&!x.independent_corroboration_established));
});
test('unknown source ID, wrong size, wrong same-size hash, and forged receipt fail closed',()=>{
 assert.throws(()=>verifySourceBytes('private_source',Buffer.alloc(10)),/SOURCE_NOT_ALLOWLISTED/);
 assert.throws(()=>verifySourceBytes('an380',Buffer.alloc(10)),/SOURCE_SIZE_MISMATCH/);
 assert.throws(()=>verifySourceBytes('an380',Buffer.alloc(5059)),/SOURCE_HASH_MISMATCH/);
 let x=clone(d);x.receipts[0].source_sha256='0'.repeat(64);assert.throws(()=>verifySourcePilot(x),/DOSSIER_TAMPERED/);
});
test('forged source family, changed locator, reviewer eligibility and conclusion refused',()=>{
 for(const edit of [x=>x.receipts[0].source_family='independent',x=>x.candidates[0].evidence[0].locator='an3.80:bogus',x=>x.candidates[0].review_status='candidate_eligible_for_independent_review',x=>x.candidates[5].verified_scholarly_claim=true,x=>x.publication='public',x=>x.candidates[1].question='unreviewed conclusion']){
  const y=clone(d);edit(y);assert.throws(()=>verifySourcePilot(y),/DOSSIER_TAMPERED/)
 }
 assert.equal(verifySourcePilot(d),true);
});
test('held non-entailment must remain present; mixed genres do not prove geographical identity',()=>{
 assert.equal(d.candidates.find(x=>x.id==='unique_modern_geography').review_status,'held_non_entailment');
 assert.equal(d.candidates.find(x=>x.id==='inscription_resolves_cosmology').review_status,'held_non_entailment');
 assert.equal(d.candidates.find(x=>x.id==='inscription_resolves_cosmology').distinct_source_families,2);
 assert.ok(d.contradictions.every(x=>x.relation==='does_not_entail'&&x.status==='held'));
 let x=clone(d);x.contradictions=[];assert.throws(()=>verifySourcePilot(x),/TAMPERED/);
});
test('missing, substituted, and symlink local sources refuse; no private path diagnostic',()=>{
 const t=mkdtempSync(join(tmpdir(),'dra-source-pilot-'));
 try{
  assert.throws(()=>runSourcePilot(t),/SOURCE_REPLAY_REFUSED:an380:FILE_BOUNDARY/);
  const p=join(t,'an3.80.json');writeFileSync(p,Buffer.alloc(5059));
  assert.throws(()=>runSourcePilot(t),/SOURCE_HASH_MISMATCH/);
  rmSync(p);symlinkSync(join(t,'missing'),p);assert.throws(()=>runSourcePilot(t),/SOURCE_SYMLINK|FILE_BOUNDARY/);
 }finally{rmSync(t,{recursive:true,force:true})}
});
test('CLI source pilot output is only quote-free JSON and unsupported arguments refuse',()=>{
 const cwd=new URL('../',import.meta.url);
 const x=JSON.parse(execFileSync(process.execPath,['src/cli.mjs','source-pilot'],{cwd,encoding:'utf8'}));
 assert.deepEqual(x,d);assert.throws(()=>execFileSync(process.execPath,['src/cli.mjs','source-pilot','--url','https://example.org'],{cwd,stdio:'pipe'}));
 assert.ok(x.receipts.every(r=>!Object.hasOwn(r,'text')&&!Object.hasOwn(r,'quote')&&!Object.hasOwn(r,'raw_content')));assert.ok(!JSON.stringify(x).includes('hultzsch-n338.jpg'));
});
test('actual independent local replay of all five source bytes', {skip:!process.env.DHAMMA_PUBLIC_SOURCE_DIR},()=>{
 const dir=process.env.DHAMMA_PUBLIC_SOURCE_DIR,x=runSourcePilot(dir);
 assert.deepEqual(x.counts,{sources:5,source_bytes_replayed:5,candidates_eligible:4,held:2,verified_scholarly_claims:0});
 assert.equal(x.publication,'not_authorized');assert.equal(verifySourcePilot(x,dir),true);
 assert.ok(x.candidates.every(c=>c.human_approval_required&&!c.verified_scholarly_claim));
 const raw=readFileSync(join(dir,'an3.80.json'));raw[0]^=1;
 assert.throws(()=>verifySourceBytes('an380',raw),/SOURCE_HASH_MISMATCH/);
});
