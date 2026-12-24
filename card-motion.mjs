// Sample a damped spring once for use as transform keyframes.
function spring(damping,frequency,duration){
 const w=frequency*Math.sqrt(1-damping*damping);
 return Array.from({length:41},(_,i)=>{
  const t=i*duration/40000;
  return i===40?1:1-Math.exp(-damping*frequency*t)*
    (Math.cos(w*t)+damping*frequency/w*Math.sin(w*t));
 });
}
const release=spring(.49,23,460);
const duration=680;
// Let size bounce, but damp the travel more to avoid sliding past the centre.
const zoom=spring(.59,14,duration),travel=spring(.82,16,duration);
const pose=(x,y,k)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
// Keep the opening leg visible even when a cover or video takes a long frame
// to decode. Once the overshoot is visible the compositor finishes the tail.
function startPop(animation){
 animation.pause();
 let last,elapsed=0;
 function advance(now){
  if(animation.playState==='idle')return;
  if(last!==undefined)elapsed+=Math.min(40,now-last);
  last=now;
  animation.currentTime=elapsed;
  if(elapsed>=340 || document.hidden)animation.play();
  else requestAnimationFrame(advance);
 }
 requestAnimationFrame(advance);
}
const easeOut='cubic-bezier(.2,.76,.24,1)';
const selector='.rack .album,.lexicon button,.practicegrid button,.logline,.qtempo button,.qtracks button,#recapCards button,.coachbar button';
const target=e=>e.target.closest?.(selector);
const visual=el=>el.querySelector('.destination')||el;

export function cardMotion({wrap,sheet,body,reduced}){
 const animations=new WeakMap();
 let held,source,opening,content,closing,dx=0,dy=0,initial=1;
 function press(card,key){
  if(reduced()||!card||card.disabled||held)return;
  const el=visual(card);
  const depth=card.matches('.qtracks button,.logline') ? .032 : .075;
  const first=getComputedStyle(el).scale;
  animations.get(el)?.cancel();
  const down=el.animate([{scale:first==='none'?'1':first},{scale:String(1-depth)}],
   {duration:92,easing:easeOut,fill:'forwards'});
  held={card,el,key,depth,down};
 }
 function lift(cancel=false){
  if(!held)return;
  const {el,depth,down}=held;held=null;
  const start=1-(parseFloat(getComputedStyle(el).scale)||1);
  down.cancel();
  if(!el.isConnected||reduced())return;
  // A quick tap still reaches the pressure point. Never defer the click.
  const finish=!cancel && start<depth*.9 ? 65*(1-start/depth) : 0;
  const size=finish?depth:start;
  const frames=release.map((p,i)=>({scale:String(1-size*(1-p)),offset:(finish+i*460/40)/(finish+460)}));
  if(finish)frames.unshift({scale:String(1-start),offset:0,easing:easeOut});
  const up=el.animate(frames,{duration:460+finish});
  animations.set(el,up);
 }
 document.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0&&!e.ctrlKey&&!e.metaKey)press(target(e),e.pointerId);
 },true);
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{
  if(held?.key===e.pointerId)lift(type==='pointercancel');
 },true);
 window.addEventListener('blur',()=>lift(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lift(true)});
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const card=target(e);
  if(e.key==='Enter'||(e.key===' '&&card?.matches('button')))press(card,e.key);
 },true);
 document.addEventListener('keyup',e=>{if(held?.key===e.key)lift()},true);
 wrap.addEventListener('click',e=>{
  if(!sheet.open){
   source=target(e);
   // Keep the source through native capture and bubble listeners.
   setTimeout(()=>{source=null},0);
  }
  if(held&&held.card===target(e))lift();
 },true);

 function show(){
  const fresh=!sheet.open;
  closing?.cancel();closing=null;delete sheet.dataset.leaving;
  content?.cancel();
  if(!fresh){
   if(!reduced())content=body.animate([
    {opacity:.3,transform:'translateY(15px) scale(.94)'},
    {opacity:1,transform:'translateY(-2px) scale(1.012)',offset:.68},
    {opacity:1,transform:'none'}
   ],{duration:310,easing:easeOut});
   return;
  }
  opening?.cancel();
  // Measure before the native dialog moves focus and makes the page inert.
  const r=source && visual(source).getBoundingClientRect();
  const animate=!reduced();
  sheet.toggleAttribute('data-motion',animate);
  sheet.showModal();
  if(!animate)return;
  const end=sheet.getBoundingClientRect();
  dx=r?r.left+r.width/2-end.left-end.width/2:0;
  dy=r?r.top+r.height/2-end.top-end.height/2:Math.min(100,end.height*.2);
  initial=r?Math.max(.28,Math.min(.48,r.width/end.width)):.56;
  // Hold a small first frame while the browser paints the player and backdrop.
  // Native focus and controls are available immediately.
  opening=sheet.animate(zoom.map((z,i)=>({
   transform:pose(dx*(1-travel[i]),dy*(1-travel[i]),initial+(1-initial)*z),
   opacity:Math.min(1,.24+i*.15)
  })),{duration,delay:16,fill:'backwards'});
  startPop(opening);
 }
 function dismiss(){
  if(!sheet.open||closing)return;
  if(reduced()){sheet.close();return}
  const {transform,opacity}=getComputedStyle(sheet);
  opening?.cancel();
  sheet.dataset.leaving='';
  closing=sheet.animate([{transform,opacity},{
   transform:pose(dx,dy,initial),opacity:0
  }],{duration:215,easing:'cubic-bezier(.45,.06,.56,1)',fill:'forwards'});
  closing.onfinish=()=>{if(sheet.open)sheet.close();reset()};
 }
 function reset(){
  closing?.cancel();opening?.cancel();content?.cancel();
  closing=opening=content=null;
  delete sheet.dataset.leaving;
 }
 sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 sheet.addEventListener('close',()=>{if(!sheet.open)reset()});
 return {show,dismiss};
}

