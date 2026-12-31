import {realpathSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {boundedRead,hashJSON,sha256,canonicalBytes,requireThat,safePath} from './core.mjs';
export const PIN=JSON.parse(readFileSync(new URL('../config/gateway-pin.json',import.meta.url),'utf8'));
export const ORIGIN=Object.freeze({repository:PIN.repository,commit:PIN.commit,manifest_sha256:PIN.manifest_sha256,snapshot_sha256:PIN.snapshot_sha256,tool:'corpus_overview',query_sha256:hashJSON({})});
const columns={ontology:['package_version','source_release','canonical_count','contextual_count'],tipitaka:['canonical_books','physical_shards','verified_edges','semantic_claims','exact_receipts'],jataka:['catalogue_titles','verified_stories','exact_pali_segments','commentary_appearances','paragraph_pinned_appearances'],historical_atlas:['package_version','total_places','total_route_stops'],quote_verifier:['misattributions_count']};
export function projectOverview(raw){
  requireThat(raw&&raw.snapshot_sha256===PIN.snapshot_sha256,'REVISION_MISMATCH');
  requireThat(raw.corpora&&raw.corpora.ontology?.source_release===PIN.ontology_release,'ONTOLOGY_REVISION_MISMATCH');
  requireThat(Buffer.byteLength(JSON.stringify(raw))<=65536,'GATEWAY_RESPONSE_LIMIT');
  const corpora={};for(const [k,fields] of Object.entries(columns)){
    corpora[k]={};for(const key of fields){const v=raw.corpora[k]?.[key];requireThat(typeof v==='string'&&/^[A-Za-z0-9.:-]{1,30}$/.test(v)||Number.isSafeInteger(v)&&v>=0,'INVALID_GATEWAY_METADATA');corpora[k][key]=v}
  }
  return {schema_version:1,origin:ORIGIN,corpora,scope:'Pinned gateway public metadata only; no passage text, private sources, latest-release claims or semantic inference.'};
}
export function loadOffline(){
 const b=boundedRead(new URL('../fixtures/gateway-overview.json',import.meta.url));
 const pin=JSON.parse(readFileSync(new URL('../fixtures/manifest.json',import.meta.url),'utf8'));
 requireThat(pin.bytes===b.length&&pin.sha256===sha256(b)&&PIN.offline_projection_size===b.length&&PIN.offline_projection_sha256===sha256(b),'OFFLINE_ARTIFACT_HASH_MISMATCH');
 const data=JSON.parse(b);requireThat(hashJSON(data.origin)===hashJSON(ORIGIN),'OFFLINE_ORIGIN_MISMATCH');
 requireThat(canonicalBytes(data).equals(b),'OFFLINE_CANONICAL_MISMATCH');return {bytes:b,data,origin:ORIGIN};
}
export async function readOnlyGateway(checkout,tool='corpus_overview',args={}){
 requireThat(PIN.allowed_tools.includes(tool)&&Object.keys(args).length===0,'TOOL_OR_ARGUMENT_NOT_ALLOWED');
 const root=realpathSync(checkout);
 const git=(...argv)=>execFileSync('git',['-C',root,...argv],{encoding:'utf8',timeout:5000,maxBuffer:32768}).trim();
 requireThat(git('rev-parse','HEAD')===PIN.commit,'REVISION_MISMATCH');
 requireThat(git('status','--porcelain','--untracked-files=all')==='','GATEWAY_CHECKOUT_DIRTY');
 const manifest=boundedRead(safePath(root,'data/manifest.json'));
 requireThat(sha256(manifest)===PIN.manifest_sha256,'GATEWAY_MANIFEST_HASH_MISMATCH');
 const m=JSON.parse(manifest);requireThat(m.snapshot?.sha256===PIN.snapshot_sha256&&m.snapshot?.bytes===PIN.snapshot_size,'GATEWAY_MANIFEST_SCOPE_MISMATCH');
 const snapshot=boundedRead(safePath(root,'data/snapshot.json'),PIN.snapshot_size);
 requireThat(snapshot.length===PIN.snapshot_size&&sha256(snapshot)===PIN.snapshot_sha256,'GATEWAY_SNAPSHOT_HASH_MISMATCH');
 const enginePath=safePath(root,'src/engine.mjs');
 requireThat(sha256(boundedRead(enginePath))===PIN.engine_sha256,'GATEWAY_ENGINE_HASH_MISMATCH');
 // Execute only the exact committed, clean, hash-pinned, existing public engine.
 const {createResearchEngine}=await import(pathToFileURL(enginePath).href);
 const e=createResearchEngine(safePath(root,'data'));
 const meta=e.listTools().find(x=>x.name===tool);
 requireThat(meta?.annotations?.readOnlyHint===true&&meta?.annotations?.destructiveHint===false,'GATEWAY_TOOL_NOT_READ_ONLY');
 const data=projectOverview(e.callTool(tool,args));const bytes=canonicalBytes(data);
 requireThat(bytes.length<=65536,'GATEWAY_RESPONSE_LIMIT');return {bytes,data,origin:ORIGIN};
}
