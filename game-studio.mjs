import {VOCAB, capture} from "./dtw.mjs";
import {REFERENCES} from "./references.mjs";
import {gamePool} from "./game-dtw.mjs";
import * as library from "./library.mjs";

export function createStudio({words,keys,cam,connect,disconnect,reset,refresh,loop}) {
  const $=id=>document.getElementById(id);
  const bank=$("bank"), status=msg=>{$("bankStatus").textContent=msg;};
  const prefKey="signquest-dtw-reference-v1";
  let prefs={}, samples=[], pool=[], key=keys[0], job=null, saving=false;
  let db=false, borrowed=false, loading=false, pending=false;
  const ready=k=>pool.some(s=>s.word===k);
  const refs=()=>REFERENCES.filter(r=>r.word===key);
  const takes=()=>samples.filter(s=>s.word===key);
  const missing=()=>keys.filter(k=>!ready(k));
  const locked=()=>!!job||saving||pending||loading;
  function controls(){
    const busy=locked();
    for(const el of bank.querySelectorAll("#bankWords button,#takes button,#bankRefs input,#takeLength")) el.disabled=busy;
    $("record").disabled=!cam.ready||saving||loading||pending;
    $("record").textContent=job?"取消录制":"录制「"+words[key][0]+"」";
    $("bankStart").hidden=!!cam.ready;
    $("bankStart").disabled=busy;
    $("loadFile").disabled=busy;
    $("saveFile").disabled=busy||!samples.length;
    $("bankNext").disabled=busy||!missing().length;
    $("bankClose").disabled=saving;
  }
  function rebuild(){
    pool=gamePool(samples,REFERENCES,prefs,keys);
    reset();
    refresh();
    if(bank.open) render();
  }
  async function load(){
    if(locked()) return;
    loading=true;
    try{prefs=JSON.parse(localStorage.getItem(prefKey)||"{}")||{};}catch{prefs={};}
    try {
      const saved=await library.openLibrary();
      samples=saved;
      db=true;
    }catch{db=false;}
    loading=false;
    rebuild();
    if(bank.open&&!db) status("存储不可用，模板仅本次有效。关闭前请导出。");
  }
  function render(){
    $("bankCount").textContent="可识别 "+(keys.length-missing().length)+" / "+keys.length+" 个词　·　「"+words[key][0]+"」自录 "+takes().length+" 条";
    $("bankWords").replaceChildren(...keys.map(k=>{
      const b=document.createElement("button");
      b.textContent=words[k][0];
      b.dataset.ready=ready(k);
      b.setAttribute("aria-pressed",k===key);
      b.onclick=()=>select(k);
      return b;
    }));
    const [name,hint,src]=words[key];
    $("bankPicture").src=src;
    $("bankPicture").alt=name+"动作图解";
    $("bankHint").textContent=(VOCAB[key].hands===1?"单手 · 左右均可　":"双手 · 同时入镜　")+hint;
    $("bankRefs").replaceChildren(...refs().map(ref=>{
      const label=document.createElement("label"), box=document.createElement("input");
      box.type="checkbox";
      box.checked=prefs[ref.id]??!ref.candidate;
      box.onchange=()=>{
        prefs[ref.id]=box.checked;
        try{localStorage.setItem(prefKey,JSON.stringify(prefs));}
        catch{status("参考模板设置只在本次有效。");}
        rebuild();
      };
      label.append(box,(ref.candidate?"候选":"公开参考")+"「"+ref.label+"」"+(ref.candidate?"第 "+ref.take+" 圈":"")+" · "+ref.frames.length+" 帧");
      return label;
    }));
    $("takes").replaceChildren(...takes().sort((a,b)=>b.created-a.created).map(sample=>{
      const row=document.createElement("div"), del=document.createElement("button");
      del.className="link";
      del.textContent="删除";
      del.onclick=async()=>{
        if(locked()||!confirm("删除这条「"+name+"」模板？手语实验室也会同步删除。")) return;
        saving=true;controls();
        try {
          if(db) await library.remove(sample.id);
          samples=samples.filter(s=>s.id!==sample.id);
          status("已删除一条自录模板。");
        } catch{status("删除失败，请检查浏览器存储权限。");}
        finally {saving=false;rebuild();}
      };
      row.append(new Date(sample.created).toLocaleString("zh-CN")+" · "+sample.frames.length+" 帧 · "+(sample.frames.at(-1).t/1000).toFixed(2)+" 秒",del);
      return row;
    }));
    controls();
  }
  function select(k){
    key=k;
    $("takeLength").value=key==="love"?"4000":["heels","comfort","perfume"].includes(key)?"2800":["you","red","wrist"].includes(key)?"1300":"2000";
    reset();
    render();
    status(db||loading?"倒数 3 秒后做一次完整动作，建议每个词录 3–5 条。":"本次录制只暂存，关闭前请导出。");
  }
  function open(k){
    if(bank.open) return;
    borrowed=!!cam.ready;
    bank.showModal();
    select(k||missing()[0]||keys[0]);
    bank.scrollTop=0;
    $("bankLive").textContent=borrowed?"请将双肩和手入镜":"开启后可试做";
    $("bankLive").dataset.record=false;
    loop();
  }
  function cancel(){
    if(!job) return;
    job=null;
    reset();
    $("bankLive").dataset.record=false;
    $("bankLive").textContent="未识别";
    status("已取消，本次动作未保存。");
    controls();
  }
  bank.oncancel=e=>{if(saving)e.preventDefault();};
  $("bankClose").onclick=()=>bank.close();
  bank.onclose=()=>{
    cancel();
    pending=false;
    if(!borrowed) disconnect();
    reset();refresh();
  };
  $("bankNext").onclick=()=>select(missing().find(k=>keys.indexOf(k)>keys.indexOf(key))||missing()[0]);
  $("bankStart").onclick=async()=>{
    pending=true;controls();
    await connect(status);
    pending=false;
    if(!bank.open) return;
    controls();
    if(cam.ready) status("试做任意动作，或点击录制。倒数 3 秒后开始。");
  };
  $("loadFile").onclick=()=>$("backupFile").click();
  $("saveFile").onclick=()=>library.backup(samples);
  $("backupFile").onchange=async e=>{
    const file=e.target.files[0];
    e.target.value="";
    if(!file||locked()) return;
    saving=true;controls();
    try {
      const added=await library.readBackup(file,samples);
      if(db && added.length) await library.save(added);
      samples.push(...added);
      status("导入 "+added.length+" 条，已跳过重复模板。"+(db?"":"仅本次有效，请保留备份。"));
    } catch {status("无法导入，请选择手语实验室或游戏导出的 JSON 备份。");}
    finally {saving=false;rebuild();}
  };
  $("record").onclick=()=>{
    if(job) return cancel();
    if(locked()||!cam.ready) return;
    reset();
    const start=performance.now()+3000;
    job={start,end:start+Number($("takeLength").value),frames:[],key};
    controls();
    status("请保持双肩和"+(VOCAB[key].hands===2?"双手":"手")+"入镜。倒数结束后做一次「"+words[key][0]+"」。");
  };
  async function finish(){
    const {start,end,frames,key}=job;
    job=null;saving=true;controls();
    $("bankLive").dataset.record=false;
    $("bankLive").textContent="正在检查动作…";
    try {
      const {error,sample}=capture(key,frames,end-start);
      if(error) return status(error);
      sample.id=crypto.randomUUID();sample.created=Date.now();
      if(db) await library.save([sample]);
      samples.push(sample);
      status("已"+(db?"保存":"暂存，请导出")+"「"+words[key][0]+"」第 "+takes().length+" 条 · "+sample.frames.length+" 帧。再做一次可测试识别。");
    } catch{status("保存失败，请检查本机存储空间或改用本机启动器。");}
    finally{saving=false;rebuild();}
  }
  function tick(now){
    if(!job) return;
    const waiting=now<job.start;
    $("bankLive").dataset.record=true;
    $("bankLive").textContent=waiting?"准备 "+Math.ceil((job.start-now)/1000):
      "● 录制 "+Math.max(0,(job.end-now)/1000).toFixed(1)+" 秒";
    if(now>=job.end && (!cam.flight || cam.flight.t>job.end || now>job.end+350)) finish();
  }
  function receive(frame,live){
    if(job){
      if(frame.t>=job.start && frame.t<=job.end) job.frames.push(frame);
    }else if(!saving) $("bankLive").textContent=live;
  }
  return {open,load,tick,receive,cancel,ready,missing,get pool(){return pool;},
    get active(){return bank.open;},get recording(){return !!job;},
    lost(msg){cancel();controls();status(msg);$("bankLive").textContent="摄像头已断开";}};
}
