// The instructor is visual only. The classifier never sees the selected sign.
const actorNames={star:'星絮',cloud:'云团'};
let choice='star',slow=false,angle=false;
try { if(localStorage.getItem('sq.coach')==='cloud') choice='cloud' } catch {}
export const actor=()=>choice;
export const actorName=()=>actorNames[choice];
export const poster=k=>new URL('./signquest-atlas/portraits/'+choice+'-'+k+'.jpg',import.meta.url).href;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pick=document.getElementById('coachChoice');
function syncActor(a){
 if(!Object.hasOwn(actorNames,a))return;
 choice=a;
 if(pick)pick.value=a;
 document.documentElement.dataset.coach=a;
 try{localStorage.setItem('sq.coach',a)}catch{}
 for(const img of document.querySelectorAll('img[data-pose]'))img.src=poster(img.dataset.pose);
 for(const b of document.querySelectorAll('[data-coach-pick]'))b.setAttribute('aria-pressed',String(b.dataset.coachPick===a));
}
syncActor(choice);
pick?.addEventListener('change',()=>setActor(pick.value));
document.addEventListener('error',e=>{
 const im=e.target;
 if(im?.matches?.('img[data-pose]')&&!im.dataset.tried){
  im.dataset.tried='1';
  const entry=window.SignQuestAtlas?.get(im.dataset.pose);
  if(entry)im.src=new URL(entry.diagram,window.SignQuestAtlas.root).href;
 }
},true);
export function setActor(a){
 syncActor(a);
 if(active)demonstrate(active.key,active.reduced,active.beat,active.next);
}
export function wordPlayer(host,key,reduced){
 const api=window.SignQuestAtlas;
 const player=api?.enhanceCard(host,key,{actor:choice,speed:slow?.5:1,view:angle?'angle':'main',paused:reduced});
 if(!player)return;
 const obs=new MutationObserver(()=>{
  syncActor(player.getAttribute('actor'));
  slow=player.getAttribute('speed')==='0.5';
  angle=player.getAttribute('view')==='angle';
 });
 obs.observe(player,{attributes:true,attributeFilter:['actor','speed','view']});
 const sheet=host.closest('dialog');
 const clean=()=>{obs.disconnect();player.remove();sheet?.removeEventListener('close',clean)};
 sheet?.addEventListener('close',clean);
 return clean;
}
let active,spare,held=false;
function release(v){
 if(!v)return;
 v.onloadeddata=v.onplaying=v.onerror=null;
 v.pause();v.removeAttribute('src');v.load();v.remove();
}
export function clearDemo(){
 release(active?.v);release(spare);active=spare=null;held=false;
}
function makeMovie(k){
 const v=document.createElement('video');
 v.defaultMuted=v.muted=v.playsInline=v.disablePictureInPicture=true;
 v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');
 v.src=new URL('./signquest-atlas/videos/'+choice+'/'+k+'.mp4',import.meta.url).href;
 v.dataset.clip=choice+'/'+k;
 return v;
}
function play(v){
 if(held||document.hidden||!v||active?.v!==v)return;
 v.play().catch(()=>{if(active?.v===v&&!held)v.classList.remove('playing')});
}
export function holdDemo(on){
 held=on;
 if(on)active?.v?.pause();else if(active?.v&&!active.finished)play(active.v);
}
export function demonstrate(key,reduced,beat=null,next=null){
 const img=document.getElementById('sign');
 const cap=document.getElementById('caption');
 img.dataset.pose=key;delete img.dataset.tried;img.src=poster(key);
 const cfg={key,reduced,beat,next};
 const w=window.SignQuestAtlas?.get(key);
 release(active?.v);
 const off=reduced||motion.matches||!w;
 const v=off?null:spare?.dataset.clip===choice+'/'+key?spare:makeMovie(key);
 if(spare!==v)release(spare);
 spare=null;
 const label=actorName()+'  ·  ';
 cap.textContent=label+(off?'动作定格':beat?'节拍示范':'动作示范');
 active={...cfg,v,finished:false};
 if(!v)return;
 if(next&&next!==key)spare=makeMovie(next);
 v.className='sq-coach';v.loop=!beat;
 v.onerror=()=>{if(active?.v===v){v.classList.remove('playing');cap.textContent=label+'动作定格'}};
 v.onplaying=()=>{if(active?.v===v&&!held)v.classList.add('playing')};
 img.after(v);
 if(!beat){play(v);return}
 // Use only the movement interval of the silent clip, without the idle tail.
 const from=w.steps[0].stop*.55/24,to=w.steps.at(-1).stop/24;
 const span=Math.max(.25,beat.end-beat.start);
 Object.assign(active,{from,to,span,speed:Math.min(4,(to-from)*beat.rate/(span*.94))});
 v.onloadeddata=()=>{if(active?.v===v)tickDemo(active.time??beat.start,true)};
 if(v.readyState>=2)v.onloadeddata();
}
export function tickDemo(time,initial=false){
 const a=active;
 if(!a?.beat||!a.v||held)return;
 a.time=time;
 const v=a.v;if(v.readyState<2||a.finished||v.seeking)return;
 const progress=Math.max(0,Math.min(1,(time-a.beat.start)/(a.span*.94)));
 const target=a.from+progress*(a.to-a.from);
 if(initial||Math.abs(v.currentTime-target)>.28)v.currentTime=target;
 if(v.currentTime>=a.to||progress>=1){
  a.finished=true;v.pause();v.currentTime=a.to;v.classList.add('playing');return;
 }
 if(v.playbackRate!==a.speed)v.playbackRate=a.speed;
 if(v.paused)play(v);
}
export function replayDemo(){
 if(!active||active.beat||held)return;
 if(active.v){active.v.currentTime=0;play(active.v)}
 else if(window.SignQuestAtlas){
  const v=makeMovie(active.key);active.v=v;v.className='sq-coach';
  document.getElementById('sign').after(v);v.onplaying=()=>v.classList.add('playing');play(v);
 }
}
export function recapMotion(image,k,reduce){
 if(reduce||motion.matches)return;
 const v=makeMovie(k);v.className='recap-clip';v.loop=true;
 v.onplaying=()=>v.classList.add('playing');image.after(v);
 v.play().catch(()=>release(v));
}
export function stopRecap(){document.querySelectorAll('.recap-clip').forEach(release)}
window.addEventListener('pagehide',()=>{clearDemo();stopRecap()});

