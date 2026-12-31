import {readFileSync} from 'node:fs';
import {requireThat} from './core.mjs';
const schemas=new Map();
export function schema(name){
  requireThat(/^[a-z_]+$/.test(name),'BAD_SCHEMA');
  if(!schemas.has(name))schemas.set(name,JSON.parse(readFileSync(new URL('../schema/'+name+'.schema.json',import.meta.url),'utf8')));
  return schemas.get(name);
}
function check(x,s,path){
  if(s.const!==undefined)requireThat(x===s.const,'SCHEMA_CONST:'+path);
  if(s.enum)requireThat(s.enum.some(v=>v===x),'SCHEMA_ENUM:'+path);
  if(s.type){
    const types=Array.isArray(s.type)?s.type:[s.type];
    const match=t=>t==='null'?x===null:t==='array'?Array.isArray(x):t==='object'?x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype:t==='integer'?Number.isSafeInteger(x):typeof x===t;
    requireThat(types.some(match),'SCHEMA_TYPE:'+path);
  }
  if(typeof x==='string'){if(s.pattern)requireThat(new RegExp(s.pattern,'u').test(x),'SCHEMA_PATTERN:'+path);if(s.minLength!==undefined)requireThat(x.length>=s.minLength,'SCHEMA_LENGTH:'+path);if(s.maxLength!==undefined)requireThat(x.length<=s.maxLength,'SCHEMA_LENGTH:'+path)}
  if(typeof x==='number'){requireThat(Number.isFinite(x),'SCHEMA_NUMBER:'+path);if(s.minimum!==undefined)requireThat(x>=s.minimum,'SCHEMA_MIN:'+path);if(s.maximum!==undefined)requireThat(x<=s.maximum,'SCHEMA_MAX:'+path)}
  if(Array.isArray(x)){if(s.minItems!==undefined)requireThat(x.length>=s.minItems,'SCHEMA_ITEMS:'+path);if(s.maxItems!==undefined)requireThat(x.length<=s.maxItems,'SCHEMA_ITEMS:'+path);if(s.items)x.forEach((v,i)=>check(v,s.items,path+'/'+i))}
  if(x&&typeof x==='object'&&!Array.isArray(x)&&s.properties){for(const k of s.required||[])requireThat(Object.hasOwn(x,k),'SCHEMA_REQUIRED:'+path+'/'+k);
    for(const [k,v] of Object.entries(x)){requireThat(Object.hasOwn(s.properties,k)||s.additionalProperties!==false,'SCHEMA_EXTRA:'+path+'/'+k);if(Object.hasOwn(s.properties,k))check(v,s.properties[k],path+'/'+k)}}
}
export function validate(name,value){check(value,schema(name),'$');return value}
