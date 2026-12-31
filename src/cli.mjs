import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {loadOffline,readOnlyGateway} from './gateway.mjs';
import {runDemo,renderDraft} from './coordinator.mjs';
import {approveDraft,localApprovedExport} from './approval.mjs';
import {canonicalBytes,hashJSON,privateWrite,boundedRead,requireThat,safePath} from './core.mjs';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
function parse(argv){const [cmd='help',...rest]=argv;const opts={};for(let i=0;i<rest.length;i+=2){const k=rest[i],v=rest[i+1];requireThat(/^--[a-z-]+$/.test(k)&&v!==undefined&&!Object.hasOwn(opts,k),'BAD_ARGUMENT');opts[k]=v}return {cmd,opts}}
function allow(opts,keys){requireThat(Object.keys(opts).every(k=>keys.includes(k)),'UNKNOWN_ARGUMENT')}
function readLocal(rel){requireThat(rel.startsWith('out/private/'),'PRIVATE_PATH_REQUIRED');const b=boundedRead(safePath(ROOT,rel));const value=JSON.parse(b);requireThat(canonicalBytes(value).equals(b),'NONCANONICAL_LOCAL_DRAFT');return value}
async function main(){
 const {cmd,opts}=parse(process.argv.slice(2));
 if(cmd==='help'){console.log('demo [--write run_id] | gateway-overview --gateway PATH | approve --draft out/private/FILE --reviewer ID --confirm-sha HASH --write ID | export --draft out/private/FILE --approval out/private/FILE --write ID | source-pilot [--source-dir PATH] | canonical-receipt --collection ID --ref REF [--source-dir PATH] | eval');return}
 if(cmd==='gateway-overview'){allow(opts,['--gateway']);requireThat(opts['--gateway'],'GATEWAY_REQUIRED');const a=await readOnlyGateway(opts['--gateway']);process.stdout.write(a.bytes);return}
 if(cmd==='source-pilot'){allow(opts,['--source-dir']);const {runSourcePilot}=await import('./source-pilot.mjs');const d=runSourcePilot(opts['--source-dir']??null);process.stdout.write(canonicalBytes(d));return}
 if(cmd==='canonical-receipt'){allow(opts,['--collection','--ref','--source-dir']);const {lookupCanonicalReceipt}=await import('./canonical-receipt.mjs');process.stdout.write(canonicalBytes(lookupCanonicalReceipt({collection:opts['--collection'],ref:opts['--ref'],sourceDir:opts['--source-dir']??null})));return}
 if(cmd==='eval'){allow(opts,[]);const {checkEvalPlan}=await import('./eval-plan.mjs');console.log(JSON.stringify(checkEvalPlan()));return}
 const artifact=loadOffline();
 if(cmd==='demo'){allow(opts,['--write']);const d=runDemo(artifact);if(opts['--write']){const id=opts['--write'];requireThat(/^[a-z0-9_-]{2,40}$/.test(id),'BAD_OUTPUT_ID');privateWrite(ROOT,`out/private/${id}.json`,canonicalBytes(d));privateWrite(ROOT,`out/private/${id}.md`,Buffer.from(renderDraft(d)))}console.log(renderDraft(d));console.log('Draft confirmation digest: '+hashJSON(d));return}
 if(cmd==='approve'){allow(opts,['--draft','--reviewer','--confirm-sha','--write']);requireThat(opts['--draft']&&opts['--reviewer']&&opts['--confirm-sha']&&/^[a-z0-9_-]{2,40}$/.test(opts['--write']||''),'APPROVAL_ARGUMENT_REQUIRED');const d=readLocal(opts['--draft']);const a=approveDraft(d,artifact,{reviewer:opts['--reviewer'],confirmSha:opts['--confirm-sha']});privateWrite(ROOT,`out/private/${opts['--write']}.approval.json`,canonicalBytes(a));console.log('Local self-attested approval recorded; no publication.');return}
 if(cmd==='export'){allow(opts,['--draft','--approval','--write']);requireThat(opts['--draft']&&opts['--approval']&&/^[a-z0-9_-]{2,40}$/.test(opts['--write']||''),'EXPORT_ARGUMENT_REQUIRED');const x=localApprovedExport(readLocal(opts['--draft']),artifact,readLocal(opts['--approval']));privateWrite(ROOT,`out/approved/${opts['--write']}.json`,canonicalBytes(x));console.log('Private local export only; not published.');return}
 throw Error('UNKNOWN_COMMAND')
}
main().catch(e=>{console.error('Research harness refused: '+e.message);process.exitCode=1});
