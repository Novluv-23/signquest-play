import {validSample} from "./dtw.mjs";
const FORMAT="signquest-dtw-v1";
let db;
export async function openLibrary(){
  db??=await new Promise((resolve,reject)=>{
    const request=indexedDB.open("signquest-dtw",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("samples",{keyPath:"id"});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return new Promise((resolve,reject)=>{
    const read=db.transaction("samples").objectStore("samples").getAll();
    read.onsuccess=()=>resolve(read.result.filter(validSample));
    read.onerror=()=>reject(read.error);
  });
}
function change(apply) {
  if (!db) return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("samples","readwrite");
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error);
    apply(tx.objectStore("samples"));
  });
}
export function save(samples){
  if (!samples.every(validSample)) throw Error("动作数据格式不正确");
  return change(store=>samples.forEach(s=>store.add(s)));
}
export function remove(id){return change(store=>store.delete(id));}
export function backup(samples){
  const blob=new Blob([JSON.stringify({format:FORMAT,samples})],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="手语模板-"+new Date().toISOString().slice(0,10)+".json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
export async function readBackup(file,samples){
  if (file.size>24*1024*1024) throw Error("请选择小于 24 MB 的备份文件");
  const data=JSON.parse(await file.text());
  if (data.format!==FORMAT || !Array.isArray(data.samples) || !data.samples.every(validSample))
    throw Error("请选择本测试台导出的模板文件");
  const known=new Set(samples.map(s=>s.id));
  const added=[];
  for(const {id,created,word,frames} of data.samples){
    if(known.has(id)) continue;
    known.add(id);
    added.push({id,created,word,frames:frames.map(({t,v})=>({t,v}))});
  }
  return added;
}
