import {createHash} from 'node:crypto';
import {readFileSync,realpathSync,lstatSync,mkdirSync,writeFileSync,chmodSync} from 'node:fs';
import {resolve,relative,sep,dirname} from 'node:path';
export const sha256=b=>createHash('sha256').update(b).digest('hex');
export const requireThat=(condition,code)=>{if(!condition)throw new Error(code)};
const unsafe=new Set(['__proto__','prototype','constructor']);
export function canonical(value){
  if(value===null||typeof value==='boolean'||typeof value==='string')return JSON.stringify(value);
  if(typeof value==='number'){requireThat(Number.isFinite(value),'NON_FINITE');return JSON.stringify(value)}
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  requireThat(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype,'BAD_JSON_OBJECT');
  const keys=Object.keys(value).sort();requireThat(keys.every(k=>!unsafe.has(k)),'UNSAFE_KEY');
  return '{'+keys.map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
}
export const canonicalBytes=value=>Buffer.from(canonical(value)+'\n','utf8');
export const hashJSON=value=>sha256(canonicalBytes(value));
export const loadJSON=p=>JSON.parse(readFileSync(p,'utf8'));
export function pointer(doc,path){
  requireThat(typeof path==='string'&&(path===''||path.startsWith('/')),'BAD_POINTER');
  if(path==='')return doc;
  let cur=doc;for(const seg of path.slice(1).split('/')){
    requireThat(!/~(?![01])/u.test(seg),'BAD_POINTER_ESCAPE');
    const k=seg.replace(/~1/g,'/').replace(/~0/g,'~');
    requireThat(!unsafe.has(k)&&cur!==null&&typeof cur==='object'&&Object.hasOwn(cur,k),'LOCATOR_NOT_FOUND');
    if(Array.isArray(cur))requireThat(/^(0|[1-9][0-9]*)$/.test(k),'BAD_ARRAY_INDEX');
    cur=cur[k];
  }return cur;
}
export function boundedRead(path,maxBytes=65536){
  const stat=lstatSync(path);requireThat(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<=maxBytes,'FILE_BOUNDARY');
  const b=readFileSync(path);requireThat(b.length<=maxBytes,'SIZE_LIMIT');return b;
}
export function safePath(root,rel){
  requireThat(typeof rel==='string'&&!rel.startsWith('/')&&!rel.includes('\\'),'UNSAFE_PATH');
  const parts=rel.split('/');requireThat(parts.every(x=>x&&x!=='.'&&x!=='..'),'UNSAFE_PATH');
  const base=realpathSync(root);let p=base;
  for(const x of parts){p=resolve(p,x);try{requireThat(!lstatSync(p).isSymbolicLink(),'SYMLINK_PATH')}catch(e){if(e.code!=='ENOENT')throw e}}
  const rel2=relative(base,p);requireThat(rel2&&!rel2.startsWith('..'+sep)&&rel2!=='..','UNSAFE_PATH');return p;
}
export function privateWrite(root,rel,b){
  const p=safePath(root,rel);mkdirSync(dirname(p),{recursive:true,mode:0o700});chmodSync(dirname(p),0o700);
  writeFileSync(p,b,{flag:'wx',mode:0o600});return p;
}
