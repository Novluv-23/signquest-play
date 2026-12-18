// SignQuest navigation and practice. Uses the existing game's vocabulary and media clock.
const glyphs={
 home:'<path d="m3 10 9-7 9 7v9q0 2-2 2h-4v-7H9v7H5q-2 0-2-2Z"/>',
 note:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="5.7" cy="18" rx="3.3" ry="2.8"/><ellipse cx="17.7" cy="16" rx="3.3" ry="2.8"/>',
 book:'<path d="M12 6Q9 3 2 4v15q6-1 10 2 4-3 10-2V4q-7-1-10 2v15"/>',
 stats:'<rect x="3" y="11" width="4" height="10" rx="2"/><rect x="10" y="3" width="4" height="18" rx="2"/><rect x="17" y="7" width="4" height="14" rx="2"/>',
 gear:'<path d="m9.7 3 .5-1h3.6l.6 2.2 2 .9 2.1-1.1L21 6.6l-1 2 .8 2.1 2.2.5v3.5l-2.3.6-.9 1.9.9 2.1-2.6 2.5-2-1.1-2 .7-.7 2.3H10l-.6-2.3-2-.8-2.2.9L2.8 19l1.1-2.1-.9-1.8-2.2-.7v-3.6l2.3-.6.9-2L3 6l2.6-2.4 2.1 1.1 1.8-.6Z" transform="translate(1 .4) scale(.91)"/><circle cx="12" cy="12" r="3.5"/>',
 help:'<circle cx="12" cy="12" r="9.7"/><path d="M9.1 9a3 3 0 1 1 4.3 2.7q-1.4.6-1.4 2M12 17v.1"/>',
 play:'<path fill="currentColor" d="M6 4.4q0-2 2-.9l12 7.4q1.7 1.1 0 2.2L8 20.5q-2 1.2-2-.8Z"/>',
 pause:'<path stroke-width="5" d="M7 5v14m10-14v14"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',chev:'<path d="m9 5 7 7-7 7"/>',
 star:'<path d="m12 1 3.6 6.8 7.2 1.3-5.2 5.5.8 7.2-6.4-3.2-6.5 3.2.9-7.2-5.2-5.5 7.2-1.3Z" fill="currentColor"/>',
 cam:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
 medal:'<circle cx="12" cy="9" r="6.8"/><path d="m8 15-2 7 6-2.6 6 2.6-2-7"/>',
 wave:'<path d="M3 11v3m4.5-7v10M12 3v18m4.5-12v6M21 7v10" stroke-width="3"/>'
};
const icon=k=>'<svg class="qi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>';
const art=(name,cls='')=>'<img draggable="false" alt="" class="'+cls+'" src="'+name+'.webp">';
const staff='<svg class="staff" viewBox="0 0 1040 380" fill="none" preserveAspectRatio="none" aria-hidden="true">'+[0,1,2,3,4].map(i=>'<path d="M300 '+(398+i*13)+' C 630 '+(225+i*17)+' 837 '+(457+i*17)+' 1080 '+(50+i*15)+'"/>').join('')+'</svg>';
const nav=[['home','首页','home'],['levels','音乐闯关','note'],['library','手语图鉴','book'],['history','我的记录','stats']];
const cards=[['library','book','手语图鉴','看图学 13 个手语词'],['quiz','quiz','记忆挑战','看动作，猜词义']];
const titles=['被子里的舒服','捉摸不住的风','手腕上的香气','爱不释手','完整挑战'];
const speeds=[['.6','慢速','0.6×'],['.75','练习','0.75×'],['1','原速','1.0×']];
const key='signquest.clay01.v1';
const mix=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const get=id=>document.getElementById(id);
function entries(){
 try{
  const r=JSON.parse(localStorage.getItem(key));
  if(r && Array.isArray(r.runs) && Array.isArray(r.seen)){
   r.runs=r.runs.filter(v=>v && Number.isFinite(v.time) && Number.isInteger(v.hits) && Number.isInteger(v.total)
     && (v.mode==='quiz'||(['cam','tap'].includes(v.mode)&&['0','1','2','3','full'].includes(v.scope)&&Number.isFinite(v.rate))));
   return r;
  }
 }catch{}
 return {runs:[],seen:[],speed:'.75'};
};
export function createLobby({words,chart,lineText,studio,music,settings}){
 const wrap=get('sIntro'),main=get('qmain'),sheet=get('sheet'),body=get('qbody'),songs=get('scope'),tempo=get('tempo');
 let page='home',state=entries(),preview=false,quiz,filter='all',canSave=true;
 const keys=[...new Set(chart.map(n=>n.key))];
 const subset=v=>v==='full'?chart:chart.filter(n=>String(n.line)===v);
 const title=v=>titles[v==='full'?4:Number(v)];
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{canSave=false}};
 const record=r=>{state.runs.unshift({...r,time:Date.now()});state.runs=state.runs.slice(0,100);save()};
 const played=v=>state.runs.filter(r=>r.mode==='cam'&&r.scope===v);
 const tabs=get('tabs');
 tabs.innerHTML=nav.map(([k,t,i])=>`<button data-go="${k}">${icon(i)}<span>${t}</span></button>`).join('');
 get('gear').innerHTML=icon('gear');get('qclose').innerHTML=icon('x');wrap.querySelector('[data-go=help]').innerHTML=icon('help');
 tempo.value=speeds.some(s=>s[0]===state.speed)?state.speed:'.75';
 function splash(){
  main.innerHTML=`<section class="qhero">
    ${staff}
    <div class="qcopy"><h1>跟着节拍<span class="comma">，</span><br><em>玩转手语</em><span class="bang">！</span></h1>
    <p>模仿手语动作，踩准音乐节拍</p>
    </div>
    <div class="qscene">${art('hero','qbunny')}<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i></div>
    <button class="qmainbtn start" data-go="levels">${icon('play')} 开始闯关</button>
   </section>
   <section class="practice"><h2><span class="qbars">${icon('wave')}</span>练习室</h2>
   <div class="practicegrid">${cards.map(([g,img,t,d])=>`<button class="qcard ${img}" data-go="${g}">${art(img)}<strong>${t}</strong><span>${d}</span><i>${icon('arrow')}</i></button>`).join('')}</div></section>`;
 }
 function levels(){
  const num=['0','1','2','3'].filter(v=>played(v).length).length;
  main.innerHTML=`<div class="qtitle"><h1>音乐闯关</h1><span>已体验 ${num} / 4 句</span></div>
   <section class="qlevels"><div class="qalbum">
    <div class="artwrap">${art('vinyl')}</div><div><h2>红色高跟鞋</h2><p>蔡健雅 · 29 秒选段</p>
    <button class="qpreview" data-go="preview">${icon('play')}试听</button></div>
   </div><div class="tracklist">
   ${['0','1','2','3','full'].map((v,i)=>{
    const r=played(v)[0];
    return `<button data-level="${v}" class="track"><i>${i===4?icon('medal'):'0'+(i+1)}</i>
     <span><strong>${titles[i]}</strong><small>${i===4?'串联四句，挑战全部 16 拍':subset(v).map(n=>words[n.key][0]).join(' · ')}</small></span>
     ${r?'<b class="badge">'+'跟练'+(r.total?' '+r.hits+'/'+r.total:'')+'</b>':''}${icon('chev')}</button>`
   }).join('')}</div></section>`;
 }
 function stopPreview(){
  if(!preview)return;
  music.pause();music.currentTime=0;preview=false;
  const btn=main.querySelector('.qpreview');if(btn)btn.innerHTML=icon('play')+'试听';
 }
 music.addEventListener('ended',stopPreview);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
 get('gear').addEventListener('click',stopPreview);
 function togglePreview(btn){
  if(preview)return stopPreview();
  music.currentTime=0;music.playbackRate=1;music.volume=settings.musicVol;music.muted=false;preview=true;
  btn.innerHTML=icon('pause')+'停止';
  music.play().catch(()=>{if(preview){stopPreview();btn.textContent='重新试听'}});
 }
 function showSheet(html){
  stopPreview();body.innerHTML=html;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;get('qclose').focus({preventScroll:true});
 }
 function selectLevel(v){
  songs.value=v;songs.dispatchEvent(new Event('change'));
  const notes=subset(v),ready=notes.filter(n=>studio.ready(n.key)).length;
  const caption=v==='full'?'《红色高跟鞋》 · 四句连唱':lineText(+v);
  showSheet(`<div class="qeyebrow">${(v==='full'?'完整选段':'第 '+(+v+1)+' 句')+' · '+notes.length+' 拍'}</div>
   <h2 id="sheetTitle">${title(v)}</h2><p>${caption}</p>
   <div class="qchips">${[...new Set(notes.map(n=>n.key))].map(k=>'<span>'+words[k][0]+'</span>').join('')}</div>
   <h3>选择速度</h3><div class="qtempo">${speeds.map(([v,t,n])=>`<button data-speed="${v}" aria-pressed="${v===tempo.value}">${t} <b>${n}</b></button>`).join('')}</div>
   <p class="qnotice">${ready===0?'这句暂时只跟练，摄像头模式不计分。':ready===notes.length?'摄像头可为本关全部动作计分。':'摄像头可为 '+ready+' / '+notes.length+' 拍计分，其余动作只跟练。'}</p>
   <button class="qmainbtn" data-launch="cam">${icon('cam')} ${ready?'开始手语挑战':'开始摄像头跟练'}</button>
   <div class="pair"><button class="outline" data-launch="learn">分步教学</button></div>`);
 }
 function library(){
  let list=filter==='seen'?keys.filter(k=>state.seen.includes(k)):filter==='new'?keys.filter(k=>!state.seen.includes(k)):keys;
  main.innerHTML=`<div class="qtitle"><h1>手语图鉴</h1><span>看过 ${state.seen.length} / ${keys.length} 个</span></div>
   <div class="filters">${[['all','全部'],['new','未看过'],['seen','看过']].map(([k,t])=>`<button data-filter="${k}" aria-pressed="${filter===k}">${t}</button>`).join('')}</div>
   <section class="lexicon">${list.map(k=>`<button data-word="${k}"><img src="${words[k][2]}" alt=""><strong>${words[k][0]}</strong></button>`).join('')}</section>
   ${list.length?'':'<p class="qempty">'+(filter==='new'?'所有图解都看过了，试试记忆挑战吧。':'打开任意一张词卡，这里就会留下记录。')+'</p>'}
   <div class="pair"><button class="outline" data-go="source">图示来源</button><button class="outline" data-go="quiz">记忆挑战 ${icon('arrow')}</button></div>`;
 }
 function seeWord(k){
  const i=keys.indexOf(k),[t,d,img]=words[k];
  if(!state.seen.includes(k)){state.seen.push(k);save()}
  const meta=k==='wrist'?'手腕位置示意':['unknown','guess','scent'].includes(k)?'词典图解 · 歌词意译选词':'国家通用手语 · 词典图解';
  showSheet(`<div class="qeyebrow">${i+1} / ${keys.length}　${meta}</div><h2 id="sheetTitle">${t}</h2>
    <img class="qphoto" src="${img}" alt="${t}手语图解"><p>${d}</p>
    <div class="pair"><button class="outline" data-word="${keys[(i+keys.length-1)%keys.length]}">上一个</button>
    <button class="qmainbtn" data-word="${keys[(i+1)%keys.length]}">下一个 ${icon('arrow')}</button></div>`);
 }
 function newQuiz(){quiz={items:mix(keys).slice(0,5),at:0,hits:0};question()}
 function question(){
  const k=quiz.items[quiz.at];quiz.done=false;
  if(!k){
   record({mode:'quiz',hits:quiz.hits,total:5});
   showSheet(`${art('quiz','smallArt')}<h2 id="sheetTitle">答对了 ${quiz.hits} / 5 题</h2>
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
   if(!right&&b.dataset.answer===chosen)b.classList.add('wrong')
  }
  get('verdict').innerHTML=`<p><b>${right?'答对了！':'这是「'+words[k][0]+'」。'}</b>${words[k][1]}</p><button class="qmainbtn" data-go="next">${quiz.at===5?'查看成绩':'下一题'} ${icon('arrow')}</button>`;
  get('verdict').querySelector('button').focus();
 }
 function historyView(){
  const visibleRuns=state.runs.filter(r=>r.mode!=='tap');
  main.innerHTML=`<div class="qtitle"><h1>我的记录</h1><span>${canSave?'保存在此浏览器':'仅本次有效'}</span></div>
  <section class="summary">${[[state.runs.filter(r=>r.mode==='cam').length,'手语跟练'],[state.runs.filter(r=>r.mode==='quiz').length,'记忆挑战']].map(([n,k])=>'<div><strong>'+n+'</strong>'+k+'</div>').join('')}</section>
  <h2>最近练习</h2>
  ${visibleRuns.length?visibleRuns.map(r=>`<button class="logline" ${r.mode==='quiz'?'data-go="quiz"':'data-level="'+r.scope+'"'}>
  <span><strong>${r.mode==='quiz'?'记忆挑战':title(r.scope)}</strong>
  <small>${new Date(r.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} · ${r.mode==='quiz'?'看图认词':'手语'+' '+r.rate+'×'}</small></span>
  <b>${r.total?(r.mode==='quiz'?'答对 ':'动作 ')+r.hits+' / '+r.total:'仅跟练'}</b>${icon('chev')}</button>`).join(''):`<div class="qempty">${art('vinyl','smallArt')}<p>完成一关，就能在这里回顾成绩。</p><button class="qmainbtn" data-go="levels">开始闯关</button></div>`}
  <p class="qfoot">保留最近 100 次记录</p>`;
 }
 function help(){
  showSheet(`<div class="qeyebrow">SignQuest</div><h2 id="sheetTitle">怎么玩？</h2>
    <div class="steps"><b>1　选一句，先看动作</b><p>从「音乐闯关」选一关。初次练习建议用 0.6 倍速，点「分步教学」逐个看图。</p>
    <b>2　跟着节拍做手语</b><p>让双手和双肩入镜。提前看图准备，音符到圈时做动作。有模板的动作才计分，画面只在本机处理。</p>
    <b>3　随时回练</b><p>不开摄像头也能跟着图解做手语。想复习时，到练习室看图猜词。</p></div>
    <button class="qmainbtn" data-go="levels">去选关 ${icon('arrow')}</button>`);
 }
 const pages={home:splash,levels,library,history:historyView};
 function visit(to){
  stopPreview();if(sheet.open)sheet.close();
  page=to;filter='all';pages[to]();wrap.scrollTop=0;
  for(const t of tabs.children)t.setAttribute('aria-current',t.dataset.go===to?'page':'false');
  main.focus({preventScroll:true});
 }
 sheet.addEventListener('close',()=>{if(!sheet.open&&page==='library')library();if(!sheet.open&&page==='history')historyView()});
 sheet.addEventListener('click',e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
 get('qclose').onclick=()=>sheet.close();
 get('openBank').onclick=()=>{get('setClose').click();studio.open()};
 wrap.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {go,level,speed,launch,word,answer:ans,filter:f}=b.dataset;
  if(pages[go])return visit(go);
  if(go==='preview')return togglePreview(b);
  if(go==='help')return help();
  if(go==='source')return get('aboutLink').click();
  if(go==='quiz')return newQuiz();
  if(go==='next')return question();
  if(ans)return answer(ans);
  if(level)return selectLevel(level);
  if(f){filter=f;return library()}
  if(word)return seeWord(word);
  if(speed){
   state.speed=speed;tempo.value=speed;save();
   for(const el of body.querySelectorAll('[data-speed]'))el.setAttribute('aria-pressed',el===b);
  }
  if(launch){
   sheet.close();stopPreview();
   get(launch==='learn'?'btnPractice':'btnStart').click();
  }
 });
 splash();tabs.firstElementChild.setAttribute('aria-current','page');
 get('btnNextLevel').onclick=()=>{
  const next=Number(songs.value)+1;
  get('btnHome').click();selectLevel(next<4?String(next):'full');
 };
 return {record,home:()=>visit('levels')};
}
