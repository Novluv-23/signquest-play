/*! SignQuest | 星絮和云团 | browser-only classic script, no runtime dependency */
(() => {
'use strict';
const ownScript=document.currentScript;
if(!ownScript || !ownScript.src)return;
if(window.SignQuestAtlas){
  if(ownScript.dataset.adapter==='07.1')window.SignQuestAtlas.connect071();
  return;
}
const base=new URL('./',ownScript.src);
const absolute=file=>new URL(file,base).href;
const data={"schema":1,"fps":24,"videoSize":[720,720],"mirrored":false,"roles":{"star":"星絮","cloud":"云团"},"words":[{"key":"you","word":"你","pinyin":"nǐ","kind":"单手","order":1,"duration":5.0,"frameCount":120,"original":"伸出食指，朝对方指去。本关练习图中第一种做法。","cue":"留意食指指向的方向。两台相机在角色的不同侧面，手都朝角色正前方伸出。","diagram":"stills/you-ref.jpg","viewMain":"左前方","viewAlternate":"右前方略俯视","steps":[{"start":0,"stop":20,"endExclusive":23,"description":"右手抬到身前"},{"start":23,"stop":31,"endExclusive":34,"description":"伸出食指，其余手指收起"},{"start":34,"stop":51,"endExclusive":57,"description":"沿食指方向向前伸出"},{"start":57,"stop":68,"endExclusive":120,"description":"朝对方指去，稍作停留"}],"player":"index.html#you","star":{"main":"videos/star/you.mp4","alternate":"videos/star/you-angle.mp4"},"cloud":{"main":"videos/cloud/you.mp4","alternate":"videos/cloud/you-angle.mp4"}},{"key":"like","word":"像","pinyin":"xiàng","kind":"单手","order":2,"duration":5.0,"frameCount":120,"original":"食指、中指并拢直立，掌心斜向前，轻碰脸颊两下。","cue":"两次轻碰之间，食指和中指一起离开脸颊。可以切到右前方，观察指尖和脸颊的距离。","diagram":"stills/like-ref.jpg","viewMain":"正面","viewAlternate":"右前方","steps":[{"start":0,"stop":36,"endExclusive":39,"description":"右手食指、中指并拢直立"},{"start":39,"stop":50,"endExclusive":55,"description":"掌心斜向前，轻碰脸颊"},{"start":55,"stop":61,"endExclusive":64,"description":"指尖稍稍移开"},{"start":64,"stop":72,"endExclusive":120,"description":"再轻碰一次"}],"player":"index.html#like","star":{"main":"videos/star/like.mp4","alternate":"videos/star/like-angle.mp4"},"cloud":{"main":"videos/cloud/like.mp4","alternate":"videos/cloud/like-angle.mp4"}},{"key":"blanket","word":"被子","pinyin":"bèi zi","kind":"双手","order":3,"duration":5.0,"frameCount":120,"original":"两手从腹部一起向胸前提，想象把被子轻轻盖好。","cue":"想象两手捏着被沿。拇指在下，四指在上，两手一起从腹部提到胸前。","diagram":"stills/blanket-ref.jpg","viewMain":"正面","viewAlternate":"右前方略仰视","steps":[{"start":0,"stop":21,"endExclusive":24,"description":"双手放在腹部前方"},{"start":24,"stop":29,"endExclusive":32,"description":"拇指和四指之间留出空隙"},{"start":32,"stop":50,"endExclusive":60,"description":"两手一起向上提"},{"start":60,"stop":74,"endExclusive":120,"description":"提到胸前，像把被子盖好"}],"player":"index.html#blanket","star":{"main":"videos/star/blanket.mp4","alternate":"videos/star/blanket-angle.mp4"},"cloud":{"main":"videos/cloud/blanket.mp4","alternate":"videos/cloud/blanket-angle.mp4"}},{"key":"comfort","word":"舒服","pinyin":"shū fu","kind":"单手","order":4,"duration":5.0,"frameCount":120,"original":"一手张开，掌心贴近胸前，逆时针转一圈，表情自然放松。","cue":"以做手语者自己的视角逆时针绕一圈。面对角色观看时，画面里的手沿顺时针方向移动。","diagram":"stills/comfort-ref.jpg","viewMain":"正面","viewAlternate":"右前方","steps":[{"start":0,"stop":26,"endExclusive":30,"description":"右手张开，掌心贴近胸前"},{"start":30,"stop":43,"endExclusive":48,"description":"沿胸前向上绕"},{"start":48,"stop":61,"endExclusive":73,"description":"放松表情，继续画圈"},{"start":73,"stop":92,"endExclusive":120,"description":"绕一圈回到起点"}],"player":"index.html#comfort","star":{"main":"videos/star/comfort.mp4","alternate":"videos/star/comfort-angle.mp4"},"cloud":{"main":"videos/cloud/comfort.mp4","alternate":"videos/cloud/comfort-angle.mp4"}},{"key":"wind","word":"风","pinyin":"fēng","kind":"单手","order":5,"duration":5.0,"frameCount":120,"original":"手掌立起、手指微曲，在身前左右来回轻扇。","cue":"手掌立起，手指保持轻微弯曲。观察手腕带动手掌左右移动的节奏。","diagram":"stills/wind-ref.jpg","viewMain":"正面","viewAlternate":"右前方","steps":[{"start":0,"stop":27,"endExclusive":30,"description":"竖起右手，手指微曲"},{"start":30,"stop":43,"endExclusive":48,"description":"向身体内侧轻扇"},{"start":48,"stop":59,"endExclusive":64,"description":"轻轻扇回外侧"},{"start":64,"stop":76,"endExclusive":120,"description":"保持手形，再来回一次"}],"player":"index.html#wind","star":{"main":"videos/star/wind.mp4","alternate":"videos/star/wind-angle.mp4"},"cloud":{"main":"videos/cloud/wind.mp4","alternate":"videos/cloud/wind-angle.mp4"}},{"key":"guess","word":"猜","pinyin":"cāi","kind":"双手","order":6,"duration":5.0,"frameCount":120,"original":"左手五指分开，手背向外。右食指在左手食指与中指之间点两下，作思考状。","cue":"左手保持张开，右食指从后方伸向指缝。切换视角可以核对两只手的前后位置。","diagram":"stills/guess-ref.jpg","viewMain":"正面","viewAlternate":"右前方略俯视","steps":[{"start":0,"stop":29,"endExclusive":32,"description":"左手五指分开，手背向外"},{"start":32,"stop":41,"endExclusive":44,"description":"右食指对准左手食指与中指间的指缝"},{"start":44,"stop":50,"endExclusive":59,"description":"向下轻点一下"},{"start":59,"stop":70,"endExclusive":120,"description":"抬起，再轻点一下"}],"player":"index.html#guess","star":{"main":"videos/star/guess.mp4","alternate":"videos/star/guess-angle.mp4"},"cloud":{"main":"videos/cloud/guess.mp4","alternate":"videos/cloud/guess-angle.mp4"}},{"key":"unknown","word":"不明白","pinyin":"bù míng bai","kind":"单手","order":7,"duration":5.0,"frameCount":120,"original":"一手横立，四指并拢，从前额一侧移向另一侧，同时弯曲手指，带疑惑表情。","cue":"以角色自身为准，右手从额头左侧移到右侧。切到副视角，观察四个指尖怎样向掌心弯曲。","diagram":"stills/unknown-ref.jpg","viewMain":"正面","viewAlternate":"左前方仰视","steps":[{"start":0,"stop":25,"endExclusive":28,"description":"右手抬起，四指并拢"},{"start":28,"stop":38,"endExclusive":42,"description":"手横放在前额一侧"},{"start":42,"stop":57,"endExclusive":65,"description":"沿前额向另一侧移动"},{"start":65,"stop":79,"endExclusive":120,"description":"同时弯曲手指，露出疑惑表情"}],"player":"index.html#unknown","star":{"main":"videos/star/unknown.mp4","alternate":"videos/star/unknown-angle.mp4"},"cloud":{"main":"videos/cloud/unknown.mp4","alternate":"videos/cloud/unknown-angle.mp4"}},{"key":"wrist","word":"手腕","pinyin":"shǒu wàn","kind":"双手","order":8,"duration":5.0,"frameCount":120,"original":"抬起一只手，用另一手的食指指向它的手腕。","cue":"分清手掌和前臂的交界。先看左手腕的位置，再看右手食指指向哪里。","diagram":"stills/wrist-ref.png","viewMain":"正面","viewAlternate":"右前方略俯视","steps":[{"start":0,"stop":26,"endExclusive":29,"description":"抬起左手，手背朝外"},{"start":29,"stop":38,"endExclusive":40,"description":"伸出右手食指"},{"start":40,"stop":51,"endExclusive":55,"description":"把食指移向左手腕"},{"start":55,"stop":66,"endExclusive":120,"description":"指向手腕，稍作停留"}],"player":"index.html#wrist","star":{"main":"videos/star/wrist.mp4","alternate":"videos/star/wrist-angle.mp4"},"cloud":{"main":"videos/cloud/wrist.mp4","alternate":"videos/cloud/wrist-angle.mp4"}},{"key":"perfume","word":"香水","pinyin":"xiāng shuǐ","kind":"单手","order":9,"duration":8.0,"frameCount":192,"original":"跟图从（一）做到（二），最后做出按喷头的动作。","cue":"先看鼻前的起手和竖起的拇指，再看食指如何按下、松开。图里的三个位置在这里分开演示。","diagram":"stills/perfume-ref.jpg","viewMain":"左前方","viewAlternate":"右侧方","steps":[{"start":0,"stop":36,"endExclusive":44,"description":"右手指尖收拢，靠近鼻前"},{"start":44,"stop":68,"endExclusive":76,"description":"手向外移，竖起拇指"},{"start":76,"stop":93,"endExclusive":96,"description":"换成握瓶状，食指抬起"},{"start":96,"stop":103,"endExclusive":111,"description":"在第一处按下食指"},{"start":111,"stop":129,"endExclusive":137,"description":"移到中间，再按一次"},{"start":137,"stop":154,"endExclusive":192,"description":"移到另一侧，按下后松开"}],"player":"index.html#perfume","star":{"main":"videos/star/perfume.mp4","alternate":"videos/star/perfume-angle.mp4"},"cloud":{"main":"videos/cloud/perfume.mp4","alternate":"videos/cloud/perfume-angle.mp4"}},{"key":"scent","word":"芬芳","pinyin":"fēn fāng","kind":"单手","order":10,"duration":5.0,"frameCount":120,"original":"指尖靠近鼻前，再慢慢张开，表现闻到香气。","cue":"留意鼻前的短暂停顿。手指离开鼻尖时逐渐张开，表情也随之放松。","diagram":"stills/scent-ref.jpg","viewMain":"左前方","viewAlternate":"右侧方","steps":[{"start":0,"stop":32,"endExclusive":34,"description":"右手指尖自然收拢"},{"start":34,"stop":45,"endExclusive":51,"description":"靠近鼻尖，稍作停顿"},{"start":51,"stop":64,"endExclusive":71,"description":"指尖向外移动，慢慢张开"},{"start":71,"stop":80,"endExclusive":120,"description":"五指展开，保持片刻"}],"player":"index.html#scent","star":{"main":"videos/star/scent.mp4","alternate":"videos/star/scent-angle.mp4"},"cloud":{"main":"videos/cloud/scent.mp4","alternate":"videos/cloud/scent-angle.mp4"}},{"key":"love","word":"爱不释手","pinyin":"ài bù shì shǒu","kind":"双手","order":11,"duration":8.0,"frameCount":192,"original":"左手竖起拇指，右手先轻抚左手背，再向下张开，最后摆手、摇头。","cue":"左手拇指一直竖起。右手轻抚、向下张开，再转成竖掌摆动，头也跟着轻摇。","diagram":"stills/love-ref.jpg","viewMain":"正面","viewAlternate":"右前方","steps":[{"start":0,"stop":25,"endExclusive":28,"description":"左手竖起拇指"},{"start":28,"stop":41,"endExclusive":45,"description":"右手移到左手背前"},{"start":45,"stop":60,"endExclusive":67,"description":"向下轻抚左手背"},{"start":67,"stop":90,"endExclusive":100,"description":"右手向下，五指张开"},{"start":100,"stop":123,"endExclusive":127,"description":"右手转成竖掌"},{"start":127,"stop":156,"endExclusive":192,"description":"摆动右手，同时轻轻摇头"}],"player":"index.html#love","star":{"main":"videos/star/love.mp4","alternate":"videos/star/love-angle.mp4"},"cloud":{"main":"videos/cloud/love.mp4","alternate":"videos/cloud/love-angle.mp4"}},{"key":"red","word":"红","pinyin":"hóng","kind":"单手","order":12,"duration":5.0,"frameCount":120,"original":"食指、中指并拢，指尖触唇。","cue":"对照「像」来看。两者都用并拢的食指和中指，这里指尖轻触嘴唇，随后向外移开。","diagram":"stills/red-ref.jpg","viewMain":"正面","viewAlternate":"右前方","steps":[{"start":0,"stop":29,"endExclusive":33,"description":"右手食指和中指并拢"},{"start":33,"stop":40,"endExclusive":44,"description":"指尖向嘴唇靠近"},{"start":44,"stop":54,"endExclusive":61,"description":"两指轻触嘴唇"},{"start":61,"stop":78,"endExclusive":120,"description":"指尖向斜下方移开"}],"player":"index.html#red","star":{"main":"videos/star/red.mp4","alternate":"videos/star/red-angle.mp4"},"cloud":{"main":"videos/cloud/red.mp4","alternate":"videos/cloud/red-angle.mp4"}},{"key":"heels","word":"高跟鞋","pinyin":"gāo gēn xié","kind":"双手","order":13,"duration":6.0,"frameCount":144,"original":"双手按图做出鞋形，拇指和食指朝下，再交替向前。","cue":"把两只手想成两只鞋。食指像鞋尖，拇指像鞋跟。两手轮流抬起、向前、落下。","diagram":"stills/heels-ref.jpg","viewMain":"右前方略俯视","viewAlternate":"左前方","steps":[{"start":0,"stop":30,"endExclusive":34,"description":"双手拇指和食指朝下"},{"start":34,"stop":44,"endExclusive":54,"description":"右手先向前迈一步"},{"start":54,"stop":64,"endExclusive":74,"description":"换左手向前"},{"start":74,"stop":84,"endExclusive":94,"description":"右手再向前"},{"start":94,"stop":104,"endExclusive":144,"description":"左手跟上，保持鞋形"}],"player":"index.html#heels","star":{"main":"videos/star/heels.mp4","alternate":"videos/star/heels-angle.mp4"},"cloud":{"main":"videos/cloud/heels.mp4","alternate":"videos/cloud/heels-angle.mp4"}}],"build":"0415a0315cfa"};
// Use the native video URL whenever possible. A host that ignores Range can
// report a seekable length of zero even after a short movie has downloaded.
// Only in that case, re-open the current same-origin file as a local Blob.
const openedClips=new WeakMap();
function detachClip(v){
  const item=openedClips.get(v);
  if(item){
    openedClips.delete(v);
    v.removeEventListener('loadedmetadata',item.inspect,true);
    v.removeEventListener('error',item.retry,true);
    item.controller?.abort();
    if(item.blob)URL.revokeObjectURL(item.blob);
  }
  delete v.dataset.source;
  v.pause();
  if(v.hasAttribute('src')){v.removeAttribute('src');v.load()}
}
function attachClip(v,src){
  detachClip(v);
  const url=new URL(src,document.baseURI);
  const entry={};
  const current=()=>openedClips.get(v)===entry;
  openedClips.set(v,entry);
  v.dataset.source=src;
  const direct=()=>{if(current()){v.src=src;v.load()}};
  entry.retry=e=>{
    if(!current()||!entry.blob||!v.error)return;
    // A strict media-src policy may forbid blob:. Fall back to native playback.
    e.stopImmediatePropagation();
    URL.revokeObjectURL(entry.blob);entry.blob=null;
    direct();
  };
  entry.inspect=e=>{
    if(!current()||v.readyState<1||v.currentSrc!==url.href)return;
    if(v.seekable.length && v.seekable.end(v.seekable.length-1)>.01)return;
    if(!Number.isFinite(v.duration)||v.duration<=0)return;
    e.stopImmediatePropagation();
    v.removeAttribute('src');v.load();
    entry.controller=new AbortController();
    fetch(url,{signal:entry.controller.signal,mode:'same-origin'}).then(r=>{
      if(!r.ok)throw Error('Cannot buffer video');
      return r.blob();
    }).then(file=>{
      if(!current())return;
      entry.blob=URL.createObjectURL(file.type==='video/mp4'?file:file.slice(0,file.size,'video/mp4'));
      v.addEventListener('error',entry.retry,{capture:true,once:true});
      v.src=entry.blob;v.load();
    }).catch(direct);
  };
  if(/^https?:$/.test(url.protocol)&&url.origin===location.origin&&window.fetch&&window.AbortController){
    v.addEventListener('loadedmetadata',entry.inspect,{capture:true,once:true});
  }
  direct();
}
const options=ownScript.dataset;
const names=Object.keys(data.roles);
const keys=new Map(),byTitle=new Map(),sourceMap=new Map();
const copy=item=>JSON.parse(JSON.stringify(item));
for(const item of data.words){
  keys.set(item.key,item);
  byTitle.set(item.word,item);
  const entry=copy(item);
  for(const name of names) for(const v of ['main','alternate'])entry[name][v]=absolute(item[name][v]);
  entry.diagram=absolute(item.diagram);entry.player=absolute(item.player);
  sourceMap.set(item.key,entry);
}
function lookup(word){
  const key=String(word??'').trim();
  return keys.get(key)||byTitle.get(key)||(key==='红色'?keys.get('red'):null);
}
function get(word){
  const w=lookup(word);return w?copy(sourceMap.get(w.key)):null;
}
function href(word,settings={}){
  const w=lookup(word);
  if(!w)return null;
  const url=new URL(w.player,base);
  const q=url.searchParams;
  if(['star','cloud','pair'].includes(settings.role))q.set('role',settings.role);
  if(['main','angle','dual'].includes(settings.view))q.set('view',settings.view);
  if(Number(settings.speed)===.5)q.set('speed','0.5');
  for(const k of ['guide','focus']) if(settings[k])q.set(k,'1');
  if(settings.autoplay===false)q.set('autoplay','0');
  const step=Number(settings.step);
  if(Number.isInteger(step)&&step>0&&step<=w.steps.length)q.set('step',String(step));
  return url.href;
}
const css=String.raw`
:host{display:block;min-width:0;container-type:inline-size;color:#312640;font:500 14px/1.5 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;--tone:#6441ac;--soft:#f1ebfe;--faint:#fbf9ff;--line:#e9e4ed;text-align:left}
:host([hidden]),[hidden]{display:none!important}
:host([data-card]){margin:12px 0 10px}
*{box-sizing:border-box}
.box{border:1px solid var(--line);background:white;overflow:hidden;border-radius:17px;color:#312640}
.box.mint{--tone:#076c63;--soft:#def4ec;--faint:#f4fbf9}
button,a{font:inherit;font-weight:650;min-height:34px;color:inherit;white-space:nowrap;display:inline-flex;justify-content:center;align-items:center;gap:5px;line-height:1.3;padding:0 10px;border:0;border-radius:10px;background:none;text-decoration:none;cursor:pointer;touch-action:manipulation}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #ae6013;outline-offset:1px}
button[aria-pressed=true]{background:var(--soft);color:var(--tone)}
button:disabled{opacity:.58;cursor:default}
.at,.bar,.row,.meta{display:flex;align-items:center;gap:5px}
.at{justify-content:space-between;padding:7px 9px}
.row{gap:2px}
.row img{width:23px;height:23px;object-fit:contain}
.jump{color:var(--tone);font-size:13px;padding:0 5px}
.figure{width:100%;height:clamp(155px,31svh,285px);display:grid;place-items:center;position:relative;background:linear-gradient(110deg,#eee9e9,#eae7e6);border-block:1px solid #00000004}
.mint .figure{background:linear-gradient(110deg,#dfe8eb,#e7eae9)}
.figure.original{background:white}
.media,.art{display:flex;justify-content:center;align-items:center;width:100%;height:100%;padding:0;min-height:0;position:absolute;inset:0;overflow:hidden;border-radius:0}
.media:focus-visible{outline-offset:-4px}
video{display:block;object-fit:contain;height:100%;width:100%;border:0;pointer-events:none}
.art{padding:8px}
.art img,::slotted(img){display:block!important;max-width:100%!important;width:auto!important;height:100%!important;object-fit:contain!important;max-height:100%!important;margin:0!important;mix-blend-mode:normal!important}
.bar{justify-content:space-between;gap:7px;padding:5px 8px}
.bar button{font-size:13px;background:#f5f4f7;padding:0 9px;min-height:32px}
.bar .run{background:var(--tone);color:white;min-width:54px}
.bar button[aria-pressed=true]{background:var(--soft);color:var(--tone);box-shadow:inset 0 0 0 1px var(--tone)}
.track{flex:1;min-width:22px;accent-color:var(--tone);cursor:pointer;margin:0;height:28px}
.meta{font-size:13px;padding:9px 12px;background:var(--faint);min-height:40px;gap:9px}
.n{flex:none;color:var(--tone);font-variant-numeric:tabular-nums;font-weight:700}
.cue{font-weight:570}
.error{padding:8px 11px;background:#fff1da;color:#783d0b;font-size:12px}
.small{font-size:11px;color:#615a6c;padding:5px 10px 6px;line-height:1.6;display:flex;justify-content:space-between;gap:6px}
@media(hover:hover){button:hover,a:hover{background:var(--soft);color:var(--tone)}.media:hover{background:none}.bar .run:hover{color:white;opacity:.94}}
@container(max-width:366px){
 .row img{width:18px;height:18px}.at,.bar{padding-inline:6px;gap:5px}
 .row button,.jump,.bar button{padding-inline:6px;font-size:12px;gap:3px}
 .bar .run{min-width:45px}
 .meta{font-size:12px;padding:7px 9px}
}
@container(max-width:297px){
 .row img{display:none}.row button{padding:0 5px}.jump{padding:0 4px}
 .at,.bar{flex-wrap:wrap}
 .small{font-size:10px}
}
@media(max-height:560px) and (orientation:landscape){.figure{height:162px}}
`;
const shell=document.createElement('template');
shell.innerHTML=`<style>${css}</style>
<section class="box" aria-label="手语动画示范">
 <div class="at">
  <div class="row" role="group" aria-label="示范角色和原图">
   <button type="button" data-pick="star"><img alt="">星絮</button>
   <button type="button" data-pick="cloud"><img alt="">云团</button>
   <button type="button" data-pick="ref">原图</button>
  </div>
  <a class="jump" href="#" target="_blank" rel="noopener" title="在新标签页打开分步图鉴">分步跟练 <span aria-hidden="true">↗</span></a>
 </div>
 <div class="figure">
  <button type="button" class="media" aria-label="播放演示" tabindex="-1"><video muted playsinline preload="metadata" loop disablepictureinpicture></video></button>
  <div class="art" hidden><slot><img alt="原图解"></slot></div>
 </div>
 <div class="error" role="status" hidden></div>
 <div class="bar">
  <button type="button" class="run">播放</button>
  <input type="range" value="0" min="0" max="119" step="1" class="track" aria-label="逐帧查看">
  <button type="button" class="slow" aria-pressed="false" title="半速播放">0.5×</button>
  <button type="button" class="angle" aria-pressed="false" title="切换机位">副视角</button>
 </div>
 <div class="meta"><span class="n"></span><span class="cue"></span></div>
 <div class="small"><span class="which"></span><span>未镜像 · 动作待校核</span></div>
</section>`;

const pressed=(btn,value)=>btn.setAttribute('aria-pressed',String(!!value));
const num=(n,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(n)||0));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#setReduce')?.checked===true;
class SQSign extends HTMLElement{
  static get observedAttributes(){return ['word','actor','view','speed','paused']}
  constructor(){
    super();
    this.attachShadow({mode:'open'}).append(shell.content.cloneNode(true));
    const $=s=>this.shadowRoot.querySelector(s);
    this.q=$;this.v=$('video');this.slider=$('.track');
    this.v.muted=true;this.v.playsInline=true;
    this.frame=0;this.gen=0;this.raf=0;this.status='idle';
    for(const a of names)$('[data-pick="'+a+'"] img').src=absolute('cutouts/'+a+'/portrait.png');
    this.shadowRoot.querySelectorAll('[data-pick]').forEach(b=>{
      b.onclick=()=>this.pick(b.dataset.pick);
    });
    $('.media').onclick=$('.run').onclick=()=>this.toggle();
    $('.angle').onclick=()=>this.setAttribute('view',this.angle?'main':'angle');
    $('.slow').onclick=()=>this.setAttribute('speed',this.slow?'1':'0.5');
    this.slider.oninput=()=>this.seek(+this.slider.value);
    // Arrow keys outside the slider are intentionally left to the host's previous/next controls.
    this.slider.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))e.stopPropagation();
    });
    $('.jump').addEventListener('click',()=>this.pause());
    this.v.addEventListener('playing',()=>{if(!this.v.paused&&this.status==='ready'){this.intent=true;this.buttons();this.pulse()}});
    this.v.addEventListener('pause',()=>{
      if(this.status==='ready'&&this.v.paused&&!this.v.seeking){this.intent=false;this.buttons();this.clock()}
    });
    for(const key of ['seeked','timeupdate'])this.v.addEventListener(key,()=>{if(this.status==='ready'&&!this.v.seeking)this.clock()});
    this.onHide=()=>{if(document.hidden)this.pause()};
  }
  connectedCallback(){
    document.addEventListener('visibilitychange',this.onHide);
    this.resetWord();
  }
  disconnectedCallback(){
    document.removeEventListener('visibilitychange',this.onHide);
    this.release();
  }
  attributeChangedCallback(k,old,next){
    if(!this.isConnected||old===next)return;
    if(k==='word'){this.resetWord();return}
    if(!this.item)return;
    if(k==='actor'){this.pick(names.includes(next)?next:'star');return}
    if(k==='paused'){if(next!==null)this.pause();else this.play();return}
    if(k==='speed'){
      this.slow=Number(next)===.5;this.v.playbackRate=this.slow ? .5 : 1;
      this.buttons();return;
    }
    if(k==='view'){
      this.angle=next==='angle';if(!this.ref)this.openClip(this.frame,this.intent);
    }
  }
  resetWord(){
    this.release();
    this.item=lookup(this.getAttribute('word'));
    this.frame=0;this.failed=false;this.ref=false;
    this.actor=names.includes(this.getAttribute('actor'))?this.getAttribute('actor'):'star';
    this.slow=Number(this.getAttribute('speed'))===.5;
    this.angle=this.getAttribute('view')==='angle';
    const $=this.q,w=this.item;
    $('.error').hidden=!!w;
    $('.at').hidden=$('.figure').hidden=$('.bar').hidden=$('.meta').hidden=$('.small').hidden=!w;
    if(!w){
      $('.error').textContent='这个词尚未收录。请核对词条编号。';return;
    }
    $('.box').setAttribute('aria-label',w.word+'的手语示范');
    $('.art img').src=absolute(w.diagram);
    $('.art img').alt=w.word+'的原图解';
    $('.jump').setAttribute('aria-label','在新标签页分步学习「'+w.word+'」');
    this.slider.max=String(w.frameCount-1);
    const run=!this.hasAttribute('paused')&&!reduced()&&!document.hidden;
    this.openClip(run?0:w.steps[0].stop,run);
  }
  pick(kind){
    if(!this.item)return;
    if(kind==='ref'){
      if(!this.ref){const wasPlaying=this.intent;this.pause();this.resume=wasPlaying}
      this.ref=true;this.buttons();return;
    }
    if(!names.includes(kind))return;
    if(kind!==this.getAttribute('actor')){
      this.setAttribute('actor',kind);return;
    }
    if(kind===this.actor&&!this.ref&&!this.failed)return;
    const run=this.ref?this.resume:this.intent;
    const previous=this.actor;this.actor=kind;
    if(this.ref&&!this.failed&&kind===previous&&this.status==='ready'){
      this.ref=false;this.buttons();if(run)this.play();return;
    }
    this.openClip(this.frame,run);
  }
  release(){
    this.gen++;this.status='idle';this.intent=false;cancelAnimationFrame(this.raf);
    this.v.onloadedmetadata=this.v.onloadeddata=this.v.onerror=null;
    detachClip(this.v);
  }
  openClip(at,run){
    this.release();
    this.ref=false;this.failed=false;this.q('.error').hidden=true;
    const w=this.item,token=this.gen,v=this.v;
    this.status='loading';this.intent=!!run;
    const path=absolute(w[this.actor][this.angle?'alternate':'main']);
    const active=()=>this.isConnected&&this.gen===token&&v.dataset.source===path;
    v.onerror=()=>{
      if(!active()||!v.error)return;
      this.status='failed';this.failed=true;this.ref=true;this.resume=false;this.intent=false;
      this.q('.error').textContent='动画暂时无法播放，已显示原图。可换角色或点角色重试。';
      this.q('.error').hidden=false;this.buttons();
      this.dispatchEvent(new CustomEvent('sq-video-error',{detail:{key:w.key,role:this.actor,src:path},bubbles:true,composed:true}));
    };
    this.frame=num(at,0,w.frameCount-1);this.buttons();
    v.muted=true;v.loop=true;v.defaultPlaybackRate=this.slow ? .5 : 1;
    v.onloadedmetadata=()=>{
      if(!active()||v.readyState<1)return;
      this.status='ready';
      v.currentTime=(this.frame+.32)/data.fps;
      v.playbackRate=this.slow ? .5 : 1;
      if(this.intent&&!this.ref)this.play();
    };
    v.setAttribute('aria-label',w.word+'，'+data.roles[this.actor]+'，'+(this.angle?w.viewAlternate:w.viewMain));
    attachClip(v,path);
  }
  pause(){
    this.intent=false;this.resume=false;
    this.v.pause();cancelAnimationFrame(this.raf);this.clock();this.buttons();
  }
  play(){
    if(!this.item||!this.isConnected||this.ref)return;
    this.intent=true;this.buttons();
    if(this.status!=='ready')return;
    const token=this.gen;
    this.v.play().catch(()=>{if(token===this.gen&&this.v.paused)this.pause()});
  }
  toggle(){if(this.intent)this.pause();else this.play()}
  seek(n){
    if(!this.item||this.ref)return;
    this.pause();this.frame=num(n,0,this.item.frameCount-1);
    if(this.status==='ready')this.v.currentTime=(this.frame+.32)/data.fps;
    this.paint();
  }
  clock(){
    if(!this.item||this.status!=='ready'||this.v.seeking||this.ref)return;
    const f=num(Math.floor(this.v.currentTime*data.fps+1e-5),0,this.item.frameCount-1);
    if(f!==this.frame){this.frame=f;this.paint()}
  }
  pulse(){
    cancelAnimationFrame(this.raf);
    if(this.isConnected&&this.intent&&this.status==='ready'&&!this.ref){
      this.clock();this.raf=requestAnimationFrame(()=>this.pulse());
    }
  }
  paint(){
    if(!this.item)return;
    const w=this.item,$=this.q,f=this.frame;
    const i=w.steps.findIndex(s=>s.start<=f&&f<s.endExclusive);
    if(i<0)return;
    this.slider.value=String(f);
    this.slider.setAttribute('aria-valuetext','第 '+(f+1)+' 帧，'+w.steps[i].description);
    const text=w.steps[i].description;
    if($('.cue').textContent!==text){
      $('.n').textContent=(i+1)+' / '+w.steps.length;
      $('.cue').textContent=text;
    }
    const jump=$('.jump');
    const key=[this.actor,this.angle,this.slow,w.key,this.intent||this.ref?0:i+1].join('.');
    if(jump.dataset.state!==key){
      jump.href=href(w.key,{role:this.actor,view:this.angle?'angle':'main',speed:this.slow ? .5 : 1,step:this.intent||this.ref?undefined:i+1});
      jump.dataset.state=key;
    }
  }
  buttons(){
    if(!this.item)return;
    const $=this.q,m=this.ref,w=this.item;
    $('.box').classList.toggle('mint',this.actor==='cloud'&&!m);
    $('.figure').classList.toggle('original',m);
    $('.media').hidden=$('.bar').hidden=$('.meta').hidden=m;
    $('.art').hidden=!m;
    $('.which').textContent=m?'项目原图解':data.roles[this.actor]+' · '+(this.angle?w.viewAlternate:w.viewMain);
    for(const a of [...names,'ref'])pressed($('[data-pick="'+a+'"]'),m?a==='ref':a===this.actor);
    $('.run').textContent=this.intent?'暂停':'播放';
    $('.media').setAttribute('aria-label',this.intent?'暂停演示':'播放演示');
    pressed($('.slow'),this.slow);pressed($('.angle'),this.angle);
    $('.angle').title=this.angle?'切回主视角 · '+w.viewMain:'切换副视角 · '+w.viewAlternate;
    this.paint();
  }
}

