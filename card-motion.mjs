// Unit step of a damped spring. Sample once so the compositor can play the
// curve without a requestAnimationFrame loop or a dependency on frame rate.
function spring(damping,frequency,duration){
 const w=frequency*Math.sqrt(1-damping*damping);
 return Array.from({length:41},(_,i)=>{
  const t=i*duration/40000;
  return i===40?1:1-Math.exp(-damping*frequency*t)*
    (Math.cos(w*t)+damping*frequency/w*Math.sin(w*t));
 });
}
const release=spring(.57,25,420),expand=spring(.73,21,440);
const easeOut='cubic-bezier(.2,.76,.24,1)';
const selector='.rack .album,.lexicon button,.practicegrid button,.logline,.qtempo button,.qtracks button,#recapCards button,.coachbar button';
const target=e=>e.target.closest?.(selector);
const visual=el=>el.querySelector('.destination')||el;

export function cardMotion({wrap,sheet,body,reduced}){
 const animations=new WeakMap();
 let held,source,opening,content,closing,dx=0,dy=0;
 function press(card,key){
  if(reduced()||!card||card.disabled||held)return;
  const el=visual(card);
  const depth=card.matches('.qtracks button,.logline') ? .018 : .045;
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
  const finish=!cancel && start<depth*.9 ? 48*(1-start/depth) : 0;
  const size=finish?depth:start;
  const frames=release.map((p,i)=>({scale:String(1-size*(1-p)),offset:(finish+i*420/40)/(finish+420)}));
  if(finish)frames.unshift({scale:String(1-start),offset:0,easing:easeOut});
  const up=el.animate(frames,{duration:420+finish});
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
  if(fresh){
   opening?.cancel();
   const r=source?.getBoundingClientRect();
   dx=r?(r.left+r.width/2-innerWidth/2)*.11:0;
   dy=r?(r.top+r.height/2-innerHeight/2)*.11:16;
   sheet.toggleAttribute('data-motion',!reduced());
   sheet.showModal();
  }
  if(reduced())return;
  if(fresh){
   opening=sheet.animate(expand.map((p,i)=>({
    transform:'translate('+dx*(1-p)+'px,'+dy*(1-p)+'px) scale('+(1-.105*(1-p))+')',
    opacity:1-Math.pow(1-Math.min(1,i/14),2)
   })),{duration:440});
  }else{
   content=body.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
    {duration:190,easing:easeOut});
  }
 }
 function dismiss(){
  if(!sheet.open||closing)return;
  if(reduced()){sheet.close();return}
  const {transform,opacity}=getComputedStyle(sheet);
  opening?.cancel();
  sheet.dataset.leaving='';
  closing=sheet.animate([{transform,opacity},{
   transform:'translate('+dx*.48+'px,'+dy*.48+'px) scale(.955)',opacity:0
  }],{duration:155,easing:'cubic-bezier(.4,0,.62,.5)',fill:'forwards'});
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

