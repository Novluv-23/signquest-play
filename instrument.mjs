import {icon} from './icons.mjs';
import {tracks as albums,time} from './catalog.mjs';
// The game owns a separate media element and clock. No preview can change its timing.
export function makeTransport(wrap,music,settings,update){
 let audio,context,analyser,bands,frame,token=0,playing=false,energy=0,last=0,index=-1;
 const posters=new Map();
 let pendingSeek=null;
 const fluid=()=>!settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function bind(idx){
   if(!posters.has(idx)){
    const a=albums[idx], player=a.audio?new Audio():music.cloneNode();
    player.preload='none';player.removeAttribute('id');
    if(a.audio)player.src=a.audio;
    player.addEventListener('ended',()=>{if(player===audio)stop()});
    player.addEventListener('loadedmetadata',()=>{
      if(player!==audio)return;
      if(pendingSeek!=null)seekTo(pendingSeek);
      display();
    });
    posters.set(idx,{player});
   }
   const entry=posters.get(idx);
   audio=entry.player;index=idx;
   if(albums[idx].online)return;
   try{
    if(!context){
     context=new AudioContext();
     analyser=context.createAnalyser();analyser.fftSize=512;
     bands=new Uint8Array(analyser.frequencyBinCount);
     analyser.connect(context.destination);
    }
    if(!entry.src){entry.src=context.createMediaElementSource(audio);entry.src.connect(analyser)}
    context.resume().catch(()=>{});
   }catch{}
 }
 function display(){
   const a=albums[index]||albums[0],start=a.start||0,end=a.end||audio?.duration||0;
   const head=Math.max(0,(audio?.currentTime||0)-start);
   const progress=end>start?Math.min(1,head/(end-start)):0;
   const clock=wrap.querySelector('.elapsed'),dur=wrap.querySelector('.length'),seek=wrap.querySelector('.seek');
   if(clock)clock.textContent=time(head);if(dur&&end)dur.textContent=time(end-start);
   if(seek){seek.value=Math.round(progress*1000);seek.style.setProperty('--pct',100*progress+'%')}
   if(playing&&audio?.currentTime>=end&&end>0){stop();return}
   update({playing,progress,energy});
 }
 function meter(t){
  if(!playing)return;
  frame=requestAnimationFrame(meter);
  if(t-last<31)return;
  last=t;analyser?.getByteFrequencyData(bands);
  let avg=0;for(let i=1;i<=9;i++)avg+=bands?.[i]||0;
  energy+=(avg/2295-energy)*.32;
  if(fluid()){
   const online=albums[index]?.online;
   // Platform streams stay on native audio. Animate the elapsed position rather than sampling a cross-origin media stream.
   wrap.querySelectorAll('.eqBar').forEach((bar,i)=>{
    if(online){
     const pos=audio.duration?audio.currentTime/audio.duration:0;
     bar.style.opacity=i/42<=pos?'1':'.26';
    }else bar.style.transform='scaleY('+(.13+(bands?.[1+Math.floor(i**1.32)]||0)/304)+')';
   });
  }
  display();
 }
 function button(active){
  playing=active;
  for(const b of wrap.querySelectorAll('[data-go=preview]')){
   const on=active&&Number(b.dataset.track||0)===index;
   b.setAttribute('aria-pressed',on);
   b.innerHTML=icon(on?'pause':b.dataset.label?'listen':'play')+'<span>'+(on?'暂停试听':b.dataset.label||'试听')+'</span>';
  }
  wrap.classList.toggle('listening',active);
 }
 function pause(){
  token++;audio?.pause();cancelAnimationFrame(frame);button(false);
  wrap.querySelectorAll('.eqBar').forEach(b=>b.style.removeProperty('transform'));
  update({playing:false,progress:0,energy:0});
 }
 function stop(){
  pause();if(audio&&audio.readyState)audio.currentTime=albums[index]?.start||0;
  pendingSeek=null;
  const seek=wrap.querySelector('.seek');
  if(seek&&Number(seek.dataset.track)===index){seek.value=0;seek.style.setProperty('--pct','0%');wrap.querySelector('.elapsed').textContent='0:00'}
  wrap.querySelectorAll('.eqBar').forEach(b=>b.style.removeProperty('opacity'));
  energy=0;audio=null;index=-1;
 }
 function toggle(btn){
  const id=Number(btn.dataset.track||0),a=albums[id];
  if(id===index&&playing){pause();return}
  if(id!==index){stop();bind(id);audio.currentTime=a.start||0}
  else context?.resume().catch(()=>{});
  const session=++token;
  audio.volume=settings.musicVol;
  const net=wrap.querySelector('#netState');
  if(net)net.textContent=a.online?'正在连接…':'本地试听';
  button(true);
  audio.play().then(()=>{
   if(session!==token)return;
   if(net)net.textContent=a.online?'联网试听':'本地试听';
   frame=requestAnimationFrame(meter);
  }).catch(()=>{if(session===token){stop();btn.textContent='重新试听';const err=wrap.querySelector('#netState');if(err)err.textContent='试听暂不可用，可打开上方 Apple Music'}});
 }
 function seekTo(frac){
  const a=albums[index],start=a.start||0;
  if(!a.end&&!Number.isFinite(audio.duration)){pendingSeek=frac;return}
  pendingSeek=null;audio.currentTime=start+((a.end||audio.duration)-start)*frac;display()
 }
 wrap.addEventListener('input',e=>{
  if(!e.target.matches('.seek'))return;
  const id=Number(e.target.dataset.track),frac=e.target.value/1000;
  if(id!==index){stop();bind(id);audio.preload='metadata'}
  seekTo(frac);
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 return {stop,toggle};
}
export function waveform(){
 return `<div class="frequency" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i class="eqBar" style="--amplitude:${(.16+.82*Math.abs(Math.cos(i*.47)*Math.sin(i*1.26))).toFixed(3)}"></i>`).join('')}</div>`;
}

