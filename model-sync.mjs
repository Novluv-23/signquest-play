import {VOCAB,prepare} from "./dtw.mjs?v=08";
import {BASE_SIGNS,BASE_RELEASE} from "./fallback.mjs?v=08";

const ensure=ok=>{if(!ok)throw Error('识别数据校验未通过')};
const MAX_BYTES=24*1024*1024;
export function manifestOK(m){
 ensure(m?.schema==='signquest-dtw-release-v1'&&m.featureVersion===1&&/^[a-f0-9]{64}$/.test(m.sha256)&&m.file==='dtw-'+m.sha256+'.json');
 for(const n of [m.release,m.wordCount,m.sampleCount,m.bytes])ensure(Number.isSafeInteger(n)&&n>0);
 ensure(m.bytes<=MAX_BYTES&&m.sampleCount<=1200&&m.wordCount<=13&&m.wordCount<=m.sampleCount);
}
export async function verifyRelease(m,bytes,keys){
 manifestOK(m);ensure(bytes.byteLength===m.bytes);
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 ensure(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===m.sha256);
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 ensure(data.featureVersion===1&&Array.isArray(data.samples)&&data.samples.length===m.sampleCount);
 const distinct=new Set();
 for(const s of data.samples){
  ensure(keys.includes(s.word)&&['reference','recorded'].includes(s.source)&&Array.isArray(s.frames)&&s.frames.length>=12&&s.frames.length<=350);
  let prev=null;
  for(const f of s.frames){
   ensure(Number.isInteger(f.t)&&(prev===null?f.t===0:f.t>prev&&f.t-prev<=450));
   ensure(Array.isArray(f.v)&&f.v.length===38*VOCAB[s.word].hands&&f.v.every(v=>Number.isFinite(v)&&Math.abs(v)<=20));
   prev=f.t;
  }
  ensure(prev>=700&&prev<=4500);distinct.add(s.word);
 }
 ensure(distinct.size===m.wordCount);
 return Object.freeze(data.samples.map(prepare));
}
function storage(name){
 let database;
 function connect(){return database??=new Promise((resolve,reject)=>{
  const r=indexedDB.open('sq-player-v1:'+name,1);
  r.onupgradeneeded=()=>r.result.createObjectStore('versions');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 })}
 async function transaction(fn){
  const db=await connect();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('versions','readwrite'),s=tx.objectStore('versions');
   const r=s.get('state');let result;
   r.onsuccess=()=>{result=r.result||{};if(fn?.(result))s.put(result,'state')};
   tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error);
  });
 }
 return {read:()=>transaction(),save:(entry,pending)=>transaction(state=>{
   if((state.current?.m.release||0)>entry.m.release||(state.pending?.m.release||0)>entry.m.release)return false;
   if(pending){state.pending=entry;return true}
   if(state.current?.m.sha256!==entry.m.sha256)state.previous=state.current;
   state.current=entry;delete state.pending;return true;
 })};
}
async function fetchAsset(path,limit){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
 try{
  const r=await fetch(path,{cache:'no-store',signal:abort.signal});
  ensure(r.ok&&Number(r.headers.get('content-length')||0)<=limit);
  const b=await r.arrayBuffer();ensure(b.byteLength<=limit);return b;
 }finally{clearTimeout(timer)}
}
export function createSync({keys,onChange=()=>{},request=fetchAsset,cache,offline=false}){
 let current={pool:Object.freeze(BASE_SIGNS.map(prepare)),m:{release:BASE_RELEASE}},staged=null,locked=false,inFlight,last=-Infinity;
 const dir=typeof location==='undefined'?'test':location.pathname.replace(/index\.html$/,'');
 const db=cache||(dir==='/candidate/'?{read:async()=>({}),save:async()=>{}}:storage(dir));
 function activate(){
  if(!staged||locked)return;
  current=staged;staged=null;
  db.save({m:current.m,bytes:current.bytes},false).catch(()=>{});
  onChange(current.m.release);
 }
 async function stage(entry){
  if(!entry)return;
  manifestOK(entry.m);
  if(entry.m.release<=Math.max(current.m.release,staged?.m.release||0))return;
  const pool=await verifyRelease(entry.m,entry.bytes,keys);
  staged={...entry,pool};
  if(locked)await db.save(entry,true).catch(()=>{});
  else activate();
 }
 const boot=offline?Promise.resolve():(async()=>{
  let state;try{state=await db.read()}catch{return}
  for(const entry of [state.pending,state.current,state.previous]){
   if(!entry)continue;
   try{await stage(entry);break}catch{}
  }
 })();
 async function check(force=false){
  if(offline)return;
  if(inFlight)return inFlight;
  if(!force&&Date.now()-last<4500)return;
  last=Date.now();
  inFlight=(async()=>{
   await boot;
   const m=JSON.parse(new TextDecoder().decode(await request('version.json',4096)));
   manifestOK(m);
   if(m.release<=Math.max(current.m.release,staged?.m.release||0))return;
   const bytes=await request(m.file,m.bytes);
   await stage({m,bytes});
  })().catch(()=>{}).finally(()=>{inFlight=null});
  return inFlight;
 }
 return {boot,check,lock(){activate();locked=true;return current.pool},unlock(){locked=false;activate()},
   ready:k=>current.pool.some(s=>s.word===k),get pool(){return current.pool},
   get version(){return current.m.release},get pending(){return staged?.m.release}};
}