if(!('customElements' in window)||customElements.get('sq-sign'))return;
customElements.define('sq-sign',SQSign);
function make(word,settings){
  const w=lookup(word);
  if(!w)return null;
  const card=document.createElement('sq-sign');
  card.setAttribute('word',w.key);
  if(names.includes(settings.actor))card.setAttribute('actor',settings.actor);
  if(settings.view==='angle')card.setAttribute('view','angle');
  if(Number(settings.speed)===.5)card.setAttribute('speed','0.5');
  if(settings.paused)card.setAttribute('paused','');
  return card;
}
function mount(target,word,settings={}){
  const host=typeof target==='string'?document.querySelector(target):target;
  if(!host||!lookup(word))return null;
  const card=make(word,settings);
  const current=Array.from(host.children).find(n=>n.hasAttribute('data-sq-mounted'));
  card.setAttribute('data-sq-mounted','');
  if(current)current.replaceWith(card);
  else host.append(card);
  return card;
}
function restore(card){
  if(card?.parentNode)card.replaceWith(...Array.from(card.childNodes));
}
function enhanceCard(host,word,settings={}){
  if(typeof host==='string')host=document.querySelector(host);
  const w=lookup(word);
  if(!host||!w)return null;
  const img=host.querySelector('img.qphoto');
  if(!img||host.querySelector('[data-answer]'))return null;
  const existing=img.closest('sq-sign');
  if(existing){
    if(existing.getAttribute('word')!==w.key)existing.setAttribute('word',w.key);
    return existing;
  }
  const c=make(w.key,settings);
  c.setAttribute('data-card','');
  img.replaceWith(c);c.append(img);
  return c;
}
// SignQuest 07.1: listen only inside the word sheet. Never modify the
// quiz, answer buttons, record of seen words, scoring, camera or music.
let connection=null;
let autoPending=false;
function connect071(){
  if(connection)return true;
  const sheet=document.querySelector('#sheet');
  const body=sheet?.querySelector('#qbody');
  if(!body)return false;
  const sync=()=>{
    const prev=body.querySelector('sq-sign[data-card]');
    const photo=body.querySelector('img.qphoto');
    const label=body.querySelector('#sheetTitle')?.textContent.trim();
    const entry=byTitle.get(label);
    const nav=body.querySelectorAll('button[data-word]');
    if(!sheet.hasAttribute('open')||sheet.dataset.kind!=='info'||!photo||!entry||nav.length!==2||
       !Array.from(nav).every(b=>keys.has(b.dataset.word))||body.querySelector('[data-answer]')||
       photo.getAttribute('alt')!==label+'手语图解'){
      if(prev)restore(prev);
      return;
    }
    enhanceCard(body,entry.key,{actor:options.actor,view:options.view,speed:options.speed,paused:options.autoplay==='0'});
  };
  const observer=new MutationObserver(sync);
  observer.observe(body,{childList:true});
  observer.observe(sheet,{attributes:true,attributeFilter:['open','data-kind']});
  connection={body,observer};sync();return true;
}
function disconnect071(){
  autoPending=false;
  if(!connection)return;
  connection.observer.disconnect();
  restore(connection.body.querySelector('sq-sign[data-card]'));
  connection=null;
}
// The optional local self-test uses the same loading logic as the card.
function probeClip(word,actor,view){
  const w=get(word);
  if(!w||!names.includes(actor)||!['main','alternate'].includes(view))return Promise.resolve('参数错误');
  return new Promise(resolve=>{
    const v=document.createElement('video');
    const timer=setTimeout(()=>end('超时'),12000);
    function end(reason){
      clearTimeout(timer);v.onloadedmetadata=null;v.onseeked=null;v.onerror=null;
      detachClip(v);resolve(reason);
    }
    v.onerror=()=>end('无法读取');
    v.muted=true;v.playsInline=true;v.preload='auto';
    v.onloadedmetadata=()=>{
      if(v.videoWidth!==720||v.videoHeight!==720)return end('尺寸不符');
      if(!Number.isFinite(v.duration)||Math.abs(v.duration-w.duration)>.025)return end('时长不符');
      const at=(w.steps[Math.floor(w.steps.length/2)].stop+.32)/data.fps;
      v.onseeked=()=>end(Math.abs(v.currentTime-at)<.04&&v.readyState>=2?'':'无法定位');
      v.currentTime=at;
    };
    attachClip(v,w[actor][view]);
  });
}
window.SignQuestAtlas=Object.freeze({
  version:1,build:data.build,root:base.href,
  keys:Object.freeze(data.words.map(w=>w.key)),get,href,mount,enhanceCard,connect071,disconnect071,probeClip
});
if(options.adapter==='07.1'&&!connect071()&&document.readyState==='loading'){
  autoPending=true;document.addEventListener('DOMContentLoaded',()=>{if(autoPending)connect071()},{once:true});
}
})();
