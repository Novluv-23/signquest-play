// Separate preview transport: the challenge keeps its own unmodified audio clock.
import {icon} from './icons.mjs?v=06';
export function makeTransport(main,music,settings){
 const audio=music.cloneNode();audio.removeAttribute('id');audio.preload='none';
 let context,analyser,bands,frame,session=0,energy=0,last=0;
 function meter(t){
  if(audio.paused||audio.ended)return;
  frame=requestAnimationFrame(meter);
  if(t-last<32)return;
  last=t;
  analyser?.getByteFrequencyData(bands);
  let avg=0;
  for(let i=1;i<=9;i++)avg+=bands?.[i]||0;
  energy+=(avg/2295-energy)*.32;
  const progress=audio.duration?audio.currentTime/audio.duration:0;
  const label=main.querySelector('.elapsed');
  if(label)label.textContent='0:'+String(Math.floor(audio.currentTime)).padStart(2,'0');
  if(!settings.reduce){
   main.style.setProperty('--energy',energy.toFixed(3));
   main.querySelectorAll('.eqBar').forEach((bar,i)=>bar.style.transform='scaleY('+(.12+(bands?.[1+Math.floor(i**1.35)]||0)/290)+')');
  }
  main.style.setProperty('--elapsed',progress*100+'%');
 }
 function button(playing){
  for(const b of main.querySelectorAll('[data-go=preview]')){
   b.setAttribute('aria-pressed',playing);
   b.innerHTML=icon(playing?'pause':'listen')+(playing?'暂停试听':b.dataset.label||'试听');
  }
  main.classList.toggle('listening',playing);
 }
 function stop(){
  session++;audio.pause();cancelAnimationFrame(frame);button(false);
  if(audio.readyState)audio.currentTime=0;
  main.style.removeProperty('--energy');main.style.removeProperty('--elapsed');
  const clock=main.querySelector('.elapsed');if(clock)clock.textContent='0:00';
  main.querySelectorAll('.eqBar').forEach(b=>b.style.removeProperty('transform'));
 }
 function toggle(btn){
  if(!audio.paused){session++;audio.pause();cancelAnimationFrame(frame);button(false);return}
  const id=++session;
  audio.volume=settings.musicVol;
  try{
   if(!context){
    context=new AudioContext();analyser=context.createAnalyser();analyser.fftSize=512;
    bands=new Uint8Array(analyser.frequencyBinCount);
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
   }
   context.resume().catch(()=>{});
  }catch{}
  audio.play().then(()=>{
   if(id!==session)return;
   button(true);frame=requestAnimationFrame(meter);
  }).catch(()=>{if(id===session){stop();btn.textContent='重新试听'}});
 }
 audio.addEventListener('ended',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 return {stop,toggle};
}
export function waveform(){
 return `<div class="frequency" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i class="eqBar" style="--amplitude:${(.14+.72*Math.abs(Math.cos(i*.47)*Math.sin(i*1.26))).toFixed(3)}"></i>`).join('')}</div>`;
}
