import {poster,demonstrate,clearDemo,tickDemo,holdDemo,replayDemo,recapMotion,stopRecap} from './coach.mjs?v=08';
import {createLobby} from './lobby.mjs?v=12';
import {words, syllables, songTime, titleBeats, phrases, chart, lineStarts, clipSeconds} from "./game-chart.mjs";
import {VOCAB, Tracker} from "./dtw.mjs?v=08";
import {trackBeat, deadline, judgeable} from "./game-dtw.mjs";
import {GameCamera} from "./game-camera.mjs";
import {createSync} from "./model-sync.mjs?v=08";

const $ = id => document.getElementById(id);
const music = $('music'), video = $('video'), videoS = $('videoS');
const late = 1.35, early = 0.47;
const TIERS = [
  {name:'PERFECT!', pts:100}, {name:'AWESOME!', pts:85}, {name:'GREAT!', pts:70}, {name:'NICE!', pts:55}
];
// Short cues condensed from each word's dictionary description (full text stays behind "更多提示").
const shortHint = {
  you:'食指指向对方', blanket:'双手从腹部向胸前提', comfort:'手掌贴胸口，逆时针转一圈', like:'食指中指并拢，轻碰脸颊',
  wind:'手掌立起，左右轻扇', guess:'右食指在左手指缝间点两下', unknown:'手从额头一侧移向另一侧', wrist:'食指指向另一只手的手腕',
  perfume:'做出按喷头的动作', scent:'指尖靠近鼻前，再慢慢张开', love:'一手竖拇指，另一手抚过再摆手', red:'食指中指并拢，指尖触唇',
  heels:'双手做鞋形，再交替向前'
};
const wordOrder = [...new Set(chart.map(n => n.key))];
const lineNotes = line => chart.map((n,i)=>({n,i})).filter(o=>o.n.line===line).map(o=>o.i);
const lineText = line => (line===1?'却又':'') + phrases[line].map(p => p[3] + (p[4]||'')).join('');

// Build on the original markup so public, offline and camera builds share the same controls.
function mountPlayViews(){
  const glyph = (paths,box='0 0 24 24')=>'<svg viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
  const back = glyph('<path d="M4 12h16M11 5l-7 7 7 7"/>');
  const play = glyph('<path d="M6 4L20 12L6 20Z" fill="currentColor"/>');
  const webcam = glyph('<rect x="2" y="5" width="14" height="14" rx="3"/><path d="M16 10l6-4v12l-6-4"/>');
  const keyCap = glyph('<rect x="1" y="5" width="22" height="14" rx="3"/><path d="M6 12v2h12v-2"/>');
  const eye = glyph('<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>');
  const spark = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor"><path d="M16 0Q17 15 32 16Q17 17 16 32Q15 17 0 16Q15 15 16 0Z"/></svg>';
  const setup=$('sSetup'),panel=setup.querySelector('.setupCard');
  setup.prepend($('btnSetupBack'));
  $('btnSetupBack').innerHTML=back+'返回选关';
  panel.querySelector('h2').id='setupHeading';
  const side=document.createElement('div');
  side.className='sq-setupSide';
  side.append(...panel.children);
  panel.append(side);
  side.insertAdjacentHTML('afterbegin','<div class="sq-kicker" id="setupTrack"></div>');
  const visual=document.createElement('div');
  visual.className='sq-cameraFrame';
  visual.innerHTML='<div class="sq-focus"><i></i><i></i><i></i><i></i></div>'+
    '<div class="sq-standby" aria-hidden="true"><div class="sq-camLens">'+webcam+'</div><span>摄像头未开启</span></div>';
  visual.insertAdjacentHTML('beforeend','<sq-friends></sq-friends>');
  visual.append($('camPreview'),$('setupMsg'));
  panel.append(visual,side);
  $('btnAllow').innerHTML=webcam+'开启摄像头';
  $('btnSetupGo').innerHTML=play+'开始挑战';
  const alt=$('btnNoCam').closest('.row');
  alt.classList.add('sq-alternates');
  alt.insertAdjacentHTML('beforebegin','<div class="sq-divider">无需摄像头</div>');
  alt.insertAdjacentHTML('afterbegin','<button type="button" class="btn ghost small" id="btnTap">'+keyCap+'空格节拍</button>');
  $('btnNoCam').innerHTML=eye+'只跟练';
  alt.insertAdjacentHTML('afterend','<small id="sqModeHint">空格节拍只评节奏，跟练模式不计分。</small>');
  $('btnPause').innerHTML=glyph('<path d="M8 5v14M16 5v14" stroke-width="4"/>');
  $('hud').querySelector('.hudBrand').insertAdjacentHTML('afterbegin',spark);
  $('progWrap').before($('stageTag'));
  $('progWrap').setAttribute('aria-label','本关进度');
  $('progWrap').insertAdjacentHTML('afterend','<div id="runMode"></div>');
  $('demo').querySelector('figure').insertAdjacentHTML('afterbegin','<div id="sqSignHead"><span id="sqSignLabel">动作示范</span><span id="sqBeatNo"></span></div>');
  $('arena').insertAdjacentHTML('beforeend',
    '<div id="sqTurntable" hidden><div id="sqDeckTop"><span class="sq-led"></span><span id="sqDeckLabel"></span></div>'+
    '<div class="sq-discSpace"><button type="button" id="tapPad" aria-label="打拍，快捷键为空格" aria-keyshortcuts="Space">'+
      '<span class="sq-vinyl" aria-hidden="true"><i></i><i></i>'+spark+'</span>'+
      '<span class="sq-cue" aria-hidden="true"></span><span class="sq-discCenter">'+spark+'</span></button></div>'+
    '<div id="sqTapTip"></div></div>');
  $('count').insertAdjacentHTML('beforeend','<div id="countTip"></div>');
  $('btnStartShow').insertAdjacentHTML('afterend','<button class="btn ghost" id="btnReadyTap">'+keyCap+'空格节拍</button>');
  $('sReady').insertAdjacentHTML('beforeend','<button class="btn ghost small" id="btnReadyBack">返回选关</button>');
  $('sResults').insertAdjacentHTML('afterbegin','<div class="sq-scoreSheet"><div class="sq-outcome"></div><div class="sq-reflection"></div></div>');
  const report=$('sResults').querySelector('.sq-outcome');
  const review=$('sResults').querySelector('.sq-reflection');
  const actions=$('sResults').querySelector('.resBtns');
  report.append($('recapScope'),$('resTitle'),$('resFull'),$('sResults').querySelector('.resMain'),$('sResults').querySelector('.statGrid'),$('sResults').querySelector('.resLine'));
  const top=document.createElement('div');
  top.className='sq-recapTop';
  report.prepend(top);top.append($('recapScope'));
  top.insertAdjacentHTML('beforeend','<sq-friends></sq-friends>');
  review.insertAdjacentHTML('afterbegin','<div id="sqRecapHeading"></div>');
  review.append($('recap'),$('review'),$('resNote'));
  review.parentNode.append(actions);
  $('resFull').textContent='FULL COMBO';
  $('btnHome').innerHTML=back+'返回选关';
  $('ovSettings').querySelector('.panel').classList.add('sq-controlPanel');
  for(const [id,name] of [['setMusic','音乐音量'], ['setSfx','反馈音效']]){
    const el=$(id);el.parentElement.firstChild.textContent = name;
    el.insertAdjacentHTML('afterend','<output for="'+id+'" id="'+id+'Value"></output>');
  }
  for(const id of ['ovPause','ovSettings','ovAbout']){
    const shade=$(id);
    const close=id==='ovPause'?'继续游戏':'关闭';
    shade.querySelector('h2').insertAdjacentHTML('afterend',
      '<button type="button" class="sq-modalClose" title="'+close+'" aria-label="'+close+'">'+glyph('<path d="M6 6l12 12M18 6L6 18"/>')+'</button>');
    const dismiss=()=>id==='ovPause'?resumeGame():id==='ovSettings'?closeSettings():closeAbout();
    shade.querySelector('.sq-modalClose').onclick=dismiss;
    shade.addEventListener('click',e=>{if(e.target===shade&&id!=='ovPause')dismiss()});
  }
  $('pResume').innerHTML=play+'继续挑战';
  $('ovAbout').querySelector('.panel p').textContent='蔡健雅《红色高跟鞋》 · 约 29 秒选段，四句歌词，13 个手语词，16 拍。';
  const source=$('ovAbout').querySelector('a[href*="modelscope.cn"]');
  if(source)source.parentElement.firstChild.textContent='识别模板来自本项目录制的手语动作及 ';
}
mountPlayViews();

