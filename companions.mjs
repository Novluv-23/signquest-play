// Both 384px cutouts and the iris highlights come from the team's atlas.
const cast={
 star:{name:'星絮',eyes:[[144.5,207.5,20.6,25.7],[239.5,207.5,20.6,25.7]],light:'#e8e2db',shade:'#c4bcc3'},
 cloud:{name:'云团',eyes:[[143,211,18,24.7],[241,211,18,24.7]],light:'#eee8e4',shade:'#d4cfd3'}
};
let serial=0;
function performer(id){
 const a=cast[id],prefix='sq-eye'+(++serial),src='./signquest-atlas/cutouts/'+id+'/portrait.png';
 const ellipses=(pad=0)=>a.eyes.map(([cx,cy,rx,ry])=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx+pad}" ry="${ry+pad}"/>`).join('');
 return `<button type="button" data-friend="${id}" aria-label="和${a.name}打招呼" title="${a.name}">
  <span class="sq-jump"><span class="sq-body" aria-hidden="true"></span><span class="sq-tilt"><svg viewBox="0 0 384 384" aria-hidden="true">
   <defs>
    <linearGradient id="${prefix}-tone" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${a.light}"/><stop offset=".6" stop-color="${a.light}"/><stop offset="1" stop-color="${a.shade}"/></linearGradient>
    <clipPath id="${prefix}">${ellipses()}</clipPath>
   </defs>
   <image href="${src}" width="384" height="384"/>
   <g fill="url(#${prefix}-tone)">${ellipses(2)}</g>
   <g class="sq-look"><image href="${src}" width="384" height="384" clip-path="url(#${prefix})"/></g>
  </svg></span></span>
 </button>`;
}
const visible=new Set();
const observer=new IntersectionObserver(changes=>{
 for(const e of changes){
  if(e.isIntersecting&&e.target.isConnected)visible.add(e.target);
  else visible.delete(e.target);
 }
});
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const still=()=>motion.matches||document.documentElement.classList.contains('reduce');
const clamp=v=>Math.max(-1,Math.min(1,v));
let point,raf;
function gaze(){
 raf=0;
 if(document.hidden||still()||document.querySelector('dialog[open],.overlay:not([hidden])'))return;
 const poses=[];
 for(const pair of visible){
  for(const b of pair.children){
   const box=b.getBoundingClientRect();
   if(!box.width)continue;
   const x=point?clamp((point.x-box.left-box.width/2)/Math.max(160,innerWidth*.30)):0;
   const y=point?clamp((point.y-box.top-box.height/2)/Math.max(120,innerHeight*.32)):0;
   poses.push({b,x,y});
  }
 }
 for(const {b,x,y} of poses){
  b.querySelector('.sq-look').style.transform=`translate(${x*9}px,${y*9}px)`;
  b.querySelector('.sq-tilt').style.transform=`perspective(360px) rotateX(${-y*8}deg) rotateY(${x*12}deg) rotateZ(${x*5}deg)`;
 }
}
function aim(p){
 point=p;
 if(visible.size&&!raf)raf=requestAnimationFrame(gaze);
}
document.addEventListener('pointermove',e=>{if(e.isPrimary&&e.pointerType!=='touch')aim({x:e.clientX,y:e.clientY})},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>aim(null));
document.addEventListener('focusin',e=>{
 if(!e.target.matches?.('.album:focus-visible,.lexicon button:focus-visible'))return;
 const r=e.target.getBoundingClientRect();aim({x:r.left+r.width/2,y:r.top+r.height/2});
});
// One shoulder lift, two loose wrist swings, then lower back through the same poses.
const rise = Array.from({length:12},(_,i)=>i);
const swing = [11,12,13,15,17,18,19,19,18,17,15,13,12,11];
const frames = [...rise,...swing,...swing,...rise.slice().reverse()].map(i=>({
 backgroundPosition:`${i%5*25}% ${Math.floor(i/5)*100/3}%`, easing:'steps(1,end)'
}));
const waves=new WeakMap();
function wave(actor,delay=0,duration=1710){
 const body=actor.querySelector('.sq-body');
 if(!body||still()||!body.animate||waves.get(body)?.playState==='running')return;
 waves.set(body,body.animate(frames,{duration,delay}));
}
export function opening(veil){
 for(const [i,actor] of [...veil.querySelectorAll('.cast')].entries())wave(actor,300+i*184,2100-i*64);
}


function jump(b,big){
 const el=b.querySelector('.sq-jump'),s=b.dataset.friend==='star'?1:-1;
 el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
 el.animate([
  {transform:'none'},
  {transform:'translateY(4%) scale(1.05,.93)',offset:.14},
  {transform:`translateY(${big?'-9%':'-6%'}) rotate(${s*(big?-6:4)}deg)`,offset:.43},
  {transform:'translateY(0) scale(1.04,.96)',offset:.74},
  {transform:'translateY(-5%)',offset:.88},
  {transform:'none'}
 ],{duration:big?655:510,delay:big?0:125,easing:'ease-out'});
}
function celebrate(b){
 const colors=['#8952ee','#097aff','#fff','#00a891','#ff809c'];
 for(let i=0;i<9;i++){
  const dot=document.createElement('i'),angle=i*2*Math.PI/9;
  const r=b.clientWidth*(.68+(i%3)*.15),x=Math.cos(angle)*r,y=Math.sin(angle)*r;
  dot.className='sq-spark';dot.style.background=colors[i%colors.length];b.append(dot);
  dot.animate([{opacity:0,transform:'scale(.2)'},{offset:.38,opacity:1,transform:`translate(${x*.8}px,${y*.8}px) rotate(80deg) scale(1.25)`},
   {opacity:0,transform:`translate(${x}px,${y+14}px) rotate(190deg) scale(.3)`}],{duration:540+i*17,delay:45}).onfinish=()=>dot.remove();
 }
}
class Friends extends HTMLElement{
 connectedCallback(){
  if(!this.childElementCount){
   this.innerHTML=performer('star')+performer('cloud');
   for(const actor of this.children){
    actor.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')wave(actor)});
    actor.addEventListener('focus',()=>{if(actor.matches(':focus-visible'))wave(actor)});
   }
   this.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||this.busy)return;
    b.dataset.hello=b.dataset.friend==='star'?'嗨，我是星絮！':'我是云团！';
    this.busy=true;
    if(!still()){
     const partner=b.nextElementSibling||b.previousElementSibling;
     jump(b,true);jump(partner,false);celebrate(b);
     wave(b);wave(partner,165,1580);
    }
    setTimeout(()=>{delete b.dataset.hello;this.busy=false},1480);
   });
  }
  observer.observe(this);
 }
 disconnectedCallback(){observer.unobserve(this);visible.delete(this)}
}
customElements.define('sq-friends',Friends);
