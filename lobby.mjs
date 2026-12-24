import {actor,poster,setActor,wordPlayer} from './coach.mjs?v=08';
import {icon} from './icons.mjs';
import {makeTransport,waveform} from './instrument.mjs';
import {tracks as albums,cover,time,pad} from './catalog.mjs';
import {illustration,reveal} from './artwork.mjs';
import {mountPixel} from './pixel.mjs';
import {mountLens} from './lens.mjs';
import {setupScroll,songStage} from './motion.mjs';
const nav=[['home','首页','home'],['levels','音乐闯关','note'],['library','手语图鉴','book'],['history','我的记录','stats']];
const speeds=[['.6','慢速','0.6×'],['.75','练习','0.75×'],['1','原速','1.0×']];
const key='signquest.clay01.v1';
const mix=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const get=id=>document.getElementById(id),html=document.documentElement;
const types={cam:'手语挑战',watch:'自由跟练',tap:'空格节拍',quiz:'记忆挑战'};
function entries(){
 try{
  const r=JSON.parse(localStorage.getItem(key));
  if(r && Array.isArray(r.runs) && Array.isArray(r.seen)){
   r.runs=r.runs.filter(v=>v && Number.isFinite(v.time) && Number.isInteger(v.hits) && Number.isInteger(v.total)
     && (v.mode==='quiz'||(['cam','tap','watch'].includes(v.mode)&&['0','1','2','3','full'].includes(v.scope)&&Number.isFinite(v.rate))));
   return r;
  }
 }catch{}
 return {runs:[],seen:[],speed:'.75'};
}
export function createLobby({words,chart,lineText,models,music,settings}){
 const wrap=get('sIntro'),main=get('qmain'),sheet=get('sheet'),body=get('qbody'),songs=get('scope'),tempo=get('tempo');
 let page='home',state=entries(),quiz,filter='all',canSave=true,art=null,scroll=null,artOff=false;
 const keys=[...new Set(chart.map(n=>n.key))];
 state.seen=[...new Set(state.seen.filter(k=>keys.includes(k)))];
 const subset=v=>v==='full'?chart:chart.filter(n=>String(n.line)===v);
 const albumFor=v=>albums.find(a=>a.scope===v);
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{canSave=false}};
 const record=r=>{state.runs.unshift({...r,time:Date.now()});state.runs=state.runs.slice(0,100);save()};
 const tabs=get('tabs');
 tabs.innerHTML=nav.map(([k,t,i])=>`<button data-go="${k}">${icon(i)}<span>${t}</span></button>`).join('');
 get('gear').innerHTML=icon('gear');get('qclose').innerHTML=icon('x');wrap.querySelector('[data-go=help]').innerHTML=icon('help');
 tempo.value=speeds.some(s=>s[0]===state.speed)?state.speed:'.75';
 const transport=makeTransport(wrap,music,settings,data=>art?.update(data));
 const stopPreview=transport.stop;
 get('gear').addEventListener('click',stopPreview);
 const reduced=()=>settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pixel=()=>html.dataset.theme==='pixel';
 function current(to){
  page=to;wrap.dataset.page=to;
  for(const t of tabs.children)t.setAttribute('aria-current',t.dataset.go===to?'page':'false');
  if(to==='levels')stopPreview();
 }
 function destroy(){
  scroll?.destroy();scroll=null;art?.destroy();art=null;
 }
 function splash(start=0){
  destroy();main.className='scenic';
  main.innerHTML=`<div class="scrollway"><div class="viewport"><section class="front" aria-label="首页">
    <div class="artboard"></div>
    <button class="discover" data-go="levels" aria-label="滚动选歌"><i></i>下滑选歌</button>
    <div class="low">
      <div class="invitation"><p>看动作示范，跟着音乐做手语</p>
      <div class="actions"><button class="qmainbtn start" data-go="levels">${icon('play')} 开始闯关</button>
      <button class="listen" data-go="preview" data-track="0" data-label="试听音乐" aria-pressed="false">${icon('listen')} <span>试听音乐</span></button>
      </div></div>
      <section class="practice"><h2>练习室</h2>
      <div class="practicegrid">${[['library','手语图鉴'],['quiz','记忆挑战']].map(([g,t])=>`<button data-go="${g}">${illustration(g,pixel())}<span>${t}</span>${icon('arrow')}</button>`).join('')}</div></section>
    </div>
   </section>${songStage()}</div></div>`;
  artOff=false;
  art=(pixel()?mountPixel:mountLens)(main.querySelector('.artboard'),{reduced:reduced(),chart});
  scroll=setupScroll(main,{initial:start,reduced:reduced(),onChange:current,stageArt:off=>{
   if(off!==artOff){artOff=off;art.update({reduced:off||reduced()})}
  }});
 }
 function chrome(){
  const btn=get('styleSwitch');
  btn.setAttribute('aria-label','切换到'+(pixel()?'玻璃':'像素')+'主题');
  btn.title=btn.getAttribute('aria-label');
  btn.innerHTML=`<i aria-hidden="true"></i>${pixel()?'玻璃':'像素'}${icon('arrow')}`;
  get('themeChoice').value=html.dataset.theme;
  document.querySelector('meta[name=theme-color]').content=pixel()?'#ffffff':'#e1ebfc';
 }
 function changeTheme(t){
  const p=scroll?.position;
  stopPreview();html.dataset.theme=t;chrome();
  try{localStorage.setItem('sq07.theme',t)}catch{}
  if(p!=null)splash(p);
  if(!reduced())wrap.animate([{opacity:.55},{opacity:1}],{duration:355});
 }
 get('styleSwitch').onclick=()=>changeTheme(pixel()?'glass':'pixel');
 get('themeChoice').addEventListener('change',e=>changeTheme(e.target.value));
 const syncMotion=()=>{if(scroll){const p=scroll.position;stopPreview();splash(p)}};
 get('setReduce').addEventListener('change',()=>queueMicrotask(syncMotion));
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',syncMotion);
 let disposeWord;
 function showSheet(content,kind='info'){
  disposeWord?.();disposeWord=null;
  scroll?.stop();stopPreview();body.innerHTML=content;sheet.dataset.kind=kind;
  if(kind!=='track')delete sheet.dataset.scope;
  if(!sheet.open)sheet.showModal();
  if(!reduced())body.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.18,.7,.22,1)'});
  sheet.scrollTop=0;get('qclose').focus({preventScroll:true});
 }
 function songCard(index){
  const a=albums[index];
  if(!a)return;
  if(a.scope)return selectLevel(a.scope);
  showSheet(`<div class="listen-art">${cover(a)}</div><div class="qeyebrow">试听曲目　${pad(Math.min(9,index))} / 09</div>
    <h2 id="sheetTitle">${a.title}</h2><p>${a.artist}　·　<a class="credit" href="${a.url}" target="_blank" rel="noopener">Apple Music ↗</a></p>
    ${index>=9?'<select class="disc-tracks" aria-label="同专辑曲目">'+[9,14,15,16,17].map(n=>'<option value="'+n+'" '+(n===index?'selected':'')+'>'+albums[n].title+'</option>').join('')+'</select>':''}${waveform()}
    <div class="scrub"><span class="elapsed">0:00</span><input class="seek" data-track="${index}" aria-label="试听进度" type="range" min="0" max="1000" value="0"><span class="length">–:––</span></div>
    <div class="playnav"><button data-song="${index===1?9:index>9?9:index-1}" aria-label="上一首">${icon('skip')}</button>
      <button class="qmainbtn" aria-pressed="false" data-go="preview" data-track="${index}">${icon('play')}试听</button>
      <button data-song="${index>=9?1:index+1}" aria-label="下一首">${icon('skip')}</button></div>
    <p class="qnotice"><span id="netState" role="status">${a.online?'联网试听':'本地试听'}</span>　手语闯关　<button class="textlink" data-level="full">红色高跟鞋 ↗</button></p>`,'listen');
 }
 function coverage(v){
  const notes=subset(v),n=notes.filter(n=>models.ready(n.key)).length;
  return n===notes.length?'单手动作左右手均可。不开摄像头也可以玩空格节拍。':
   n?'摄像头可为 '+n+' / '+notes.length+' 拍计分，其余只跟练。':'本段支持自由跟练和空格节拍。';
 }
 function selectLevel(v){
  const a=albumFor(v);if(!a)return;
  songs.value=v;songs.dispatchEvent(new Event('change'));
  const notes=subset(v),full=v==='full',idx=albums.indexOf(a);
  sheet.dataset.scope=v;
  const best=state.runs.filter(r=>r.mode==='cam'&&r.scope===v).reduce((m,r)=>Math.max(m,r.hits),0);
  showSheet(`<div class="selected-song"><div class="mini-cover">${cover(a)}</div><div>
    <div class="qeyebrow">${full?'蔡健雅　·　《若你碰到他》':'红色高跟鞋　·　'+a.artist}</div>
    <h2 id="sheetTitle">${a.title}</h2>
    <button class="tracklisten" data-go="preview" data-track="${idx}" aria-pressed="false">${icon('play')} 试听</button><small>${time(Math.round(a.end-a.start))}　·　${notes.length} 拍</small>
    </div></div>
    <div class="track-heading"><h3>${full?'四句连唱':lineText(+v)}</h3>${best?`<small>最佳 ${best} / ${notes.length}</small>`:''}</div>
    ${full?`<div class="qtracks">${[0,1,2,3].map(i=>`<button data-level="${i}"><small>0${i+1}</small><span>${lineText(i)}</span>${icon('chev')}</button>`).join('')}</div>`:
      `<div class="qchips">${notes.map(({key:k})=>`<span><img data-pose="${k}" src="${poster(k)}" alt="" decoding="async">${words[k][0]}</span>`).join('')}</div>`}
    <h3>挑战速度</h3><div class="qtempo">${speeds.map(([s,t,n])=>`<button data-speed="${s}" aria-pressed="${s===tempo.value}">${t} <b>${n}</b></button>`).join('')}</div>
    <p class="qnotice" data-coverage>${coverage(v)}</p>
    <div class="pair"><button class="outline" data-launch="learn">${icon('book')} 分步教学</button><button class="qmainbtn" data-launch="play">${icon('play')} 开始挑战</button></div>
    ${full?'':'<button class="textlink backtracks" data-level="full">查看四句连唱</button>'}`,'track');
 }
 function library(){
  const list=filter==='seen'?keys.filter(k=>state.seen.includes(k)):filter==='new'?keys.filter(k=>!state.seen.includes(k)):keys;
  main.innerHTML=`<div class="subpage"><div class="qtitle"><h1>手语图鉴</h1><span>已看 ${state.seen.length} / ${keys.length}</span>
    <button class="qmainbtn" data-go="quiz">记忆挑战 ${icon('arrow')}</button></div>
   <div class="filters">${[['all','全部'],['new','未看过'],['seen','看过']].map(([k,t])=>`<button data-filter="${k}" aria-pressed="${filter===k}">${t}</button>`).join('')}<button class="textlink" data-go="source">图解来源 ↗</button></div>
   <div class="coachbar"><div role="group" aria-label="示范角色">${[['star','星絮'],['cloud','云团']].map(([a,n])=>`<button data-coach-pick="${a}" aria-pressed="${actor()===a}"><img src="./signquest-atlas/portraits/${a}-you.jpg" alt="">${n}</button>`).join('')}</div>
    <span>选择动作，查看分步示范</span><a href="./signquest-atlas/index.html?role=pair&view=dual&guide=1&speed=0.5#you" target="_blank" rel="noopener">双人慢练 ↗</a></div>
   <section class="lexicon">${list.map(k=>`<button data-word="${k}"><img data-pose="${k}" src="${poster(k)}" alt="" decoding="async"><span>${words[k][0]}${state.seen.includes(k)?icon('check'):icon('arrow')}</span></button>`).join('')}</section>
   ${list.length?'':'<p class="qempty">'+(filter==='new'?'所有图解都看过了，试试记忆挑战吧。':'打开任意一张词卡，这里就会留下记录。')+'</p>'}</div>`;
 }

 function seeWord(k){
  const i=keys.indexOf(k),[t,d,img]=words[k];
  if(!state.seen.includes(k)){state.seen.push(k);save()}
  const meta='动作示范 · '+(window.SignQuestAtlas?.get(k)?.steps.length||'分')+' 步';
  showSheet(`<div class="qeyebrow">${i+1} / ${keys.length}　${meta}</div><h2 id="sheetTitle">${t}</h2>
    <img class="qphoto" src="${img}" alt="${t}手语图解"><p class="coach-cue">${d}</p>
    <div class="pair"><button class="outline" data-word="${keys[(i+keys.length-1)%keys.length]}">上一个</button>
    <button class="qmainbtn" data-word="${keys[(i+1)%keys.length]}">下一个 ${icon('arrow')}</button></div>`);
  disposeWord=wordPlayer(body,k,reduced());
 }
 function newQuiz(){quiz={items:mix(keys).slice(0,5),at:0,hits:0};question()}
 function question(){
  const k=quiz.items[quiz.at];quiz.done=false;
  if(!k){
   record({mode:'quiz',hits:quiz.hits,total:5});
   showSheet(`${icon('medal')}<h2 id="sheetTitle">答对了 ${quiz.hits} / 5 题</h2>
    <p>本次记录的是看图认词的成绩。</p><div class="pair"><button class="outline" data-go="library">回顾图鉴</button><button class="qmainbtn" data-go="quiz">再来一轮</button></div>`);return;
  }
  const opts=mix([k,...mix(keys.filter(a=>a!==k)).slice(0,2)]);
  showSheet(`<div class="qeyebrow">记忆挑战 · ${quiz.at+1} / 5</div><h2 id="sheetTitle">这是哪个词？</h2>
   <img class="qphoto" src="${words[k][2]}" alt="待辨认的动作图解">
   <div class="qtempo">${opts.map(v=>`<button data-answer="${v}">${words[v][0]}</button>`).join('')}</div>
   <div id="verdict" role="status"></div>`);
 }
 function answer(chosen){
  if(quiz.done)return;quiz.done=true;
  const k=quiz.items[quiz.at++],right=chosen===k;
  if(right)quiz.hits++;
  for(const b of body.querySelectorAll('[data-answer]')){
   b.disabled=true;b.classList.toggle('correct',b.dataset.answer===k);
   if(b.dataset.answer===k)b.prepend('✓ ');
   else if(b.dataset.answer===chosen)b.prepend('× ');
   if(!right&&b.dataset.answer===chosen)b.classList.add('wrong')
  }
  get('verdict').innerHTML=`<p><b>${right?'答对了！':'这是「'+words[k][0]+'」。'}</b>${words[k][1]}</p><button class="qmainbtn" data-go="next">${quiz.at===5?'查看成绩':'下一题'} ${icon('arrow')}</button>`;
  get('verdict').querySelector('button').focus();
 }
 function historyView(){
  main.innerHTML=`<div class="subpage"><div class="qtitle"><h1>我的记录</h1><span>${canSave?'保存在此浏览器':'仅本次有效'}</span></div>
  <section class="summary">${[['cam','手语挑战'],['tap','空格节拍'],['watch','自由跟练'],['quiz','记忆挑战']].map(([k,t])=>`<div><strong>${pad(state.runs.filter(r=>r.mode===k).length)}</strong>${t}</div>`).join('')}</section>
  <div class="logheading"><h2>最近练习</h2><small>保留最近 100 次</small></div>
  ${state.runs.length?state.runs.map(r=>`<button class="logline" ${r.mode==='quiz'?'data-go="quiz"':'data-level="'+r.scope+'"'}>
  <span><strong>${r.mode==='quiz'?'看图认词':albumFor(r.scope).title}</strong>
  <small>${new Date(r.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}　·　${types[r.mode]}${r.mode==='quiz'?'':' '+r.rate+'×'}</small></span>
  <b>${Number.isFinite(r.score)?r.score+' 分　':''}${r.total?(r.mode==='quiz'?'答对 ':r.mode==='tap'?'节拍 ':'动作 ')+r.hits+' / '+r.total:'自由跟练'}</b>${icon('chev')}</button>`).join(''):`<div class="qempty">${icon('stats')}<p>完成一关，就能在这里回顾成绩。</p><button class="qmainbtn" data-go="levels">开始闯关 ${icon('arrow')}</button></div>`}</div>`;
 }
 function help(){
  showSheet(`<div class="qeyebrow">SignQuest</div><h2 id="sheetTitle">怎么玩？</h2>
    <div class="steps"><b>01　选择一段音乐</b><p>滚动首页或点「开始闯关」。选《红色高跟鞋》可以挑战整段或单练一句，其他曲目可试听。第一次玩可以先选 0.6 倍速，看看分步教学。</p>
    <b>02　对着镜头做手语</b><p>双肩和双手一起入镜。看到图就可以做，尽量对准节拍。单手动作左右手都可以，画面只在本机处理。</p>
    <b>03　不开摄像头也能玩</b><p>选「空格节拍」，音符到判定线时按空格，只计节奏。选「只跟练」可以不计分练动作。按 Esc 暂停。</p></div>
    <button class="qmainbtn" data-go="levels">去选歌 ${icon('arrow')}</button>`);
 }
 function visit(to,immediate=false,focus=false){
  stopPreview();if(sheet.open)sheet.close();filter='all';
  if(to==='home'||to==='levels'){
    if(!scroll)splash(to==='levels'&&immediate?1:0);
    main.focus({preventScroll:true});scroll.go(to==='levels'?1:0,{instant:immediate,focus});
  }else{
    destroy();main.className='';current(to);main.scrollTop=0;
    if(to==='library')library();else historyView();
    if(!reduced())main.firstElementChild.animate([{transform:'translateY(22px)',opacity:0},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.75,.2,1)'});
    main.focus({preventScroll:true});
  }
 }
 sheet.addEventListener('close',()=>{
  if(sheet.open)return;disposeWord?.();disposeWord=null;stopPreview();
  if(page==='library'||page==='history'){
    const before=document.activeElement?.dataset,top=main.scrollTop;
    const word=before?.word;
    if(page==='library')library();else historyView();
    main.scrollTop=top;
    if(word)main.querySelector('[data-word="'+word+'"]')?.focus({preventScroll:true});
  }
 });
 sheet.addEventListener('click',e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
 sheet.addEventListener('keydown',e=>{
   if(sheet.dataset.kind!=='info'||!body.querySelector('[data-word]'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();body.querySelectorAll('[data-word]')[e.key==='ArrowLeft'?0:1].click()}
 });
 get('qclose').onclick=()=>sheet.close();
 wrap.addEventListener('click',e=>{
  const b=e.target.closest('button,a[data-song]');if(!b)return;
  const {go,level,speed,launch,word,answer:ans,filter:f,song}=b.dataset;
  if(song!==undefined){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();return songCard(Number(song))
  }
  if(['home','levels','library','history'].includes(go))return visit(go,false,e.detail===0);
  if(b.dataset.coachPick)return setActor(b.dataset.coachPick);
  if(go==='preview')return transport.toggle(b);
  if(go==='help')return help();
  if(go==='source')return get('aboutLink').click();
  if(go==='quiz')return newQuiz();
  if(go==='next')return question();
  if(ans)return answer(ans);
  if(level)return selectLevel(level);
  if(f){filter=f;library();main.querySelector('[data-filter="'+f+'"]').focus({preventScroll:true});return}
  if(word)return seeWord(word);
  if(speed){
   state.speed=speed;tempo.value=speed;save();
   for(const el of body.querySelectorAll('[data-speed]'))el.setAttribute('aria-pressed',el===b);
  }
  if(launch){
   sheet.close();stopPreview();scroll?.stop();
   get(launch==='learn'?'btnPractice':'btnStart').click();
  }
 });
 wrap.addEventListener('change',e=>{if(e.target.matches('.disc-tracks'))songCard(Number(e.target.value))});
 const deepLink=()=>{
  if(!wrap.hidden&&location.hash==='#library'){visit('library',true);return true}
  const direct=location.hash.match(/^#learn-([a-z]+)$/);
  if(!wrap.hidden&&direct&&keys.includes(direct[1])){visit('library',true);seeWord(direct[1]);return true}
  const found=location.hash.match(/^#song-(10|[1-9])$/);
  if(!found||wrap.hidden)return false;
  visit('levels',true);songCard(Number(found[1])-1);
  return true;
 };
 chrome();splash();
 const deep=deepLink();
 reveal(reduced()||deep);
 window.addEventListener('hashchange',deepLink);
 get('btnNextLevel').onclick=()=>{
  const next=Number(songs.value)+1;
  get('btnHome').click();selectLevel(next<4?String(next):'full');
 };
 return {record,updateCoverage(){
   const el=body.querySelector('[data-coverage]');
   if(sheet.open&&sheet.dataset.scope&&el)el.textContent=coverage(sheet.dataset.scope);
  },home:()=>visit('levels',true)};
}