function modeName(){
  return mode==='tap' ? '空格节拍' : mode==='watch' ? '自由跟练' : '手语识别';
}
function setModeUI(){
  $('app').dataset.playMode=mode;
  $('runMode').textContent=modeName();
  $('sqDeckLabel').textContent=modeName();
  $('tapPad').disabled=mode!=='tap';
  $('sqTapTip').innerHTML=mode==='tap'?'<kbd>空格</kbd> 或点唱片打拍':'看左侧示范，跟着节拍做动作';
  $('countTip').textContent=mode==='tap'?'音符到达竖线时按空格':mode==='cam'?'跟着示范做手语':'看示范跟练，不计分';
  $('scoreLbl').textContent=mode==='tap'?'节拍得分':'动作得分';
  $('laneHint').textContent=mode==='tap'?'SPACE':'BEAT';
}
/* ---------------- settings & storage ---------------- */
const SKEY = 'signquest.v1';
const store = {
  get(){ try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; } },
  set(o){ try { localStorage.setItem(SKEY, JSON.stringify({...store.get(), ...o})); } catch {} }
};
const settings = Object.assign({musicVol:.8, sfxVol:.7, leadMs:80, speed:'auto',
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches}, store.get().settings || {});
for(const field of ['musicVol','sfxVol']){
  const v=Number(settings[field]);
  settings[field]=Number.isFinite(v)?Math.min(1,Math.max(0,v)):.7;
}
settings.leadMs=Math.min(400,Math.max(-400,Number(settings.leadMs)||0));
if(!['auto','.6','.75','1'].includes(settings.speed))settings.speed='auto';
function applySettings(){
  $('setMusicValue').textContent=Math.round(100*settings.musicVol)+'%';
  $('setSfxValue').textContent=Math.round(100*settings.sfxVol)+'%';
  music.volume = settings.musicVol;
  const lead=settings.leadMs;
  $('setSync').value=lead;
  $('syncValue').textContent=lead===0?'原始时间':(lead>0?'提前':'推后')+Math.abs(lead)+' 毫秒';
  document.documentElement.classList.toggle('reduce', settings.reduce);
  $('setMusic').value = settings.musicVol; $('setSfx').value = settings.sfxVol;
  $('setSpeed').value = settings.speed; $('setReduce').checked = settings.reduce;
  store.set({settings});
}

/* ---------------- sound (synth, no assets) ---------------- */
let actx;
function ac(){
  if(!actx){ try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
  if(actx && actx.state === 'suspended') actx.resume().catch(()=>{});
  return actx;
}
function tone(f, d=.12, type='triangle', v=.22, delay=0){
  if(!settings.sfxVol) return;
  const a = ac(); if(!a) return;
  const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(.0002, v*settings.sfxVol), t0+.015);
  g.gain.exponentialRampToValueAtTime(.0001, t0+d);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0+d+.03);
}
const sfx = {
  hit(tier){
    const base = [1046,880,784,659][tier];
    tone(base, .12, 'triangle', .26);
    if(tier<=1) tone(base*1.25, .14, 'triangle', .2, .07);
    if(tier===0) tone(base*1.5, .2, 'triangle', .2, .14);
  },
  combo(){ [660,830,990,1320].forEach((f,i)=>tone(f,.14,'square',.12,i*.07)); },
  tick(){ tone(440,.1,'square',.1); },
  go(){ tone(880,.3,'square',.14); tone(1320,.3,'triangle',.18,.05); },
  fanfare(){ [523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.2,'triangle',.22,i*.1)); },
  soft(){ tone(330,.1,'sine',.1); },
  click(){ tone(600,.05,'square',.06); }
};

/* ---------------- state ---------------- */
let S = 'INTRO', prevS = '', sub = '', subT = 0, clockT = 0, mode = 'cam';
let plan = {words:[], sents:[]}, wi = 0, si = 0, step = 0, reached = 0;
let tryT = 0, afterSetup = 'tutorial', settingsFrom = '', modalOpen = '';
const wordState = {};            // key -> 'done' | 'skip'
let R = null;                    // active rhythm run
let st = newStats();
let results = [], noteEls = [], hitX = .14, pxPerSec = 200;
function newStats(){ return {score:0, streak:0, best:0, counts:[0,0,0,0], hits:0, miss:0}; }
const timers = new Set();
const later = (fn, ms) => { const id = setTimeout(()=>{ timers.delete(id); fn(); }, ms); timers.add(id); return id; };
const clearLater = () => { timers.forEach(clearTimeout); timers.clear(); };

function setState(s){
  if(s==='PAUSED')holdDemo(true);
  else if(!['WORD_TUTORIAL','SENTENCE_PRACTICE','PLAYING'].includes(s)){
    clearDemo();displayed='';displayBeat=null;
  }else if(S==='PAUSED')holdDemo(sub==='count');
  if(s!=='RESULTS')stopRecap();
  S = s; $('app').dataset.state = s; ensureLoop(); }
const SCREENS = ['sIntro','sSetup','sGame','sReady','sResults'];
function screen(id){ for(const s of SCREENS) $(s).hidden = s !== id; }
const say = t => { $('ariaLive').textContent = t; };

/* ---------------- main loop (single rAF) ---------------- */
let raf = 0, lastNow = 0;
function ensureLoop(){ if(!raf){ lastNow = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now){
  raf = 0;
  const dt = Math.max(0, Math.min(.1, (now - lastNow)/1000)); lastNow = now;
  if(S !== 'PAUSED' && !document.hidden){ clockT += dt; subT += dt; }
  try {
    if(!document.hidden){
      update(now,dt);
      const context=trackingContext();
      if(context && !(context==='beat'&&R.draining)) cam.pump(context==='setup'?videoS:video,context,music.currentTime);
    }
  } catch(e){ console.error(e); }
  fxStep(dt);
  if(!raf && !document.hidden && (particles.length || !['INTRO','PAUSED','READY'].includes(S) && (S!=='RESULTS'||resT<1.15) && (S!=='CAMERA_SETUP'||cam.ready))) raf = requestAnimationFrame(frame);
}
function update(now, dt){
  switch(S){
    case 'WORD_TUTORIAL': return updateWord(now, dt);
    case 'SENTENCE_PRACTICE': return updateSentence(now, dt);
    case 'PLAYING': return updatePlaying(now);
    case 'TUTORIAL_COMPLETE': if(subT > 2.3) goReady(); return;
    case 'RESULTS': return updateResultsAnim(dt);
  }
}

/* ---------------- FX particles ---------------- */
const fx = $('fx'), fctx = fx.getContext('2d');
const particles = [];
function fxResize(){
  const r = Math.min(2, devicePixelRatio || 1);
  fx.width = innerWidth * r; fx.height = innerHeight * r; fctx.setTransform(r,0,0,r,0,0);
}
addEventListener('resize', ()=>{ fxResize(); measureLane(); });
function burst(x, y, color, n=18, ring=true){
  if(settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(ring) particles.push({kind:'ring',x,y,r:12,life:.34,max:.34,color});
  const count=Math.min(14,Math.ceil(n/2));
  for(let i=0;i<count;i++){
    const rot=i*Math.PI*2/count,sp=120+65*Math.random();
    particles.push({kind:'tick',x:x+20*Math.cos(rot),y:y+20*Math.sin(rot),vx:Math.cos(rot)*sp,vy:Math.sin(rot)*sp,life:.4,max:.4,size:6+Math.random()*6,rot,color});
  }
  ensureLoop();
}
function fxStep(dt){
  if(!particles.length)return;
  fctx.clearRect(0,0,innerWidth,innerHeight);
  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i]; p.life -= dt;
    if(p.life <= 0){ particles.splice(i,1); continue; }
    const k = p.life/p.max;
    fctx.globalAlpha = Math.min(1, k*1.6);
    if(p.kind==='ring'){
      fctx.strokeStyle = p.color; fctx.lineWidth = 3*k;
      fctx.beginPath(); fctx.arc(p.x,p.y,p.r + (1-k)*50,0,7); fctx.stroke();
    } else {
      p.x += p.vx*dt; p.y += p.vy*dt;
      fctx.strokeStyle=p.color;fctx.lineCap='round';fctx.lineWidth=2.6*k;
      fctx.beginPath();fctx.moveTo(p.x,p.y);fctx.lineTo(p.x+p.size*k*Math.cos(p.rot),p.y+p.size*k*Math.sin(p.rot));fctx.stroke();
    }
  }
  fctx.globalAlpha = 1;
}
function centerOf(el){ const r = el.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }
const TCOL = ['#0755ef','#007865','#ce4d15','#485275'];

