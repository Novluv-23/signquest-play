import {createLobby} from './lobby.mjs?v=06';
import {words, syllables, songTime, titleBeats, phrases, chart, lineStarts, clipSeconds} from "./game-chart.mjs?v=06";
import {VOCAB, Tracker} from "./dtw.mjs?v=06";
import {trackBeat, deadline, judgeable} from "./game-dtw.mjs?v=06";
import {GameCamera} from "./game-camera.mjs?v=06";
import {createSync} from "./model-sync.mjs?v=06";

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

/* ---------------- settings & storage ---------------- */
const SKEY = 'signquest.v1';
const store = {
  get(){ try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; } },
  set(o){ try { localStorage.setItem(SKEY, JSON.stringify({...store.get(), ...o})); } catch {} }
};
const settings = Object.assign({musicVol:.8, sfxVol:.7, leadMs:80, speed:'auto',
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches}, store.get().settings || {});
function applySettings(){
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

function setState(s){ S = s; $('app').dataset.state = s; ensureLoop(); }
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
  if(!raf && (S !== 'INTRO' || particles.length)) raf = requestAnimationFrame(frame);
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
const TCOL = ['#ff8c55','#ffbf78','#8adac2','#b5c8dc'];

/* ---------------- feedback widgets ---------------- */
function restartAnim(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function judge(text, tier, opts={}){
  const j = $('judge');
  j.textContent = text;
  j.className = tier >= 0 ? 't'+tier : 'soft';
  if(text.length > 11) j.classList.add('wide');
  restartAnim(j, 'show');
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
let displayed = '';
function showSign(key){
  $('observe').hidden=mode==='watch'||models.ready(key);
  if(displayed === key)return;
  if(!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('sign').animate([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});
  displayed = key;
  const [word, hint, src] = words[key];
  $('word').textContent = word;
  $('hint').textContent = (VOCAB[key].hands===1?'左右手均可 · ':'')+(shortHint[key] || '');
  $('detail').textContent = hint; $('detail').hidden = true;
  $('detailBtn').setAttribute('aria-expanded','false'); $('detailBtn').textContent = '更多提示';
  $('caption').textContent = key === 'wrist' ? '手腕位置 · 情境示意' :
    ['guess','unknown','scent'].includes(key) ? '词典动作图 · 歌词意译选词' : '国家通用手语 · 动作图解';
  $('sign').src = src; $('sign').alt = word + '的动作图解';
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
  if($('nextWord').textContent!==words[key][0]) $('nextImg').src = words[key][2]; $('nextImg').alt = words[key][0] + '的动作图解';
  $('nextWord').textContent = words[key][0];
  const l = $('nextLabel'); l.textContent = label || '下一个'; l.classList.toggle('go', label === '准备');
}

/* ---------------- local tracking and independent sign recognition ---------------- */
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
  cam.stop();
  for(const v of [video,videoS]) v.srcObject=null;
  $('camPreview').hidden=true;
  $('camPreview').classList.remove('ok');
  resetTracking();
}
async function connect(status){
  try {
    const stream=await cam.open(status);
    if(!stream) return;
    const players=[video,videoS];
    for(const v of players) v.srcObject=stream;
    await Promise.allSettled(players.map(v=>v.play()));
    if(cam.stream!==stream) return;
    return true;
  }catch(e){status(e.message);return false;}
}
async function openCamera(){
  $('btnAllow').disabled=true;
  const connected=await connect(msg=>{$('setupMsg').textContent=msg;});
  $('btnAllow').disabled=false;
  if(!connected) return;
  mode='cam';
  $('camPreview').hidden=false;
  $('camPreview').classList.add('ok');
  $('setupMsg').textContent='请将双肩和手放入画面。';
  $('btnAllow').hidden=true;
  $('btnSetupGo').hidden=false;
  $('btnSetupGo').focus();
}
function cameraLost(message){
  stopCamera();
  if(S==='CAMERA_SETUP'){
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
    $('setupMsg').textContent=tracking+(data.anchor&&h.length?' ✓ 可以继续':'');
    return;
  }
  tracker.push(frame);
  const hit=tracker.detect(t,R?.pool||models.pool,undefined,context==="beat");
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
  else if(!hands.length){ if(clockT - seenAt > 1.2) msg = '请把手移入画面 ✋'; }
  else if(hands.some(h => h.some(p => p.x < .02 || p.x > .98 || p.y > .985 || p.y < .01))) msg = '手靠近画面边缘，往后退一点';
  const el = $('camHint'); el.textContent = msg; el.classList.toggle('on', !!msg);
}
function clearPositionHint(){ $('camHint').classList.remove('on'); }

/* ---------------- shared UI helpers ---------------- */
let tryActive = 0, sIdx = 0, idxs = [], pracOutcome = null;
// Tutorial grading uses a real measurement: seconds with hands in view before the matcher passed.
const tierByTime = sec => sec <= 3 ? 0 : sec <= 7 ? 1 : sec <= 14 ? 2 : 3;
const setProg = pct => { $('prog').style.width = Math.max(0,Math.min(100,pct)) + '%'; $('progWrap').setAttribute('aria-valuenow', Math.round(pct)); };
function prepGameUI(kind){
  $('stageTag').textContent = kind==='word' ? '逐词练习' : kind==='sent' ? '分句跟练' : scopeTitle();
  $('scoreBox').hidden = kind !== 'show' || mode==='watch';
  $('scoreLbl').textContent = '动作得分';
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
  $('arena').classList.toggle('solo', solo || mode==='watch');
  $('cam').hidden = mode === 'watch';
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
  R = null; resetTracking(); particles.length = 0;
}
function beginFlow(target, p){
  models.check();
  models.lock();
  if(p) plan = p;
  ac(); unlockAudio();
  if(cam.ready || mode === 'watch'){ launch(target); } else goSetup(target);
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
async function goSetup(target){
  $('btnNoCam').textContent = target==='show'?'不开摄像头跟练':'只看教学';
  stopAll(); afterSetup = target;
  refreshIntro();
  setState('CAMERA_SETUP'); screen('sSetup');
  $('btnAllow').hidden=false; $('btnAllow').disabled=true;
  $('btnSetupGo').hidden=true;
  $('setupMsg').textContent='正在加载本地手部和肩部模型…';
  try {
    if(!await cam.warm() || S!=='CAMERA_SETUP') return;
    $('setupMsg').textContent='准备就绪，可以开启摄像头了';
  } catch(e) {
    stopCamera();
    $('setupMsg').textContent=e.message;
  }
  $('btnAllow').disabled=false;
  $('btnAllow').focus();
}
function goHome(){
  stopAll(); stopCamera(); closeModals();
  $('ovPause').hidden = true;
  mode = 'cam'; wi = sIdx = 0;
  models.unlock();setState('INTRO'); screen('sIntro'); refreshIntro();
  lobby.home();
}
function refreshIntro(){
  const keys=fullPlan().words;
  const count=keys.filter(models.ready).length;
  const msg='可识别 '+count+' / '+keys.length+' 个词'+(count===keys.length?' · 全部计分':count?' · 其余跟练':' · 本关仅跟练');
  $('coverCount').textContent=msg;
  const counted=[...new Set(keys.filter(models.ready))].map(k=>words[k][0]);
  $('coverage').textContent=counted.length?'计分动作　'+counted.join('、')+(count<keys.length?'　·　其余只跟练':''):'这段只跟练，不计分';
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
  showSign(key); layout(true); clearJudge(); clearPositionHint(); setCombo(0);
  tutMsg('看图', mode === 'watch' ? '先看动作，再点下一步' : '看清动作后，试着跟做');
  setBtns({primary: mode === 'cam' ? '试一试 ▶' : '下一步 ▶'});
  $('btnPrimary').focus({preventScroll:true});
  $('autoBar').hidden = true;
  renderDots(); setProg(i / plan.words.length * 100);
}
function startTry(){
  sub = 'try'; subT = 0; tryActive = 0; resetTracking(); seenAt = clockT;
  layout(false); showNext(null);
  guideTry();
  setBtns({replay:'↺ 再看一次', skip:models.ready(displayed)?'跳过':'下一步'});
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
  sfx.fanfare(); burst(innerWidth/2, innerHeight/2, '#ff935c', 40);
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
  layout(true); setBtns({});
  banner(scopeTitle(), '分句跟练', mode === 'watch' ? '看图示，跟着音乐做手语' : '跟着图解，把动作连起来', 1900);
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
  showSign(chart[idxs[0]].key); renderChips(0);
  tutMsg('看示范', lineText(line));
  setBtns({});
  renderDots(); setProg(k / plan.sents.length * 100);
}
function startFollow(){
  sub = 'follow'; subT = 0; step = 0; tryActive = 0; seenAt = clockT;
  layout(false); showFollowStep();
  setBtns({replay:'↺ 再看一遍', skip:models.ready(displayed)?'跳过这个动作':'下一步'});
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
  const msg = !total?'跟练完成':pct===1?'计分动作全部命中':hits?'已跟上 '+hits+' 拍':'再看一次动作图解';
  const tier = pct === 1 ? 0 : pct >= .75 ? 1 : pct >= .5 ? 2 : hits > 0 ? 3 : -1;
  sub = 'sentDone'; subT = 0;
  dockMode('tut'); layout(false); showNext(null);
  judge(msg, tier);
  if(tier >= 0){ sfx.hit(tier); const [x,y] = centerOf($('judgeBox')); burst(x, y, TCOL[tier], 26); } else sfx.soft();
  tutMsg(msg, total?hits+' / '+total+' 个计分动作':'本句仅跟练');
  const last = sIdx + 1 >= plan.sents.length;
  setBtns({replay:'↺ 再练一次', primary: last ? '完成 ▶' : '下一句 ▶'});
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
      setBtns({replay:'↺ 再看一遍', primary: mode === 'cam' ? '跟着做 ▶' : '跟音乐做手语 ▶'});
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
  sfx.fanfare(); burst(innerWidth/2, innerHeight/2, '#ff935c', 40);
}
function goReady(){
  hideBanner(); setState('READY'); screen('sReady');
  $('btnStartShow').focus();
}

/* ---------------- STAGE 03 · SHOWTIME & rhythm engine ---------------- */
function openTime(i){ return Math.max(chart[i].at - early, i ? (chart[i-1].at + chart[i].at)/2 : 0); }
function closeTime(i){
  return Math.min(chart[i].at + late, i+1 < chart.length ? openTime(i+1) : clipSeconds);
}
function makeRun(kind,lo,hi,rate){
  const pool=models.pool;
  const scored=mode==='watch'?[]:judgeable(chart,lo,hi,pool,false);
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
    if(!R || i < R.lo || i > R.hi){ el.hidden = true; return; }
    const px = laneW * hitX + (note.at - t) * pxPerSec;
    el.hidden = px < -60 || px > laneW + 60;
    if(!el.hidden) el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + (rowOf[i] * laneRow) + 'px)';
    if(titleBeats[note.key]) el.textContent = t < note.at ? '♪' : words[note.key][0];
    const r = results[i];
    el.classList.toggle('done', !!(r && r.tier >= 0));
    el.classList.toggle('miss', !!(r && r.tier < 0));
  });
  // The visual pulse only marks an onset. The longer grace interval is for scoring.
  $('hitzone').classList.toggle('live',chart.some((n,i)=>i>=R.lo&&i<=R.hi&&Math.abs(n.at-t)<.14*R.rate));
  if(R && R.kind === 'show'){
    const elapsed=Math.min(t,R.tEnd)-R.tStart;
    $('timeLbl').textContent = R.rate+'×　'+clock(elapsed)+' / '+clock(Math.round(R.tEnd-R.tStart));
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
  showSign(chart[cur].key);
  const nx = cur < R.hi ? chart[cur+1] : null;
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
  showScore(); updatePicture(R.tStart); drawLane(R.tStart); renderLyric(R.tStart);
  sub = 'count'; subT = 0; countShown = -1;
  $('count').classList.add('on');
  $('timeLbl').textContent = '';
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
    const expires=mode==='cam'?deadline(chart[i].at,closeTime(i),R.rate,chart[i]):closeTime(i);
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
      burst(cx, cy, '#ff935c', 34);
    }
    st.score += gain;
    judge(['正中节拍','节奏很准','跟上了','动作正确'][tier], tier, {gain:'「'+words[chart[i].key][0]+'」 +'+gain});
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
  $('recapScope').textContent=scopeTitle()+'　·　'+(R.hi-R.lo+1)+' 拍　·　'+R.rate+'×';
  $('sResults').scrollTop=0;
  $('sResults').classList.toggle('practiceOnly',watching);
  $('review').hidden=watching;
  cards.replaceChildren();
  const items=watching?fullPlan().words:lastMissed;
  $('recap').hidden=!items.length;
  for(const key of items){
    const [label,text,src]=words[key],card=document.createElement('button');
    const img=document.createElement('img');
    img.src=src;img.alt='';
    card.type='button';card.append(img,label);card.setAttribute('aria-pressed','false');
    card.onclick=()=>{
     for(const b of cards.children)b.setAttribute('aria-pressed',String(b===card));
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
  $('btnPracAgain').textContent=lastMissed.length?'重练漏拍动作':'分步教学';
  setState('RESULTS'); screen('sResults');
  renderRecap(watching);
  $('resFull').hidden = !full;
  $('resRank').textContent = rank;
  $('resRank').hidden=$('resStars').hidden=unscored>0;
  $('resStars').innerHTML = [0,1,2].map(i => '<span class="' + (i < stars ? 'on' : '') + '">★</span>').join('');
  $('resStars').setAttribute('aria-label', stars + ' 星');
  $('cP').textContent = st.counts[0]; $('cA').textContent = st.counts[1]; $('cG').textContent = st.counts[2]; $('cN').textContent = st.counts[3];
  $('resMetric').textContent = '动作命中';
  $('resBest').textContent = st.best; $('resDone').textContent = total?st.hits + ' / ' + total:'未计分';
  resTarget = st.score; resT = 0; $('resScore').textContent = '0';
  $('resNote').textContent = watching ? (mode==='watch'?'本次跟练未开启摄像头，不计分。':'这一句只跟练，不计分。可以回看下面的动作图解。')
    : '共 '+all+' 拍，计分 '+total+' 拍。'+(unscored?unscored+' 拍只跟练，不影响命中率。':'评级反映动作匹配和节奏。');
  const list = $('reviewList'); list.replaceChildren();
  $('reviewSum').textContent = watching ? '回顾本关手语' : '识别 '+R.events.length+' 次 · 命中 '+st.hits+' 拍 · 待练 '+lastMissed.length+' 个词';
  if(!watching){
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
    const img = document.createElement('img'); img.src = words[key][2]; img.alt = words[key][0] + '的动作图解';
    const box = document.createElement('div'); const b = document.createElement('b'); b.textContent = words[key][0];
    const p = document.createElement('p'); p.textContent = words[key][1];
    box.append(b, p); d.append(img, box); list.append(d);
  });
  $('review').open = false;
  if(watching) lobby.record({scope:$('scope').value,mode:'watch',rate:R.rate,hits:0,total:0,all});
  if(!watching) lobby.record({scope:$('scope').value,mode:'cam',rate:R.rate,score:st.score,hits:st.hits,total,all,best:st.best,rank});
  R = null; models.unlock();sfx.fanfare();
  say($('resTitle').textContent+'。'+$('resNote').textContent);
  if(!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    [...$('recapCards').children].forEach((card,i)=>card.animate(
      [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:230,delay:Math.min(i,4)*46,fill:'backwards',easing:'ease-out'}));
  }
  $('btnAgain').focus();
}
let lastMissed = [], resTarget = 0, resT = 0;
function updateResultsAnim(dt){
  resT += dt;
  const k = Math.max(0, Math.min(1, (resT - 1.2) / 1.2));
  $('resScore').textContent = Math.round(resTarget * (1 - Math.pow(1 - k, 3)));
}

/* ---------------- pause / menus ---------------- */
function pauseGame(notice, noResume){
  if(!['WORD_TUTORIAL','SENTENCE_PRACTICE','PLAYING'].includes(S)) return;
  prevS = S; setState('PAUSED');
  music.pause(); ++playAttempt; resetTracking();
  $('pNotice').hidden = !notice; $('pNotice').textContent = notice || '';
  $('pResume').hidden = !!noResume;
  $('ovPause').hidden = false; (noResume ? $('pRestart') : $('pResume')).focus();
}
function resumeGame(){
  if(S !== 'PAUSED'||$('pResume').hidden) return;
  closeModals(); $('ovPause').hidden = true;
  setState(prevS);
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
function openSettings(){
  $('ovSettings').hidden = false; modalOpen = 'settings';
  const inHome = S === 'INTRO';
  $('camState').textContent = cam.ready ? '已开启（本机处理）' : mode === 'watch' ? '未使用 · 自主跟练' : '未开启';
  $('btnCamToggle').hidden = true;
  $('btnCamToggle').textContent = '检查 / 开启摄像头';
  $('setMusic').focus();
}
function openAbout(){ $('ovAbout').hidden = false; modalOpen = modalOpen === 'settings' ? 'about>settings' : 'about'; $('aboutClose').focus(); }
function closeAbout(){ $('ovAbout').hidden = true; modalOpen = modalOpen === 'about>settings' ? 'settings' : ''; }
function closeSettings(){ $('ovSettings').hidden = true; modalOpen = ''; if(S === 'PAUSED') $('pResume').hidden ? $('pRestart').focus() : $('pResume').focus(); }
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
$('btnSetupGo').onclick = () => launch(afterSetup);
$('btnNoCam').onclick = () => { stopCamera(); mode = 'watch'; launch(afterSetup); };
$('btnSetupBack').onclick = goHome;
$('btnStartShow').onclick = () => { ac(); beginFlow('show'); };
$('btnReadyPractice').onclick = () => beginFlow('tutorial', fullPlan());
$('btnAgain').onclick = () => { ac(); beginFlow('show'); };
$('btnPracAgain').onclick = () => {
  mode='cam';
  beginFlow('tutorial', lastMissed.length ? {words:lastMissed.slice(), sents:[]} : fullPlan());
};
$('btnHome').onclick = goHome;
$('btnPause').onclick = () => pauseGame();
$('pResume').onclick = resumeGame;
$('pRestart').onclick = restartCurrent;
$('pTutorial').onclick = () => { $('ovPause').hidden = true; stopAll(); beginFlow('tutorial', fullPlan()); };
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
  if(e.code === 'Escape'){
    if(modalOpen === 'about' || modalOpen === 'about>settings') closeAbout();
    else if(modalOpen === 'settings') closeSettings();
    else if(S === 'PAUSED') resumeGame();
    else pauseGame();
    return;
  }
  if(e.code === 'Space' && !e.repeat){
    if(!e.target.closest('button,input,select,a,summary') && !$('btnPrimary').hidden && $('sGame').offsetParent){ e.preventDefault(); onPrimary(); }
  }
});
document.addEventListener('visibilitychange', () => {
  if(document.hidden){
    resetTracking();
    pauseGame();
  } else models.check();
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
