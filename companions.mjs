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
  <span class="sq-jump"><span class="sq-body" aria-hidden="true"></span><span class="sq-joint"><span class="sq-tilt"><svg viewBox="0 0 384 384" aria-hidden="true">
   <defs>
    <linearGradient id="${prefix}-tone" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${a.light}"/><stop offset=".6" stop-color="${a.light}"/><stop offset="1" stop-color="${a.shade}"/></linearGradient>
    <clipPath id="${prefix}">${ellipses()}</clipPath>
   </defs>
   <image href="${src}" width="384" height="384"/>
   <g fill="url(#${prefix}-tone)">${ellipses(2)}</g>
   <g class="sq-blink"><g class="sq-look"><image href="${src}" width="384" height="384" clip-path="url(#${prefix})"/></g></g>
  </svg></span></span></span>
 </button>`;
}

// The rig's neck anchor (x, y, roll) and takeoff height follow the body in each tile.
const joints=[[0.000,0.000,0.00,0.00],
[-0.003,0.027,0.10,0.00],
[-0.013,0.087,0.48,0.00],
[-0.024,0.147,0.89,0.00],
[-0.019,0.183,0.91,0.00],
[0.013,0.189,0.17,0.00],
[0.067,0.185,-1.22,0.00],
[0.122,0.170,-2.49,0.00],
[0.148,0.143,-2.65,0.00],
[0.127,0.105,-1.00,0.00],
[0.061,0.067,2.31,0.00],
[-0.024,0.035,6.22,0.00],
[-0.087,0.010,9.21,0.00],
[-0.104,0.003,10.31,0.00],
[-0.069,0.016,9.24,0.00],
[0.008,0.045,6.42,0.00],
[0.103,0.082,2.91,0.00],
[0.185,0.114,-0.11,0.00],
[0.226,0.131,-1.63,0.00],
[0.213,0.126,-1.15,0.00],
[0.150,0.101,1.18,0.00],
[0.058,0.065,4.57,0.00],
[-0.032,0.030,7.90,0.00],
[-0.090,0.008,10.08,0.00],
[-0.099,0.005,10.33,0.00],
[-0.055,0.022,8.50,0.00],
[0.025,0.053,5.15,0.00],
[0.115,0.089,1.35,0.00],
[0.184,0.119,-1.74,0.00],
[0.205,0.129,-3.15,0.00],
[0.166,0.113,-2.39,0.00],
[0.086,0.077,-0.11,0.00],
[0.001,0.038,2.39,0.00],
[-0.057,0.009,3.90,0.00],
[-0.073,-0.003,3.91,0.00],
[-0.055,-0.002,2.74,0.00],
[-0.024,0.005,1.21,0.00],
[-0.000,0.009,0.11,0.00],
[0.007,0.008,-0.25,0.00],
[0.003,0.003,-0.12,0.00],
[0.000,0.000,0.00,0.00],
[0.000,0.000,0.00,0.00],
[-0.000,0.001,-0.04,0.00],
[-0.001,0.003,-0.14,0.00],
[-0.001,0.006,-0.31,0.00],
[-0.002,0.010,-0.53,0.00],
[-0.003,0.015,-0.80,0.00],
[-0.004,0.020,-1.11,0.00],
[-0.006,0.027,-1.46,0.00],
[-0.007,0.034,-1.84,0.00],
[-0.008,0.042,-2.24,0.00],
[-0.010,0.049,-2.66,0.00],
[-0.012,0.058,-3.08,0.00],
[-0.013,0.066,-3.52,0.00],
[-0.015,0.074,-3.94,0.00],
[-0.017,0.082,-4.36,0.00],
[-0.018,0.090,-4.76,0.00],
[-0.020,0.098,-5.14,0.00],
[-0.021,0.105,-5.49,0.00],
[-0.022,0.111,-5.80,0.00],
[-0.023,0.116,-6.07,0.00],
[-0.024,0.121,-6.29,0.00],
[-0.025,0.124,-6.46,0.00],
[-0.025,0.126,-6.56,0.00],
[-0.025,0.127,-6.60,0.00],
[0.000,0.000,0.00,0.00],
[0.019,0.009,1.78,0.00],
[0.037,0.033,3.48,0.00],
[0.053,0.069,5.06,0.00],
[0.068,0.112,6.43,0.00],
[0.080,0.155,7.57,0.00],
[0.089,0.191,8.41,0.00],
[0.094,0.215,8.93,0.00],
[0.096,0.224,9.10,0.00],
[0.094,0.215,8.93,0.00],
[0.089,0.191,8.41,0.00],
[0.080,0.155,7.57,0.00],
[0.068,0.112,6.43,0.00],
[0.053,0.069,5.06,0.00],
[0.037,0.033,3.48,0.00],
[0.019,0.009,1.78,0.00],
[0.000,0.000,0.00,0.00],
[-0.019,0.009,-1.78,0.00],
[-0.037,0.033,-3.48,0.00],
[-0.053,0.069,-5.06,0.00],
[-0.068,0.112,-6.43,0.00],
[-0.080,0.155,-7.57,0.00],
[-0.089,0.191,-8.41,0.00],
[-0.094,0.215,-8.93,0.00],
[-0.096,0.224,-9.10,0.00],
[-0.094,0.215,-8.93,0.00],
[-0.089,0.191,-8.41,0.00],
[-0.080,0.155,-7.57,0.00],
[-0.068,0.112,-6.43,0.00],
[-0.053,0.069,-5.06,0.00],
[-0.037,0.033,-3.48,0.00],
[-0.019,0.009,-1.78,0.00],
[0.000,0.000,0.00,0.00],
[-0.001,0.007,-0.13,0.00],
[-0.005,0.031,-0.46,0.00],
[-0.009,0.064,-0.92,0.00],
[-0.014,0.083,-1.43,0.00],
[-0.019,0.085,-1.91,0.00],
[-0.023,0.089,-2.29,0.00],
[-0.025,0.114,-2.49,0.00],
[-0.025,0.151,-2.50,0.00],
[-0.025,0.175,-2.50,0.00],
[-0.025,0.169,-2.50,0.00],
[-0.025,0.137,-2.50,0.00],
[-0.025,0.105,-2.50,0.00],
[-0.025,0.099,-2.50,0.00],
[-0.025,0.123,-2.50,0.00],
[-0.025,0.159,-2.50,0.00],
[-0.025,0.177,-2.50,0.00],
[-0.025,0.163,-2.50,0.00],
[-0.025,0.128,-2.50,0.00],
[-0.025,0.100,-2.50,0.00],
[-0.025,0.102,-2.49,0.00],
[-0.023,0.121,-2.29,0.00],
[-0.019,0.127,-1.91,0.00],
[-0.014,0.101,-1.43,0.00],
[-0.009,0.057,-0.92,0.00],
[-0.005,0.022,-0.46,0.00],
[-0.001,0.005,-0.13,0.00],
[0.000,0.000,0.00,0.00],
[0.000,0.000,0.00,0.00],
[0.000,0.042,0.00,0.00],
[0.000,0.146,0.00,0.00],
[0.000,0.274,0.00,0.00],
[0.000,0.392,0.00,0.00],
[-0.008,0.463,0.21,0.00],
[-0.038,0.452,0.97,0.00],
[-0.083,0.361,2.15,0.00],
[-0.138,0.230,3.57,0.00],
[-0.197,0.104,5.08,0.32],
[-0.252,0.027,6.52,1.29],
[-0.299,0.025,7.72,2.62],
[-0.330,0.036,8.54,4.06],
[-0.340,0.045,8.80,5.34],
[-0.340,0.050,8.80,6.20],
[-0.340,0.051,8.80,6.40],
[-0.340,0.051,8.80,6.40],
[-0.340,0.048,8.80,5.96],
[-0.331,0.042,8.55,4.98],
[-0.301,0.032,7.79,3.69],
[-0.257,0.033,6.65,2.31],
[-0.204,0.098,5.27,1.08],
[-0.148,0.196,3.81,0.24],
[-0.093,0.279,2.41,0.00],
[-0.047,0.299,1.21,0.00],
[-0.014,0.268,0.36,0.00],
[-0.000,0.210,0.00,0.00],
[0.000,0.140,0.00,0.00],
[0.000,0.072,0.00,0.00],
[0.000,0.020,0.00,0.00],
[0.000,0.000,0.00,0.00],
[0.000,0.000,0.00,0.00],
[0.001,0.002,-0.11,0.00],
[0.005,0.008,-0.43,0.00],
[0.011,0.018,-0.92,0.00],
[0.019,0.030,-1.58,0.00],
[0.028,0.045,-2.36,0.00],
[0.039,0.063,-3.26,0.00],
[0.051,0.082,-4.24,0.00],
[0.063,0.103,-5.28,0.00],
[0.076,0.125,-6.36,0.00],
[0.089,0.148,-7.44,0.00],
[0.101,0.170,-8.52,0.00],
[0.114,0.192,-9.56,0.00],
[0.125,0.214,-10.54,0.00],
[0.136,0.233,-11.44,0.00],
[0.145,0.250,-12.22,0.00],
[0.153,0.265,-12.88,0.00],
[0.159,0.276,-13.37,0.00],
[0.162,0.283,-13.69,0.00],
[0.164,0.286,-13.80,0.00],
[0.000,0.000,0.00,0.00],
[0.000,0.002,0.00,0.00],
[0.000,0.010,0.00,0.00],
[0.000,0.021,0.00,0.00],
[0.000,0.035,0.00,0.00],
[0.000,0.053,0.00,0.00],
[0.000,0.073,0.00,0.00],
[0.000,0.095,0.00,0.00],
[0.000,0.119,0.00,0.00],
[0.000,0.143,0.00,0.00],
[0.000,0.167,0.00,0.00],
[0.000,0.191,0.00,0.00],
[0.000,0.215,0.00,0.00],
[0.000,0.237,0.00,0.00],
[0.000,0.257,0.00,0.00],
[0.000,0.275,0.00,0.00],
[0.000,0.289,0.00,0.00],
[0.000,0.300,0.00,0.00],
[0.000,0.308,0.00,0.00],
[0.000,0.310,0.00,0.00],
];
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const still=()=>motion.matches||document.documentElement.classList.contains('reduce');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const groups=new Set();
const companion=()=>document.documentElement.dataset.coach==='cloud'?'star':'cloud';
const outfits=new Map();
function outfit(id){
 if(!outfits.has(id)){
  const sprite=new Image();
  sprite.src='./cast-'+id+'.webp?v=12';
  outfits.set(id,sprite.decode().then(()=>sprite).catch(e=>{outfits.delete(id);throw e}));
 }
 return outfits.get(id);
}
// A fresh SVG instance can still be loading its linked PNG when a dialog opens.
function ready(img){
 if(typeof img.decode==='function')return img.decode();
 return new Promise((resolve,reject)=>{
  img.addEventListener('load',resolve,{once:true});
  img.addEventListener('error',reject,{once:true});
 });
}
const mirror=u=>1-Math.abs(1-u*2);
const moves={
 wave:{ms:1170,frame:u=>40*u},
 five:{ms:815,frame:u=>41+23*clamp(mirror(u)/.88)},
 dance:{ms:950,frame:u=>65+Math.min(31,u*32)},
 clap:{ms:835,frame:u=>97+27*u},
 hop:{ms:770,frame:u=>125+30*u},
 tip:{ms:850,frame:u=>156+19*mirror(u)},
 nod:{ms:540,frame:u=>176+19*mirror(u)}
};
const mutedScenes=new Set(['play','pause','quiz','settings','pace','about','help']);
let pointer=null,lookFrame=0;
function direct(){
 lookFrame=0;
 for(const group of groups){
  if(!group.awake||group.scene==='play'||group.scene==='pause')continue;
  for(const a of group.actors){
   const b=a.el.getBoundingClientRect();
   const x=pointer?clamp((pointer.x-b.x-b.width/2)/Math.max(150,innerWidth*.29),-1):0;
   const y=pointer?clamp((pointer.y-b.y-b.height*.3)/Math.max(100,innerHeight*.34),-1):0;
   if(group.dataset.act==='five'||group.lead&&a.id!==group.lead)a.look(-a.side,.15);
   else a.look(x,y);
  }
 }
}
function aim(point){
 pointer=point;
 if(!lookFrame&&[...groups].some(g=>g.awake))lookFrame=requestAnimationFrame(direct);
}
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')aim({x:e.clientX,y:e.clientY})},{passive:true});
document.addEventListener('pointerleave',()=>aim(null));
document.addEventListener('focusin',e=>{
 if(!e.target.matches(':focus-visible'))return;
 const r=e.target.getBoundingClientRect();aim({x:r.x+r.width/2,y:r.y+r.height/2});
});
function actor(el){
 const id=el.dataset.friend,side=id==='star'?-1:1;
 const body=el.querySelector('.sq-body'),joint=el.querySelector('.sq-joint');
 const jump=el.querySelector('.sq-jump'),face=el.querySelector('.sq-tilt'),eyes=el.querySelector('.sq-look');
 let tile=-1;
 return {el,id,side,
  look(x,y){
   eyes.style.transform=`translate(${x*11}px,${y*6}px)`;
   face.style.transform=`perspective(240px) translate(${x*3}%,${y*1.3}%) rotateY(${x*18}deg) rotateX(${-y*12}deg) rotate(${x*3.2}deg)`;
  },
  pose(frame,move,u){
   const i=Math.floor(frame),nearest=Math.round(frame);
   if(tile!==nearest){
    tile=nearest;
    body.style.backgroundPosition=`${(tile%14)*100/13}% ${Math.floor(tile/14)*100/13}%`;
   }
   const next=joints[i+1]||joints[i];
   const [x,y,r,h]=joints[i].map((v,k)=>v+(next[k]-v)*(frame-i));
   // In a bow the chin trails the knees. At contact the two heads tilt out of the way.
   const chin=move==='nod'?Math.sin(Math.PI*u)**2:0;
   const tip=move==='five'?Math.sin(Math.PI*u)**2:0;
   joint.style.transform=`translate(${side*(x*100/9.3+1.6*tip)}%,${y*100/9.3+1.65*chin}%) rotate(${-side*r}deg)`;
   face.style.rotate=`x ${-20*chin}deg`;
   jump.style.transform=`translateY(${-h}%)`;
  }
 };
}
class Friends extends HTMLElement{
 connectedCallback(){
  this.scene=this.getAttribute('scene')||(this.closest('.artboard')?'home':this.closest('.rack-title')?'grid':
   this.closest('.sq-cameraFrame')?'setup':this.closest('#sReady')?'ready':this.closest('#sResults')?'results':'history');
  const solo=this.scene==='play'?companion():this.getAttribute('solo');
  this.removeAttribute('data-ready');
  this.innerHTML=(solo?[solo]:['star','cloud']).map(performer).join('');
  this.actors=[...this.children].map(actor);
  this.round=0;
  for(const a of this.actors){
   if(this.scene==='play'){
    a.el.tabIndex=-1;this.setAttribute('aria-hidden','true');
   }else{
    a.el.addEventListener('pointerenter',e=>{
     if(e.pointerType!=='touch'&&!this.dataset.act&&this.scene!=='pause')this.react('tip',a.id);
    });
    a.el.addEventListener('click',()=>{
     if(this.scene==='pause')return this.react('nod');
     if(this.scene==='pace')return this.react('dance',null,Number(document.querySelector('#tempo').value)||1);
     if(this.actors.length===2&&!['home','setup','library'].includes(this.scene))return this.react('five');
     this.react(this.round++%2?'hop':'wave',a.id);
    });
   }
  }
  groups.add(this);
  const actors=this.actors;
  Promise.all([...actors.map(a=>outfit(a.id)),...[...this.querySelectorAll('svg image')].map(ready)])
   .then(()=>{
    if(this.isConnected&&this.actors===actors){this.setAttribute('data-ready','');requestSync()}
   }).catch(()=>{ /* Keep the reserved space if either asset is unavailable. */ });
 }
 disconnectedCallback(){this.stop();groups.delete(this)}
 stop(){
  cancelAnimationFrame(this.frame);clearTimeout(this.timer);this.awake=false;
  this.current=this.next=null;this.lead=null;delete this.dataset.act;
  for(const a of this.actors){a.pose(0);a.look(0,0)}
  this.querySelector('.sq-spark')?.remove();
 }
 start(){
  this.awake=true;aim(pointer);
  if(this.pending){
   const {name,lead,speed}=this.pending;this.pending=null;
   return this.react(name,lead,speed);
  }
  if(this.entered&&['home','grid','history','library','results'].includes(this.scene))return this.rest();
  this.entered=true;
  switch(this.scene){
   case 'home':this.react('wave','star');break;
   case 'grid':this.react('dance');break;
   case 'library':this.react('wave',document.querySelector('[data-coach-pick][aria-pressed=true]')?.dataset.coachPick||'star');break;
   case 'history':this.react('clap');break;
   case 'setup':this.react('tip','cloud');break;
   case 'listen':this.react('dance');break;
   case 'ready':case 'done':this.react('five');break;
   case 'results':this.react('hop','star');break;
   case 'about':case 'help':this.react('wave');break;
   case 'pace':case 'settings':this.react('nod');break;
  }
 }
 rest(){
  clearTimeout(this.timer);
  if(!this.awake||mutedScenes.has(this.scene))return;
  const wait=this.scene==='home'?6800:3700;
  this.timer=setTimeout(()=>{
   const id=this.actors[this.round++%this.actors.length].id;
   this.react(['listen','grid'].includes(this.scene)?'dance':this.round%2?'tip':'nod',id);
  },wait+Math.random()*2200);
 }
 react(name,lead=null,speed=1){
  if(still()||this.closest('[hidden],[inert]'))return;
  if(!this.awake){if(this.scene!=='play')this.pending={name,lead,speed};return}
  clearTimeout(this.timer);
  if(this.current){
   // Return through the existing frames. Rapid inputs only keep the latest response.
   this.next={name,lead,speed};return;
  }
  this.dataset.act=name;this.lead=lead;aim(pointer);
  const parts=this.actors.map(a=>{
   const second=lead&&a.id!==lead;
   const move=second?(name==='hop'?'clap':'nod'):name;
   const offset=name==='five'?0:second?155:!lead&&a.side===1&&this.actors.length>1?108:0;
   return {a,move,offset,ms:moves[move].ms/speed};
  });
  const duration=Math.max(...parts.map(p=>p.ms+p.offset));
  let elapsed=0,last=performance.now(),hit=false;
  this.current=name;
  const animate=now=>{
   const delta=clamp(now-last,0,64);last=now;
   if(this.next&&elapsed<duration*.29&&name!=='dance')elapsed=Math.max(0,elapsed-delta*1.85);
   else elapsed+=delta*(this.next?2.15:1);
   for(const {a,move,offset,ms} of parts){
    const u=clamp((elapsed-offset)/ms);
    a.pose(u<=0||u>=1?0:moves[move].frame(u),move,u);
   }
   if(name==='five'&&!hit&&elapsed>=duration*.44){
    hit=true;
    const spark=document.createElement('i');spark.className='sq-spark';this.append(spark);
    spark.addEventListener('animationend',()=>spark.remove(),{once:true});
   }
   if(elapsed<duration&&!(this.next&&elapsed===0))this.frame=requestAnimationFrame(animate);
   else{
    this.current=null;this.lead=null;delete this.dataset.act;
    const next=this.next;this.next=null;
    if(next)this.react(next.name,next.lead,next.speed);
    else{aim(pointer);this.rest()}
   }
  };
  this.frame=requestAnimationFrame(animate);
 }
}
let scheduled=0;
function requestSync(){
 if(!scheduled)scheduled=requestAnimationFrame(()=>{
  scheduled=0;
  const modal=['#ovAbout','#ovSettings','#ovPause'].map(s=>document.querySelector(s+':not([hidden])')).find(Boolean)||document.querySelector('#sheet[open]');
  const running=!still()&&!document.hidden&&!document.getElementById('curtain');
  for(const group of groups){
   if(group.scene==='play'&&group.actors[0].id!==companion()){
    group.replaceWith(group.cloneNode(false));continue;
   }
   const active=running&&group.hasAttribute('data-ready')&&(!modal||modal.contains(group))&&!group.closest('[hidden],[inert]')&&group.getClientRects().length>0;
   if(active&&!group.awake)group.start();
   if(!active&&group.awake)group.stop();
  }
 });
}
const observer=new MutationObserver(requestSync);
observer.observe(document.body,{childList:true});
observer.observe(document.getElementById('app'),{subtree:true,attributes:true,attributeFilter:['inert','hidden','open']});
observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-coach']});
motion.addEventListener('change',requestSync);
addEventListener('resize',requestSync);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){for(const g of groups)g.stop()}else requestSync();
});
let lastAttention=0;
function attention(e){
 const target=e.target.closest('.album,[data-word],.logline,[data-filter],[data-coach-pick],#btnNoCam,#btnAllow');
 if(!target||(e.relatedTarget instanceof Node&&target.contains(e.relatedTarget))||performance.now()-lastAttention<450)return;
 for(const g of groups){
  if(!g.awake||g.current||!['grid','library','history','setup'].includes(g.scene))continue;
  const b=target.getBoundingClientRect(),x=b.left+b.width/2;
  const side=target.dataset.coachPick||(x<innerWidth/2?'star':'cloud');
  g.react(g.scene==='grid'?'tip':'nod',side);lastAttention=performance.now();
 }
}
document.addEventListener('pointerover',attention);
document.addEventListener('focusin',attention);
document.addEventListener('input',e=>{
 if(e.target.matches('#ovSettings input[type=range]')){
  const g=document.querySelector('#ovSettings sq-friends');
  if(g?.awake&&!g.current)g.react('dance');
 }
});
customElements.define('sq-friends',Friends);