/* ---------------- feedback widgets ---------------- */
function restartAnim(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function judge(text, tier, opts={}){
  if(tier===0||tier===1)$('hud').querySelector('sq-friends')?.react('clap');
  const j = $('judge');
  j.textContent = text;
  j.className = tier >= 0 ? 't'+tier : 'soft';
  if(text.length > 5) j.classList.add('wide');
  restartAnim(j, 'show');
  $('gain').classList.remove('show');
  if(opts.gain){ $('gain').textContent = opts.gain; restartAnim($('gain'), 'show'); }
  say(text);
}
function clearJudge(){ $('judge').className = ''; $('judge').textContent = ''; $('gain').className = ''; }
function setCombo(n){
  $('comboNum').textContent = n >= 2 ? n : '';
  $('comboLbl').textContent = n >= 2 ? 'COMBO' : '';
  if(n >= 2) restartAnim($('comboNum'), 'bump');
}
function banner(small, main, subtext, ms, cb){
  $('bnSmall').textContent = small || ''; $('bnMain').textContent = main; $('bnSub').textContent = subtext || '';
  const b = $('banner'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  const m = $('bnMain'); m.style.animation = 'none'; void m.offsetWidth; m.style.animation = '';
  say(main);
  later(()=>{ b.classList.remove('on'); cb && cb(); }, ms);
}
function hideBanner(){ $('banner').classList.remove('on'); }

/* ---------------- sign picture / demo pane ---------------- */
let displayed = '',displayBeat=null;
const againPose=document.createElement('button');
againPose.id='againPose';againPose.type='button';againPose.textContent='重播动作';againPose.onclick=replayDemo;
$('sqSignHead').append(againPose);
function showSign(key,beat=null,next=null){
  $('observe').hidden=mode!=='cam'||models.ready(key);
  if(displayed===key && displayBeat===beat)return;
  displayBeat=beat;
  againPose.hidden=!!beat;
  if(!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('sign').animate([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});
  displayed = key;
  const [word, hint, src] = words[key];
  $('word').textContent = word;
  $('hint').textContent = (VOCAB[key].hands===1?'左右手均可 · ':'')+(shortHint[key] || '');
  $('detail').textContent = hint; $('detail').hidden = true;
  $('detailBtn').setAttribute('aria-expanded','false'); $('detailBtn').textContent = '更多提示';
  $('sign').alt = word + '的动作示范';
  demonstrate(key,settings.reduce,beat,next);
  if(!beat)$('hud').querySelector('sq-friends')?.react('nod');
}
function toggleDetail(force){
  const d = $('detail'); d.hidden = force === undefined ? !d.hidden : !force;
  $('detailBtn').setAttribute('aria-expanded', String(!d.hidden));
  $('detailBtn').textContent = d.hidden ? '更多提示' : '收起提示';
}
function showNext(key, label){
  const box = $('nextBox');
  if(!key){ box.style.visibility = 'hidden'; return; }
  box.style.visibility = 'visible';
  if($('nextWord').textContent!==words[key][0]||$('nextImg').dataset.pose!==key){
    $('nextImg').dataset.pose=key;$('nextImg').src=poster(key); $('nextImg').alt=words[key][0]+'的动作示范';
    $('nextWord').textContent=words[key][0];
  }
  const l=$('nextLabel'), nextLabel=label||'下一个';
  if(l.textContent!==nextLabel)l.textContent=nextLabel;
  l.classList.toggle('go',label==='准备');
}

/* ---------------- local tracking and independent sign recognition ---------------- */
let requestNumber=0;
let tracker=new Tracker(), seenAt=-99, prevFrame=0;
const cam=new GameCamera(receiveFrame, cameraLost);
const models=createSync({keys:wordOrder,offline:!!document.getElementById('packed'),
  onChange:()=>{resetTracking();refreshIntro();lobby.updateCoverage()}});
function resetTracking(){
  tracker=new Tracker();
  prevFrame=0;
  cam.reset();
  $('actual').textContent='未识别';
  $('actual').classList.remove('hit');
  $('signal').textContent='';
  clearPositionHint();
}
function stopCamera(){
  requestNumber++;
  cam.stop();
  for(const v of [video,videoS]) v.srcObject=null;
  $('camPreview').hidden=true;
  $('camPreview').classList.remove('ok');
  resetTracking();
}
async function openCamera(){
  const request=++requestNumber,active=()=>request===requestNumber&&S==='CAMERA_SETUP';
  const status=msg=>{if(active())$('setupMsg').textContent=msg};
  $('btnAllow').disabled=true;
  try{
    const stream=await cam.open(status);
    if(!stream||!active())return;
    mode='cam';
    $('camPreview').hidden=false;
    status('摄像头已连接，正在检查画面…');
    if(!await cam.attach(videoS,video)||!active())return;
    ensureLoop();
  }catch(e){
    if(active())cameraLost(e.message);
  }
}
function cameraLost(message){
  stopCamera();
  if(S==='CAMERA_SETUP'){
    $('btnAllow').disabled=false;
    $('btnAllow').lastChild.textContent='重新连接';
    $('setupMsg').textContent=message;
    $('btnAllow').hidden=false;
    $('btnSetupGo').hidden=true;
  } else if(['WORD_TUTORIAL','SENTENCE_PRACTICE','PLAYING','PAUSED'].includes(S)){
    if(S==='PAUSED') setState(prevS);
    pauseGame(message+' 请重新连接摄像头后重试。',true);
  }
}
function trackingContext(){
  if(S==='CAMERA_SETUP') return 'setup';
  if(mode!=='cam' || S==='PAUSED') return '';
  if(S==='WORD_TUTORIAL' && sub==='try') return 'try';
  if(S==='SENTENCE_PRACTICE' && sub==='follow') return 'follow';
  if(R && !R.over && !R.listening && (sub==='play'||sub==='run')) return 'beat';
  return '';
}
function receiveFrame(frame,data,flight){
  const context=trackingContext();
  if(!context || context!==flight.context || document.hidden) return;
  const {t,h}=frame;
  const tracking=!data.anchor?'请让双肩入镜':!h.length?'请把手移入画面':'检测到'+h.length+'只手';
  if(context==='setup'){
    if($('btnSetupGo').hidden){
      $('camPreview').classList.add('ok');
      $('btnAllow').hidden=true;
      $('btnSetupGo').hidden=false;
      $('btnSetupGo').focus({preventScroll:true});
    }
    const msg=(cam.compat?'兼容模式 · ':'')+tracking+(data.anchor&&h.length?'，可以继续':'');
    if($('setupMsg').textContent!==msg)$('setupMsg').textContent=msg;
    return;
  }
  tracker.push(frame);
  const hit=tracker.detect(t,R?.pool||models.pool,undefined,true);
  const live=h.length && t-tracker.lastHit<350 ? tracker.confirmed : null;
  const expected=context==='try'?plan.words[wi]:context==='follow'?chart[idxs[step]].key:displayed;
  const canScore=models.ready(expected);
  const label=!data.anchor?'请让双肩入镜':!canScore?'跟练中':live?'识别到「'+VOCAB[live.word].name+'」':!h.length?'未识别':h.length===1&&VOCAB[expected]?.hands===2?'再抬起另一只手':'正在确认动作';
  const info=!data.anchor?'身体稍向后移':!h.length?tracking:!canScore?'这拍只跟练，不扣分':live?.word===expected?'动作匹配':shortHint[expected]||'保持双肩入镜';
  if($('actual').textContent!==label)$('actual').textContent=label;
  $('actual').classList.toggle('hit',canScore&&live?.word===expected);
  $('signal').textContent=info;
  if(h.length) seenAt=clockT;
  positionHint(data.points,!!data.anchor);
  if(context==='beat'){
    processHit(hit,t,songTime(flight.mediaTime,R.rate,settings.leadMs));
    return;
  }
  if(prevFrame && h.length) tryActive+=Math.min(.25,(t-prevFrame)/1000);
  prevFrame=t;
  if(!canScore||!hit) return;
  const target=context==='try'?plan.words[wi]:chart[idxs[step]].key;
  if(hit.word===target) {
    if(context==='try') wordSuccess(); else followSuccess();
  } else tutMsg('再试试','识别到「'+VOCAB[hit.word].name+'」，目标是「'+words[target][0]+'」');
}
function positionHint(hands,anchor){
  let msg = '';
  if(!anchor) msg='身体稍向后，让双肩进入画面';
  else if(!hands.length){ if(clockT - seenAt > 1.2) msg = '请把手移入画面'; }
  else if(hands.some(h => h.some(p => p.x < .02 || p.x > .98 || p.y > .985 || p.y < .01))) msg = '手靠近画面边缘，往后退一点';
  const el = $('camHint'); el.textContent = msg; el.classList.toggle('on', !!msg);
}
function clearPositionHint(){ $('camHint').classList.remove('on'); }

/* ---------------- shared UI helpers ---------------- */
let tryActive = 0, sIdx = 0, idxs = [], pracOutcome = null;
// Tutorial grading uses a real measurement: seconds with hands in view before the matcher passed.
const tierByTime = sec => sec <= 3 ? 0 : sec <= 7 ? 1 : sec <= 14 ? 2 : 3;
const setProg = pct => {
  const normalized=Math.max(0,Math.min(100,pct));
  $('prog').style.width=normalized.toFixed(2)+'%';
  const value=String(Math.round(normalized));
  if($('progWrap').getAttribute('aria-valuenow')!==value)$('progWrap').setAttribute('aria-valuenow',value);
};
function prepGameUI(kind){
  $('stageTag').textContent = kind==='word' ? '逐词练习' : kind==='sent' ? '分句跟练' : scopeTitle();
  $('scoreBox').hidden = kind !== 'show' || mode==='watch';
  setModeUI();
  $('sqBeatNo').textContent='';
  $('sqSignLabel').textContent=kind==='show'?'当前动作':'动作示范';
  dockMode(kind === 'show' ? 'play' : 'tut');
  clearJudge(); setCombo(0); clearPositionHint(); showNext(null);
  $('chips').hidden = kind !== 'sent';
  $('comboBox').style.visibility = 'visible';
  setProg(0);
}
function dockMode(m){
  $('tutDock').hidden = m !== 'tut'; $('playDock').hidden = m !== 'play';
  $('arena').classList.toggle('playing', m === 'play');
  if(m === 'play') measureLane();
}
function layout(solo){
  const single = solo || (mode==='watch' && $('playDock').hidden);
  $('arena').classList.toggle('solo',single);
  $('cam').hidden = single || mode!=='cam';
  $('sqTurntable').hidden=single || mode==='cam';
  if(!single&&mode==='tap')$('tapPad').focus({preventScroll:true});
}
function setBtns({replay, primary, skip}){
  $('btnReplay').hidden = !replay; if(replay) $('btnReplay').textContent = replay;
  $('btnPrimary').hidden = !primary; if(primary) $('btnPrimary').textContent = primary;
  $('btnSkip').hidden = !skip; if(skip) $('btnSkip').textContent = skip;
  $('btnSkip').classList.remove('glow');
}
function tutMsg(tag, text){ $('tutMsg').innerHTML = ''; const b = document.createElement('b'); b.textContent = tag; $('tutMsg').append(b, text || ''); }
function renderDots(){
  const sentMode = S === 'SENTENCE_PRACTICE';
  const list = sentMode ? plan.sents : plan.words;
  const cur = sentMode ? sIdx : wi;
  $('dots').replaceChildren(...list.map((k,i) => {
    const b = document.createElement('button'); b.type = 'button';
    const done = sentMode ? i < sIdx : wordState[k] === 'done';
    const skipped = !sentMode && wordState[k] === 'skip';
    b.className = 'dot' + (i === cur ? ' now' : done ? ' done' : skipped ? ' skip' : '');
    b.setAttribute('aria-label', sentMode ? '第 ' + (k+1) + ' 句' : words[k][0]);
    b.disabled = i > reached;
    b.onclick = () => { sentMode ? startSentence(i) : startWord(i); };
    return b;
  }));
}
function renderChips(k){
  $('chips').replaceChildren(...idxs.map((ci,j) => {
    const s = document.createElement('span');
    s.className = 'chip' + (j === k ? ' now' : j < k ? ' done' : '');
    s.textContent = words[chart[ci].key][0];
    return s;
  }));
}

/* ---------------- flow entry ---------------- */
function selectedLine(){
  const value=$('scope').value;
  return value!=='' && phrases[Number(value)] ? Number(value) : null;
}
function scopeTitle(){
  const line=selectedLine();
  return line===null ? '完整挑战' : '第 '+(line+1)+' 句';
}
function fullPlan(){
  const line=selectedLine();
  return line===null
    ? {words:wordOrder.slice(),sents:phrases.map((_,i)=>i)}
    : {words:lineNotes(line).map(i=>chart[i].key),sents:[line]};
}
function stopAll(){
  stopClock(); clearLater(); hideBanner(); $('count').classList.remove('on');
  clearDemo();displayed='';displayBeat=null;
  R = null; resetTracking(); particles.length = 0; fctx.clearRect(0,0,innerWidth,innerHeight);
}
function beginFlow(target, p){
  models.check();
  models.lock();
  if(p) plan = p;
  ac(); unlockAudio();
  if(cam.ready || mode !== 'cam'){ launch(target); } else goSetup(target);
}
function launch(target){
  stopAll(); closeModals();
  if(target === 'show') startShow(); else startWordStage();
}
let audioUnlocked = false;
function unlockAudio(){
  if(audioUnlocked) return; audioUnlocked = true;
  try {
    music.muted = true;
    const p = music.play();
    if(p) p.then(()=>{ if(!R){ music.pause(); music.currentTime = 0; } music.muted = false; }).catch(()=>{ music.muted = false; });
  } catch { music.muted = false; }
}
function goSetup(target){
  stopAll(); afterSetup=target;
  refreshIntro();
  $('setupTrack').textContent='红色高跟鞋　/　'+scopeTitle()+(target==='show'?'　/　'+Number($('tempo').value)+'×':'');
  $('setupHeading').textContent=target==='show'?'准备挑战':'分步教学';
  $('btnSetupGo').lastChild.textContent=target==='show'?'开始挑战':'开始教学';
  $('btnTap').hidden=target!=='show';
  $('sqModeHint').textContent=target==='show'?'空格节拍只评节奏，跟练模式不计分。':'跟着示范学习，动作由自己确认。';
  $('btnNoCam').lastChild.textContent=target==='show'?'只跟练':'看示范跟练';
  setState('CAMERA_SETUP');screen('sSetup');
  $('btnAllow').hidden=false; $('btnAllow').disabled=false;
  $('btnAllow').lastChild.textContent='开启摄像头';
  $('btnSetupGo').hidden=true;
  $('setupMsg').textContent='';
  $('btnAllow').focus({preventScroll:true});
}
function goHome(){
  stopAll(); stopCamera(); closeModals();
  $('ovPause').hidden = true;
  mode = 'cam'; wi = sIdx = 0; delete $('app').dataset.playMode;
  models.unlock();setState('INTRO'); screen('sIntro'); refreshIntro();
  lobby.home();
}
function refreshIntro(){
  const keys=fullPlan().words;
  const count=keys.filter(models.ready).length;
  const msg='可识别 '+count+' / '+keys.length+' 个词'+(count===keys.length?' · 全部计分':count?' · 其余跟练':' · 本关仅跟练');
  $('coverCount').textContent=msg;
  const counted=[...new Set(keys.filter(models.ready))].map(k=>words[k][0]);
  $('coverage').textContent=counted.length?'本关可识别 '+counted.length+' 个词　·　词库 v'+models.version+'　'+models.pool.length+' 条示范'+(count<keys.length?'，其余动作只跟练':''):'本关仅跟练，不计动作分';
}
function guideTry(){
  const text=sub==='try'?'对着摄像头做一遍，不限时':'慢慢跟做，不限时 · '+lineText(plan.sents[sIdx]);
  if(models.ready(displayed)) tutMsg(sub==='try'?'试一试':'跟着做',text);
  else tutMsg('仅跟练','「'+words[displayed][0]+'」不计分，做完后点下一步');
}

/* ---------------- STAGE 01 · WARM UP ---------------- */
function startWordStage(){
  clearLater();
  for(const k of plan.words) delete wordState[k];
  wi = 0; reached = 0;
  setState('WORD_TUTORIAL'); screen('sGame'); prepGameUI('word');
  sub = 'intro'; subT = 0;
  layout(true);
  banner(scopeTitle(), '逐词练习', mode === 'watch' ? '先看动作，不使用摄像头' : '一个一个学手语 · 不计时', 1800);
  showSign(plan.words[0]); renderDots(); tutMsg('', '');
  setBtns({});
}
function startWord(i){
  hideBanner();
  wi = i; reached = Math.max(reached, i);
  const key = plan.words[i];
  sub = 'watch'; subT = 0; tryActive = 0; resetTracking();
  $('sqBeatNo').textContent=(i+1)+' / '+plan.words.length;
  displayed='';showSign(key); layout(true); clearJudge(); clearPositionHint(); setCombo(0);
  tutMsg('看示范', mode === 'watch' ? '先看动作，再点下一步' : '看清动作后，试着跟做');
  setBtns({primary: mode === 'cam' ? '试一试' : '下一步'});
  $('btnPrimary').focus({preventScroll:true});
  $('autoBar').hidden = true;
  renderDots(); setProg(i / plan.words.length * 100);
}
function startTry(){
  sub = 'try'; subT = 0; tryActive = 0; resetTracking(); seenAt = clockT;
  layout(false); showNext(null);
  guideTry();
  setBtns({replay:'再看一次', skip:models.ready(displayed)?'跳过':'下一步'});
}
function celebrate(tier, gain){
  judge('动作匹配', tier, {gain});
  sfx.hit(tier);
  const [x,y] = centerOf($('judgeBox'));
  burst(x, y, TCOL[tier], tier === 0 ? 30 : 18);
}
function wordSuccess(){
  const key = plan.words[wi];
  wordState[key] = 'done';
  const tier = tierByTime(tryActive);
  sub = 'success'; subT = 0;
  celebrate(tier);
  tutMsg('做对了', '「'+words[key][0]+'」');
  setBtns({}); clearPositionHint();
  renderDots(); setProg((wi+1) / plan.words.length * 100);
}
function nextWord(){
  if(wi + 1 < plan.words.length) startWord(wi + 1); else wordsDone();
}
function wordsDone(){
  sub = 'done'; subT = 0; setBtns({}); clearJudge();
  banner(scopeTitle(), '逐词练习完成', '', 2300);
  sfx.fanfare(); burst(innerWidth/2, innerHeight/2, '#1465ff', 40);
}
function updateWord(now, dt){
  if(sub === 'intro'){ if(subT > 1.8){ hideBanner(); startWord(0); } return; }
  if(sub === 'done'){ if(subT > 2.3){ hideBanner(); plan.sents.length ? startSentenceStage() : tutorialComplete(); } return; }
  if(sub === 'success'){ if(subT > 1.6) nextWord(); return; }
  if(sub === 'try'){
    if(subT > 12 && $('detail').hidden && !R){ toggleDetail(true); }
    if(subT > 25) $('btnSkip').classList.add('glow');
  }
}

/* ---------------- STAGE 02 · FIND THE RHYTHM ---------------- */
function startSentenceStage(){
  setState('SENTENCE_PRACTICE'); prepGameUI('sent');
  sub = 'intro'; subT = 0; sIdx = 0; reached = 0;
  $('autoBar').hidden=true; layout(true); setBtns({});
  banner(scopeTitle(), '分句跟练', mode === 'watch' ? '看示范，跟着音乐做手语' : '跟着示范，把动作连起来', 1900);
  tutMsg('', '');
}
function startSentence(k){
  hideBanner(); stopClock(); R = null;
  sIdx = k; reached = Math.max(reached, k);
  const line = plan.sents[k]; idxs = lineNotes(line);
  sub = 'watch'; subT = 0; step = 0; resetTracking();
  setState('SENTENCE_PRACTICE'); dockMode('tut'); layout(true); clearJudge(); setCombo(0); clearPositionHint();
  $('stageTag').textContent = '第 '+(line+1)+' 句 · 跟练';
  $('autoBar').hidden = true;
  $('sqBeatNo').textContent=(k+1)+' / '+plan.sents.length+' 句';
  showSign(chart[idxs[0]].key); renderChips(0);
  tutMsg('看示范', lineText(line));
  setBtns({});
  renderDots(); setProg(k / plan.sents.length * 100);
}
function startFollow(){
  sub = 'follow'; subT = 0; step = 0; tryActive = 0; seenAt = clockT;
  layout(false); showFollowStep();
  setBtns({replay:'再看一遍', skip:models.ready(displayed)?'跳过这个动作':'下一步'});
}
function showFollowStep(){
  const key = chart[idxs[step]].key;
  showSign(key); renderChips(step);
  const nx = idxs[step+1];
  showNext(nx === undefined ? null : chart[nx].key);
  guideTry();
  $("btnSkip").textContent=models.ready(key)?"跳过这个动作":"下一步";
  tryActive = 0; resetTracking(); subT = 0;
}
function followSuccess(){
  const tier = tierByTime(tryActive);
  celebrate(tier);
  renderChips(step + 1);
  sub = 'followOk'; subT = 0; clearPositionHint();
}
function followAdvance(){
  step++;
  if(step < idxs.length){ sub = 'follow'; showFollowStep(); }
  else startPlay();
}
function pracRate(){
  if(settings.speed !== 'auto') return Number(settings.speed) || 1;
  return [.6,.75,.75,1][plan.sents[sIdx]] || 1;
}
function startPlay(){
  stopClock();
  sub = 'prePlay'; subT = 0; $('autoBar').hidden = true;
  setState('SENTENCE_PRACTICE');
  dockMode('play'); layout(false); setCombo(0); clearJudge();
  $('scoreBox').hidden = true;
  const lo = idxs[0], hi = idxs.at(-1), rate = pracRate();
  st = newStats(); results = []; resetTracking();
  R = makeRun('prac',lo,hi,rate);
  music.currentTime = R.tStart; music.playbackRate = rate;
  $('timeLbl').textContent = rate === 1 ? '原速' : rate + ' 倍速';
  initLane(); measureLane(); updatePicture(R.tStart); drawLane(R.tStart); renderLyric(R.tStart);
  judge('准备', -1);
  setBtns({});
}
function finishPrac(){
  stopClock();
  const total = R.scored.length, hits = st.hits, pct = hits / (total||1);
  const msg = !total?'跟练完成':pct===1?'计分动作全部命中':hits?'已跟上 '+hits+' 拍':'再看一次动作示范';
  const tier = pct === 1 ? 0 : pct >= .75 ? 1 : pct >= .5 ? 2 : hits > 0 ? 3 : -1;
  sub = 'sentDone'; subT = 0;
  dockMode('tut'); layout(false); showNext(null);
  judge(msg, tier);
  if(tier >= 0){ sfx.hit(tier); const [x,y] = centerOf($('judgeBox')); burst(x, y, TCOL[tier], 26); } else sfx.soft();
  tutMsg(msg, total?hits+' / '+total+' 个计分动作':'本句仅跟练');
  const last = sIdx + 1 >= plan.sents.length;
  setBtns({replay:'再练一次', primary: last ? '完成' : '下一句'});
  $('autoBar').hidden = false; $('autoBar').firstElementChild.style.width = '0';
  setProg((sIdx+1) / plan.sents.length * 100);
  R = null;
}
function nextSentence(){
  if(sIdx + 1 < plan.sents.length) startSentence(sIdx + 1); else tutorialComplete();
}
function updateSentence(now, dt){
  if(sub === 'intro'){ if(subT > 1.9){ hideBanner(); startSentence(0); } return; }
  if(sub === 'watch'){
    const k = Math.max(0, Math.floor(subT / 1.6));
    if(k < idxs.length){
      if(k !== step || displayed !== chart[idxs[k]].key){ step = k; showSign(chart[idxs[k]].key); renderChips(k); }
    } else {
      sub = 'watchDone'; renderChips(idxs.length);
      showSign(chart[idxs[0]].key);
      setBtns({replay:'再看一遍', primary: mode === 'cam' ? '跟着做' : '跟音乐做手语'});
      $('btnPrimary').focus({preventScroll:true});
    }
    return;
  }
  if(sub === 'follow'){
    if(subT > 25) $('btnSkip').classList.add('glow');
    return;
  }
  if(sub === 'followOk'){ if(subT > 1.1) followAdvance(); return; }
  if(sub === 'prePlay'){ if(subT > 1.4) beginRun(); return; }
  if(sub === 'play'){ runTick(now); return; }
  if(sub === 'sentDone'){
    $('autoBar').firstElementChild.style.width = Math.min(100, subT / 5 * 100) + '%';
    if(subT > 5) nextSentence();
  }
}
function tutorialComplete(){
  stopClock(); R = null;
  setState('TUTORIAL_COMPLETE'); sub = ''; subT = 0; setBtns({});
  banner(scopeTitle(), '跟练完成', '', 2300);
  sfx.fanfare(); burst(innerWidth/2, innerHeight/2, '#1465ff', 40);
}
function goReady(){
  hideBanner(); setState('READY'); screen('sReady');
  $('btnReadyTap').hidden=mode!=='watch';
  $('btnStartShow').textContent=mode==='watch'?'开始自由跟练':'开始挑战';
  $('btnStartShow').focus();
}

/* ---------------- STAGE 03 · SHOWTIME & rhythm engine ---------------- */
function openTime(i){ return Math.max(chart[i].at - early, i ? (chart[i-1].at + chart[i].at)/2 : 0); }
function closeTime(i){
  return Math.min(chart[i].at + late, i+1 < chart.length ? openTime(i+1) : clipSeconds);
}
function makeRun(kind,lo,hi,rate){
  const pool=models.pool;
  const scored=mode==='watch'?[]:judgeable(chart,lo,hi,pool,mode==='tap');
  // Keep global beat indexes and audio timestamps. The count-in previews the
  // first sign, and every line starts before its first scoring window opens.
  const tStart=Math.max(0,Math.min(chart[lo].showAt,openTime(lo)));
  const nextLine=lineStarts[chart[hi].line+1];
  const tEnd=nextLine===undefined ? clipSeconds : nextLine-.06;
  return {kind,lo,hi,rate,pool,scored,events:[],tStart,tEnd,over:false,listening:false};
}
function initLane(){
  $('notes').replaceChildren();
  noteEls = chart.map((note,i) => {
    const el = document.createElement('span');
    const label = words[note.key][0];
    el.className = 'note' + (label.length > 3 ? ' l4' : label.length > 2 ? ' l3' : '');
    el.classList.toggle('unscored',!!R && !R.scored.includes(i));
    el.textContent = label; el.hidden = true;
    $('notes').append(el);
    return el;
  });
}
let laneW = 800, laneRow = 22;
// Notes sung closer than 0.7 s apart alternate above / below the centre line so they never overlap.
const rowOf = chart.map((n,i) => {
  const near = (j) => j >= 0 && j < chart.length && Math.abs(chart[j].at - n.at) < .7;
  if(!near(i-1) && !near(i+1)) return 0;
  let k = 0; while(near(i-1-k)) k++;     // position inside its cluster
  return k % 2 ? 1 : -1;
});
function measureLane(){
  const lane = $('lane'); if(!lane || !lane.offsetParent) return;
  laneW = lane.clientWidth || 800;
  laneRow = Math.round(lane.clientHeight * .216);
  const nd = Math.max(48, Math.min(84, laneW * .176, lane.clientHeight * .51));
  pxPerSec = Math.max(laneW * .19, nd * 1.66);
  lane.style.setProperty('--nd', nd + 'px'); lane.style.setProperty('--hitx', (hitX*100) + '%');
}
function drawLane(t){
  chart.forEach((note,i) => {
    const el = noteEls[i];
    if(!R || i < R.lo || i > R.hi)return;
    const px = laneW * hitX + (note.at - t) * pxPerSec;
    const offscreen=px < -60 || px > laneW+60;
    if(el.hidden!==offscreen)el.hidden=offscreen;
    if(offscreen)return;
    el.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + (rowOf[i] * laneRow) + 'px,0)';
    if(titleBeats[note.key]){
      const label=t<note.at?'♪':words[note.key][0];
      if(el.textContent!==label)el.textContent=label;
    }
    const r = results[i];
    el.classList.toggle('done', !!(r && r.tier >= 0));
    el.classList.toggle('miss', !!(r && r.tier < 0));
  });
  // The visual pulse only marks an onset. The longer grace interval is for scoring.
  const live=chart.some((n,i)=>i>=R.lo&&i<=R.hi&&Math.abs(n.at-t)<.10*R.rate);
  $('hitzone').classList.toggle('live',live);
  animateDeck(t,live);
  if(R && R.kind === 'show'){
    const elapsed=Math.min(t,R.tEnd)-R.tStart;
    const stamp=R.rate+'×　'+clock(elapsed)+' / '+clock(Math.round(R.tEnd-R.tStart));
    if($('timeLbl').textContent!==stamp)$('timeLbl').textContent=stamp;
  }
}
const clock = t => '0:' + String(Math.max(0, Math.floor(t))).padStart(2, '0');
let lyricState = '';
function renderLyric(t){
  const fixed=R && chart[R.lo].line===chart[R.hi].line;
  const index=fixed?chart[R.lo].line:lineStarts.filter(at=>at<=t).length-1;
  const pos=index<0?0:syllables[index].filter(at=>at<=t).length;
  const state=index+'/'+pos;
  if(state===lyricState)return;
  lyricState=state;
  const line=$('lyricLine');
  if(index<0){line.textContent='准备 · 看图就可以开始';return}
  const full=lineText(index);
  const active=document.createElement('span');
  active.className='sung';
  active.textContent=full.slice(Math.max(0,pos-1),pos);
  // Reserve unplayed title characters so the current syllable never slides.
  const visible=index===3?Math.max(pos,full.length-titleBeats.red.length-titleBeats.heels.length):full.length;
  const rest=document.createElement('span');
  rest.style.visibility='hidden';
  rest.textContent=full.slice(visible);
  line.replaceChildren(full.slice(0,Math.max(0,pos-1)),active,full.slice(pos,visible),rest);
}
function updatePicture(t){
  let cur = R.lo;
  while(cur < R.hi && t >= chart[cur+1].showAt) cur++;
  if(R.current!==cur){
    R.current=cur;
    $('sqBeatNo').textContent=(cur-R.lo+1)+' / '+(R.hi-R.lo+1)+' 拍';
    if(R.kind==='prac')renderChips(cur-R.lo);
  }
  const nx = cur < R.hi ? chart[cur+1] : null;
  if(R.motion?.index!==cur){
    R.motion={index:cur,start:cur===R.lo?R.tStart:chart[cur].showAt,end:nx?.showAt??R.tEnd,rate:R.rate};
  }
  showSign(chart[cur].key,R.motion,nx?.key);
  tickDemo(t);
  showNext(nx && (nx.key!=='red'||nx.at-t<.85) && nx.key, nx && nx.at - t < 1.6 ? '准备' : '下一个');
  if(R.kind === 'show') setProg((t-R.tStart)/(R.tEnd-R.tStart)*100);
}
let playAttempt = 0;
function startClock(){
  const attempt = ++playAttempt;
  if(R?.tail) music.muted=true;
  const p = music.play();
  if(p) p.catch(() => { if(attempt === playAttempt) audioFail(); });
}
function stopClock(){ ++playAttempt; music.pause(); if(R?.tail) music.muted=false; }
function audioFail(){
  if(S === 'PAUSED') return;
  pauseGame('音频无法播放。请先点一下页面，或在系统浏览器中打开本页后再试。');
}
function beginRun(){
  resetTracking();
  sub = R.kind === 'show' ? 'run' : 'play'; subT = 0;
  holdDemo(false);
  lyricState = '';
  music.currentTime = R.tStart; music.playbackRate = R.rate;
  startClock();
  clearJudge();
}
function startShow(){
  stopAll();
  st = newStats(); results = []; lyricState = '';
  setState('PLAYING'); screen('sGame'); prepGameUI('show');
  const line=selectedLine(), notes=line===null ? null : lineNotes(line);
  R = makeRun('show',notes?.[0]??0,notes?.at(-1)??chart.length-1,Number($('tempo').value));
  $('scoreBox').hidden=R.scored.length===0;
  music.pause(); music.currentTime = R.tStart; music.playbackRate = R.rate;
  initLane(); layout(false); measureLane();
  showScore(); updatePicture(R.tStart); holdDemo(true); drawLane(R.tStart); renderLyric(R.tStart);
  sub = 'count'; subT = 0; countShown = -1;
  $('count').classList.add('on');
  $('timeLbl').textContent = R.rate+'×';
}
let countShown = -1;
function updatePlaying(now){
  if(sub === 'count'){
    const n = Math.floor(subT);
    if(n !== countShown){
      countShown = n;
      const b = $('countNum');
      b.textContent = n < 3 ? String(3 - n) : 'GO!'; b.classList.toggle('go', n >= 3);
      b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      if(n < 3) sfx.tick(); else sfx.go();
      say(b.textContent);
      if(n >= 3){ beginRun(); sub = 'run'; subT = 0; return; }
    }
    return;
  }
  if(sub === 'run'){
    if(subT > .9) $('count').classList.remove('on');
    runTick(now);
  }
}
function processHit(hit,frameTime,t){
  const beat=trackBeat(tracker,hit,frameTime,t,R,chart,results,openTime,closeTime);
  if(!beat) return;
  // Each previous sign keeps its own deadline, even after another hit.
  award(beat.index,beat.center,'cam');
}
function endRun(){
  if(!R||R.over) return;
  R.over=true;
  for(const i of R.scored) if(!results[i]) mark(i,-1,mode);
  R.kind==='show'?finishShow():finishPrac();
}
function runTick(now){
  if(!R || R.over) return;
  const raw = music.currentTime;
  const t=songTime(raw,R.rate,settings.leadMs);
  // A capture already in flight can still land on this beat.
  const checked=cam.flight?.context==='beat'?Math.min(t,songTime(cam.flight.mediaTime,R.rate,settings.leadMs)):t;
  for(const i of R.scored){
    const expires=mode==='cam'?deadline(chart[i].at,closeTime(i),R.rate,chart[i]):chart[i].at+tapWindow*R.rate;
    if(!results[i] && checked>expires) mark(i,-1,mode);
  }
  updatePicture(t);
  drawLane(t); renderLyric(t);
  if(music.ended || raw>=R.tEnd-.015){
    // The last gesture can finish after the next lyric begins. Silence that
    // lyric while the capture timestamps continue through the DTW allowance.
    if(mode==='cam' && !music.ended && R.tEnd<clipSeconds && !R.draining &&
        R.scored.some(i=>!results[i] && t<deadline(chart[i].at,closeTime(i),R.rate,chart[i]))){
      R.tail=true; music.muted=true;
      return;
    }
    stopClock();
    if(cam.flight?.context==='beat' && now-cam.flight.t<350){
      R.draining=true;
      return;
    }
    endRun();
  }
}
// Timing tiers measured against the chart's sung onset (media time). The camera matcher is the gate:
// no match, no hit.
function award(i, onset, via){
  const delta = Math.abs(chart[i].at - onset);
  const tier = delta <= .40 ? 0 : delta <= .78 ? 1 : delta <= 1.25 ? 2 : 3;
  mark(i, tier, via);
}

// Relative timing is measured in wall-clock seconds even when the song is slowed.
// A single physical press can score exactly one note. Nearby already-scored beats
// keep their own centre so a double press cannot cash in the next beat early.
const tapWindow=.31;
function nearestBeat(t,run) {
  let best=null;
  for (const i of run.scored){
    const offset=(t-chart[i].at)/run.rate;
    if(Math.abs(offset)>tapWindow)continue;
    if(!best || Math.abs(offset)<Math.abs(best.offset))best={i,offset};
  }
  return best;
}
function tap(){
  if(S!=='PLAYING'||sub!=='run'||mode!=='tap'||!R||R.over||music.paused||document.hidden)return;
  const t=songTime(music.currentTime,R.rate,settings.leadMs);
  const beat=nearestBeat(t,R);
  restartAnim($('tapPad'),'pressed');
  if(!beat){
    judge('听准节拍',-1); sfx.click(); return;
  }
  if(results[beat.i])return;
  const error=Math.abs(beat.offset);
  const tier=error<=.075?0:error<=.145?1:error<=.23?2:3;
  R.events.push({index:beat.i,word:chart[beat.i].key,t,offset:Math.round(beat.offset*1000)});
  mark(beat.i,tier,'tap');
}
function animateDeck(t,live){
  const deck=$('sqTurntable');
  if(deck.hidden)return;
  deck.classList.toggle('live',live);
  if(settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let until=Infinity;
  for(let i=R.lo;i<=R.hi;i++){
    if(chart[i].at>=t){until=(chart[i].at-t)/R.rate;break;}
  }
  const d=Math.min(1,until/.96);
  deck.style.setProperty('--spin',(t*81).toFixed(1)+'deg');
  deck.style.setProperty('--cue-scale',1+d*.31);
  deck.style.setProperty('--cue-alpha',1-d);
}

const isMilestone = n => [3,5,10,15].includes(n) || (n > 15 && n % 5 === 0);
function showScore(){ $('score').textContent = st.score; }
function mark(i, tier, via){
  if(results[i] || i < 0) return;
  results[i] = {tier, via};
  const zone = $('hitzone');
  if(tier >= 0){
    st.streak++; st.best = Math.max(st.best, st.streak); st.counts[tier]++; st.hits++;
    let gain = TIERS[tier].pts;
    const [x,y] = centerOf(zone);
    if(isMilestone(st.streak)){
      gain += 50;
      $('comboNote').textContent = st.streak + ' COMBO!'; restartAnim($('comboNote'), 'show');
      sfx.combo();
      const [cx,cy] = centerOf($('comboBox'));
      burst(cx, cy, '#1465ff', 34);
    }
    st.score += gain;
    judge(['正中节拍','节奏很准','跟上了',via==='tap'?'擦边命中':'动作正确'][tier], tier, {gain:'「'+words[chart[i].key][0]+'」 +'+gain});
    sfx.hit(tier); burst(x, y, TCOL[tier], tier === 0 ? 24 : 14);
    zone.classList.remove('hit0','hit1','hit2','hit3'); void zone.offsetWidth; zone.classList.add('hit' + tier);
    setCombo(st.streak);
  } else {
    st.streak = 0; st.miss++;
    judge('错过「'+words[chart[i].key][0]+'」', -1); sfx.soft(); setCombo(0);
  }
  showScore();
}
function renderRecap(watching){
  const cards=$('recapCards'),hint=$('recapHint');
  $('recapScope').textContent='红色高跟鞋　/　'+scopeTitle()+'　·　'+(R.hi-R.lo+1)+' 拍　·　'+R.rate+'×';
  $('sResults').scrollTop=0;
  $('sResults').classList.toggle('practiceOnly',watching);
  $('review').hidden=watching;
  cards.replaceChildren();
  const items=watching||!lastMissed.length?fullPlan().words:lastMissed;
  $('sqRecapHeading').textContent=watching||!lastMissed.length?'回顾动作':mode==='tap'?'回顾漏拍':'再练这些词';
  hint.textContent='';
  $('recap').hidden=!items.length;
  for(const key of items){
    const [label,text,src]=words[key],card=document.createElement('button');
    const img=document.createElement('img');
    img.dataset.pose=key;img.src=poster(key);img.alt='';
    const tile=document.createElement('span');tile.className='recap-portrait';tile.append(img);
    card.type='button';card.append(tile,label);card.setAttribute('aria-pressed','false');
    card.onclick=()=>{
     for(const b of cards.children)b.setAttribute('aria-pressed',String(b===card));
     stopRecap();recapMotion(img,key,settings.reduce);
     hint.textContent='「'+label+'」'+text;
     if(!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
       hint.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:165});
    };
    cards.append(card);
  }
  cards.firstElementChild?.click();
  cards.scrollLeft=0;
}
function finishShow(){
  stopClock(); clearPositionHint(); $('count').classList.remove('on');
  const total = R.scored.length, all=R.hi-R.lo+1, unscored=all-total;
  const watching = mode==='watch'||total===0;
  for(const box of $('sResults').querySelectorAll('.resMain,.statGrid,.resLine')) box.hidden=watching;
  const pct = st.hits / (total||1), perfect = st.counts[0] / (total||1);
  const rank = unscored?'–':pct===1 && perfect>=.5?'S':pct>=.85?'A':pct>=.65?'B':pct>=.4?'C':'D';
  const stars = unscored ? 0 : pct>=.9 ? 3 : pct>=.65 ? 2 : pct>=.4 ? 1 : 0;
  const full = st.hits === all;
  lastMissed = [...new Set(R.scored.filter(i=>results[i]?.tier<0).map(i=>chart[i].key))];

  $('resTitle').textContent=full?'挑战成功':watching?'跟练完成':st.hits===total?'计分动作全部命中':'本次挑战';
  $('btnNextLevel').hidden=selectedLine()===null;
  $('btnNextLevel').textContent=selectedLine()===3?'完整挑战':'下一关';
  $('btnPracAgain').textContent=lastMissed.length&&mode==='cam'?'重练漏拍动作':'分步教学';
  $('cN').nextElementSibling.textContent=mode==='tap'?'擦边命中':'动作正确';
  setState('RESULTS'); screen('sResults');
  renderRecap(watching);
  $('resFull').hidden = !full;
  $('resRank').textContent = rank;
  $('resRank').hidden=$('resStars').hidden=unscored>0;
  $('resStars').innerHTML = [0,1,2].map(i => '<span class="' + (i < stars ? 'on' : '') + '">★</span>').join('');
  $('resStars').setAttribute('aria-label', stars + ' 星');
  $('cP').textContent = st.counts[0]; $('cA').textContent = st.counts[1]; $('cG').textContent = st.counts[2]; $('cN').textContent = st.counts[3];
  $('resMetric').textContent = mode==='tap'?'节拍命中':'动作命中';
  $('resBest').textContent = st.best; $('resDone').textContent = total?st.hits + ' / ' + total:'未计分';
  resTarget = st.score; resT = 0; $('resScore').textContent = '0';
  $('resNote').textContent = watching ? (mode==='watch'?'本次跟练未开启摄像头，不计分。':'这一句只跟练，不计分。可以回看下面的动作示范。')
    : mode==='tap'?'空格节拍单独计分，本次未识别手语。':'共 '+all+' 拍，计分 '+total+' 拍。'+(unscored?unscored+' 拍只跟练，不影响命中率。':'评级反映动作匹配和节奏。');
  const list = $('reviewList'); list.replaceChildren();
  $('reviewSum').textContent = watching ? '回顾本关手语' : '识别 '+R.events.length+' 次 · 命中 '+st.hits+' 拍 · 待练 '+lastMissed.length+' 个词';
  if(mode==='tap'){
    $('reviewSum').textContent='节拍明细 · 命中 '+st.hits+' / '+total;
    const offsets=new Map(R.events.map(e=>[e.index,e.offset]));
    for(const i of R.scored){
      const row=document.createElement('p'),d=offsets.get(i);
      row.textContent='第 '+(i-R.lo+1)+' 拍　'+words[chart[i].key][0]+'　'+(d===undefined?'错过':!d?'正中节拍':(d<0?'提前 ':'晚了 ')+Math.abs(d)+' 毫秒');
      list.append(row);
    }
  }else if(!watching){
    if(!R.events.length) list.textContent='未识别到动作';
    for(const ev of R.events){
      const row=document.createElement('p');
      const targets=R.scored.filter(i=>chart[i].key===ev.word);
      const reason=!targets.length?'本段没有这个动作':
        targets.some(i=>results[i]?.tier>=0&&Math.abs(chart[i].at-ev.t)<2.4*R.rate)?'该拍已经得分':'与目标拍错开';
      row.textContent=(ev.t-R.tStart).toFixed(2)+' 秒　'+VOCAB[ev.word].name+' · '+(ev.index==null?reason:'第 '+(ev.index-R.lo+1)+' 拍');
      list.append(row);
    }
  }
  lastMissed.forEach(key => {
    const d = document.createElement('div'); d.className = 'revItem';
    const img = document.createElement('img'); img.dataset.pose=key;img.src=poster(key); img.alt = words[key][0] + '的动作示范';
    const box = document.createElement('div'); const b = document.createElement('b'); b.textContent = words[key][0];
    const p = document.createElement('p'); p.textContent = words[key][1];
    box.append(b, p); d.append(img, box); list.append(d);
  });
  $('review').open = false;
  if(watching) lobby.record({scope:$('scope').value,mode:'watch',rate:R.rate,hits:0,total:0,all});
  if(!watching) lobby.record({scope:$('scope').value,mode,rate:R.rate,score:st.score,hits:st.hits,total,all,best:st.best,rank});
  R = null; stopCamera(); models.unlock();sfx.fanfare();
  say($('resTitle').textContent+'。'+$('resNote').textContent);
  if(!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    [...$('recapCards').children].forEach((card,i)=>card.animate(
      [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:230,delay:Math.min(i,4)*46,fill:'backwards',easing:'ease-out'}));
  }
  $('sResults').focus({preventScroll:true});
}
let lastMissed = [], resTarget = 0, resT = 0;
function updateResultsAnim(dt){
  resT += dt;
  const k = settings.reduce?1:Math.max(0, Math.min(1, (resT-.12)/.82));
  $('resScore').textContent = Math.round(resTarget * (1 - Math.pow(1 - k, 3)));
}

/* ---------------- pause / menus ---------------- */
function pauseGame(notice, noResume){
  if(!['WORD_TUTORIAL','SENTENCE_PRACTICE','PLAYING'].includes(S)) return;
  prevS = S; setState('PAUSED');
  music.pause(); ++playAttempt; resetTracking();
  $('pNotice').hidden = !notice; $('pNotice').textContent = notice || '';
  $('pResume').hidden = !!noResume;
  $('ovPause').querySelector('.sq-modalClose').hidden=!!noResume;
  $('ovPause').hidden = false; (noResume ? $('pRestart') : $('pResume')).focus();
}
function resumeGame(){
  if(S !== 'PAUSED'||$('pResume').hidden) return;
  closeModals(); $('ovPause').hidden = true;
  setState(prevS);
  if(mode==='tap')$('tapPad').focus({preventScroll:true});else $('sGame').focus({preventScroll:true});
  if(R && !R.over && (sub === 'run' || sub === 'play')) startClock();
}
function restartCurrent(){
  $('ovPause').hidden = true; closeModals();
  const was = prevS; stopAll();
  if(mode==='cam' && !cam.ready){goSetup(was==='PLAYING'?'show':'tutorial');return;}
  if(was === 'PLAYING') startShow();
  else if(was === 'SENTENCE_PRACTICE') startSentenceStage();
  else startWordStage();
}
let previousFocus;
function openSettings(){
  previousFocus=document.activeElement;
  $('ovSettings').hidden = false; modalOpen = 'settings';
  $('camState').textContent = cam.ready ? '已开启（本机处理）' : mode === 'watch' ? '未使用 · 自主跟练' : '未开启';
  $('btnCamToggle').hidden = true;
  $('btnCamToggle').textContent = '检查 / 开启摄像头';
  $('setMusic').focus();
}
function openAbout(){ $('ovAbout').hidden = false; modalOpen = modalOpen === 'settings' ? 'about>settings' : 'about'; $('aboutClose').focus(); }
function closeAbout(){ $('ovAbout').hidden = true; modalOpen = modalOpen === 'about>settings' ? 'settings' : ''; if(modalOpen)$('btnAbout').focus();else $('qmain').focus({preventScroll:true}); }
function closeSettings(){ $('ovSettings').hidden = true; modalOpen = ''; if(S === 'PAUSED') $('pResume').hidden ? $('pRestart').focus() : $('pResume').focus(); else previousFocus?.focus({preventScroll:true}); }
function closeModals(){ $('ovSettings').hidden = true; $('ovAbout').hidden = true; modalOpen = ''; }

/* ---------------- events ---------------- */
function onPrimary(){
  if(S === 'WORD_TUTORIAL' && sub === 'watch'){
    if(mode === 'cam') startTry(); else { sub = 'success'; subT = 1.0; wordState[plan.words[wi]] = 'done'; renderDots(); setBtns({}); }
  } else if(S === 'SENTENCE_PRACTICE' && sub === 'watchDone'){
    mode === 'cam' ? startFollow() : startPlay();
  } else if(S === 'SENTENCE_PRACTICE' && sub === 'sentDone'){
    nextSentence();
  }
}
$('btnPrimary').onclick = onPrimary;
$('btnReplay').onclick = () => {
  if(S === 'WORD_TUTORIAL') startWord(wi);
  else if(S === 'SENTENCE_PRACTICE'){ sub === 'sentDone' ? startPlay() : startSentence(sIdx); }
};
$('btnSkip').onclick = () => {
  if(S === 'WORD_TUTORIAL' && sub === 'try'){ wordState[plan.words[wi]] = 'skip'; renderDots(); clearPositionHint(); nextWord(); }
  else if(S === 'SENTENCE_PRACTICE' && sub === 'follow'){ clearPositionHint(); followAdvance(); }
};
$('detailBtn').onclick = () => toggleDetail();
$('scope').onchange=refreshIntro;
$('btnStart').onclick = () => beginFlow('show', fullPlan());
$('btnPractice').onclick = () => beginFlow('tutorial', fullPlan());
$('gear').onclick = openSettings;
$('aboutLink').onclick = openAbout;
$('btnAllow').onclick = openCamera;
$('sGame').tabIndex=-1;
$('btnTap').onclick = $('btnReadyTap').onclick = () => { stopCamera(); mode='tap'; beginFlow('show',fullPlan()); };
$('tapPad').addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)tap()});
$('tapPad').onclick=e=>{if(e.detail===0)tap()};
$('btnReadyBack').onclick = goHome;
$('btnSetupGo').onclick = () => {
  if(!cam.ready||cam.recovering)return;
  const stream=cam.stream;
  launch(afterSetup);
  if(video.paused)video.play().catch(()=>{if(cam.stream===stream)cameraLost('游戏画面启动失败。')});
};
$('btnNoCam').onclick = () => { stopCamera(); mode = 'watch'; launch(afterSetup); };
$('btnSetupBack').onclick = goHome;
$('btnStartShow').onclick = () => { ac(); beginFlow('show'); };
$('btnReadyPractice').onclick = () => beginFlow('tutorial', fullPlan());
$('btnAgain').onclick = () => { ac(); beginFlow('show'); };
$('btnPracAgain').onclick = () => {
  const missed=mode==='cam'&&lastMissed.length;
  mode='cam';
  beginFlow('tutorial', missed ? {words:lastMissed.slice(), sents:[]} : fullPlan());
};
$('btnHome').onclick = goHome;
$('btnPause').onclick = () => pauseGame();
$('pResume').onclick = resumeGame;
$('pRestart').onclick = restartCurrent;
$('pTutorial').onclick = () => { $('ovPause').hidden = true; stopAll(); if(mode==='tap')mode='watch'; beginFlow('tutorial', fullPlan()); };
$('pSettings').onclick = openSettings;
$('pExit').onclick = goHome;
$('setClose').onclick = closeSettings;
$('btnAbout').onclick = openAbout;
$('aboutClose').onclick = closeAbout;
$('btnCamToggle').onclick = () => { closeModals(); beginFlow('show', fullPlan()); };
$('setSync').oninput = e=>{settings.leadMs=Number(e.target.value);applySettings()};
$('resetSync').onclick = ()=>{settings.leadMs=80;applySettings()};
$('setMusic').oninput = e => { settings.musicVol = Number(e.target.value); applySettings(); };
$('setSfx').oninput = e => { settings.sfxVol = Number(e.target.value); applySettings(); };
$('setSfx').onchange = () => sfx.hit(2);
$('setSpeed').onchange = e => { settings.speed = e.target.value; applySettings(); };
$('setReduce').onchange = e => { settings.reduce = e.target.checked; applySettings(); };
music.onerror = () => { if(['PLAYING','SENTENCE_PRACTICE'].includes(S)) pauseGame('歌曲音频加载失败，请刷新页面重试。', true); };
document.addEventListener('keydown', e => {
  if(e.key==='Tab'){
    const layer=['ovAbout','ovSettings','ovPause'].map($).find(el=>!el.hidden);
    if(layer){
      const stops=[...layer.querySelectorAll('button:not(:disabled),input,select,a[href],summary,[tabindex="0"]')].filter(el=>el.getClientRects().length);
      const last=stops.at(-1),first=stops[0];
      if(!layer.contains(document.activeElement)||e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===last){
        e.preventDefault();(e.shiftKey?last:first)?.focus();
      }
    }
    return;
  }
  if(e.code==='Space'&&S==='PLAYING'&&mode==='tap'&&e.target!==$('btnPause')&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
    e.preventDefault(); if(!e.repeat)tap(); return;
  }
  if(e.code === 'Escape'){
    if(modalOpen === 'about' || modalOpen === 'about>settings') closeAbout();
    else if(modalOpen === 'settings') closeSettings();
    else if(S === 'PAUSED') resumeGame();
    else if(['CAMERA_SETUP','READY','RESULTS'].includes(S))goHome();
    else pauseGame();
    return;
  }
  if(e.code === 'Space' && !e.repeat){
    if(!e.target.closest?.('button,input,select,a,summary') && !$('btnPrimary').hidden && $('sGame').offsetParent){ e.preventDefault(); onPrimary(); }
  }
});
document.addEventListener('visibilitychange', () => {
  if(document.hidden){
    resetTracking();
    pauseGame();
  } else { models.check(); ensureLoop(); }
});
addEventListener('pagehide', () => { stopAll(); stopCamera(); });
addEventListener('pageshow', e => { if(e.persisted) goHome(); });

/* ---------------- boot ---------------- */

for(const [, , src] of Object.values(words)){ const im = new Image(); im.src = src; }
fxResize(); applySettings(); initLane(); refreshIntro(); screen('sIntro');
const lobby = createLobby({words,chart,lineText,models,music,settings});
models.check();
setInterval(()=>{if(!document.hidden)models.check()},300000);
addEventListener('focus',()=>models.check());

