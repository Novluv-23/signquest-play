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
   <g class="sq-look"><image href="${src}" width="384" height="384" clip-path="url(#${prefix})"/></g>
  </svg></span></span></span>
 </button>`;
}
const visible=new Set();
const observer=new IntersectionObserver(changes=>{
 for(const e of changes){
  if(e.isIntersecting&&e.target.isConnected){visible.add(e.target);plan(e.target,1150)}
  else{visible.delete(e.target);clearTimeout(e.target.timer);stop(e.target)}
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
  if(['five','peek'].includes(pair.dataset.act)||pair.closest('[inert]'))continue;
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
// The rig atlas has 48 waving poses, 24 running poses, 20 palm turns and 8 knee bends.
// The matching neck translations and roll keep the head seated on the sweater.
const neck=[[0.000,0.000,0.00],[-0.001,0.001,0.07],[-0.004,0.003,0.27],[-0.004,0.012,0.59],[0.007,0.034,0.92],[0.037,0.069,1.10],[0.088,0.115,0.98],[0.147,0.160,0.62],[0.191,0.193,0.34],[0.194,0.201,0.57],[0.142,0.181,1.58],[0.044,0.142,3.26],[-0.065,0.097,5.01],[-0.152,0.061,6.36],[-0.196,0.043,7.05],[-0.189,0.046,6.93],[-0.131,0.069,6.04],[-0.036,0.109,4.55],[0.077,0.158,2.80],[0.183,0.205,1.15],[0.259,0.241,-0.03],[0.289,0.255,-0.50],[0.266,0.244,-0.15],[0.196,0.212,0.94],[0.094,0.165,2.54],[-0.020,0.116,4.30],[-0.119,0.074,5.85],[-0.183,0.048,6.84],[-0.198,0.042,7.08],[-0.161,0.057,6.51],[-0.080,0.090,5.24],[0.028,0.136,3.56],[0.140,0.186,1.82],[0.231,0.228,0.40],[0.282,0.252,-0.40],[0.282,0.252,-0.40],[0.231,0.228,0.39],[0.137,0.183,1.81],[0.027,0.126,3.27],[-0.056,0.073,4.09],[-0.091,0.036,3.99],[-0.081,0.018,3.20],[-0.048,0.016,2.16],[-0.016,0.020,1.27],[0.002,0.021,0.66],[0.006,0.015,0.29],[0.003,0.005,0.08],[0.000,0.000,0.00],[0.000,0.000,0.00],[-0.080,0.044,1.14],[-0.154,0.087,2.20],[-0.217,0.123,3.11],[-0.266,0.152,3.81],[-0.297,0.170,4.25],[-0.307,0.176,4.40],[-0.297,0.170,4.25],[-0.266,0.152,3.81],[-0.217,0.123,3.11],[-0.154,0.087,2.20],[-0.080,0.044,1.14],[0.000,0.000,0.00],[0.080,0.044,-1.14],[0.154,0.087,-2.20],[0.217,0.123,-3.11],[0.266,0.152,-3.81],[0.297,0.170,-4.25],[0.307,0.176,-4.40],[0.297,0.170,-4.25],[0.266,0.152,-3.81],[0.217,0.123,-3.11],[0.154,0.087,-2.20],[0.080,0.044,-1.14],[0.000,0.000,0.00],[-0.000,0.000,-0.02],[-0.001,0.002,-0.09],[-0.003,0.003,-0.20],[-0.005,0.006,-0.34],[-0.008,0.009,-0.51],[-0.011,0.012,-0.71],[-0.014,0.016,-0.92],[-0.018,0.020,-1.15],[-0.021,0.024,-1.38],[-0.025,0.028,-1.62],[-0.028,0.032,-1.85],[-0.032,0.036,-2.08],[-0.035,0.040,-2.29],[-0.038,0.043,-2.49],[-0.041,0.047,-2.66],[-0.043,0.049,-2.80],[-0.044,0.051,-2.91],[-0.046,0.053,-2.98],[-0.046,0.053,-3.00],[0.000,0.000,0.00],[0.000,0.024,0.22],[0.002,0.085,0.79],[0.003,0.170,1.57],[0.005,0.263,2.43],[0.006,0.348,3.21],[0.007,0.411,3.78],[0.008,0.435,4.00],];
const eyes=new WeakMap(),actions=new WeakMap();
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const blocked=p=>still()||!p.isConnected||document.hidden||!visible.has(p)||p.closest('[inert],[hidden]')||document.querySelector('#curtain,dialog[open],.overlay:not([hidden])');
function pose(b,i,hop=0,tip=0){
 const a=eyes.get(b),[x,y,angle]=neck[i];
 if(a.i!==i){
  a.i=i;
  a.body.style.backgroundPosition=`${i%10*100/9}% ${Math.floor(i/10)*100/9}%`;
 }
 a.joint.style.transform=`translate(${x*a.sign/8.4*100}%,${y/8.4*100}%) rotate(${-a.sign*angle+tip}deg)`;
 a.jump.style.transform=`translateY(${-hop}%)`;
}
function stop(p){
 const a=actions.get(p);
 if(!a)return;
 cancelAnimationFrame(a.id);
 actions.delete(p);
 delete p.dataset.act;
 for(const b of p.children){
  pose(b,0);b.style.removeProperty('--near');b.style.removeProperty('--gap');
  delete b.dataset.hello;
 }
 aim(point);
}
function animate(p,name,duration,draw,then){
 if(blocked(p))return;
 stop(p);
 const a={id:0};actions.set(p,a);p.dataset.act=name;
 let start;
 function tick(now){
  if(blocked(p)){stop(p);return}
  start??=now;
  const t=now-start;
  if(t>=duration){stop(p);then?.();return}
  draw(t);
  a.id=requestAnimationFrame(tick);
 }
 a.id=requestAnimationFrame(tick);
}
function wave(b,both=false){
 const p=b.parentElement;
 if(blocked(p)||actions.has(p))return;
 const other=b.nextElementSibling||b.previousElementSibling;
 animate(p,'wave',both?1800:1530,t=>{
  for(const actor of both?[b,other]:[b]){
   const u=Math.max(0,Math.min(1,(t-(actor===b?0:234))/1510));
   pose(actor,Math.round(u*47),0,eyes.get(actor).sign*3*Math.sin(4*Math.PI*u));
  }
 });
}
function glance(p,amount){
 for(const b of p.children){
  const {tilt,look,sign}=eyes.get(b),side=-sign*amount;
  look.style.transform=`translate(${side*12}px,1px)`;
  tilt.style.transform=`perspective(240px) rotateY(${side*29}deg) rotateZ(${side*6}deg)`;
 }
}
function meet(p){
 if(blocked(p)||!p.closest('.artboard'))return;
 // Blend an interrupted greeting into the anticipation for the first step.
 const from=[...p.children].map(b=>eyes.get(b).i||0);
 let hit=false;
 animate(p,'five',4180,t=>{
  // Both actors move towards the same point even while the window is resized.
  const near=ease((t-510)/1250)-ease((t-2450)/1300);
  const lift=ease((t-1510)/380)-ease((t-2060)/395);
  const travel=(t>=510&&t<1510)||(t>=2455&&t<3750);
  const press=Math.sin(Math.PI*ease((t-310)/255))+.85*Math.sin(Math.PI*ease((t-2130)/310));
  const leap=Math.sin(Math.PI*ease((t-1680)/565));
  glance(p,ease(t/330)-ease((t-3600)/500));
  for(const b of p.children){
   const {sign}=eyes.get(b);
   const previous=from[sign===-1?0:1];
   const phase=t<2000?(t-510)/1000:(3750-t)/1295;
   let i=0,hop=0;
   if(t<310&&previous>0&&previous<48){
    const release=ease(t/310);
    i=Math.round(previous+(previous>23?47-previous:-previous)*release);
   }else if(travel){
    const run=phase*2;
    i=48+Math.floor(run*24)%24;
    hop=(1-Math.cos(4*Math.PI*run))*1.6;
   }else if(lift>.001){
    i=72+Math.round(19*lift);
    hop=leap*5.3;
   }else if(press>0)i=92+Math.round(7*press);
   const margin=.346+.14*(1-lift);
   b.style.setProperty('--near',near);
   b.style.setProperty('--gap',margin);
   pose(b,i,hop,sign*(leap*6+3*Math.sin(Math.PI*near)));
  }
  if(t>=1890&&!hit){hit=true;celebrate(p.firstElementChild,true)}
 });
}
function play(p,b,type){
 const {sign}=eyes.get(b);
 if(type===1){
  animate(p,'peek',1580,t=>{
   const f=ease(t/440)-ease((t-1030)/500);
   glance(p,f);pose(b,92+Math.round(4*f),0,sign*-10*f);
  });
 }else if(type===2){
  animate(p,'hop',1470,t=>{
   const u=t/1470;
   const press=Math.sin(Math.PI*ease(u/.24))+.74*Math.sin(Math.PI*ease((u-.51)/.22));
   const bounce=Math.sin(Math.PI*ease((u-.21)/.36));
   const step=ease(u/.42)-ease((u-.56)/.42);
   b.style.setProperty('--near',step*.13);
   pose(b,92+Math.round(7*press),bounce*6,sign*8*step);
  });
 }else wave(b);
}
function plan(p,delay){
 clearTimeout(p.timer);
 if(!p.closest('.artboard')||!visible.has(p)||still())return;
 p.timer=setTimeout(()=>{
  if(blocked(p)||actions.has(p)){plan(p,1050);return}
  const turn=p.turn++;
  if(turn%4===0)meet(p);
  else play(p,p.children[turn%2],turn%3);
  plan(p,(turn%4===0?9100:5200)+Math.random()*2200);
 },delay);
}
function celebrate(b,contact=false){
 const colors=['#8952ee','#097aff','#fff','#00ac91','#ff809c'];
 for(let i=0;i<9;i++){
  const dot=document.createElement('i'),angle=i*2*Math.PI/9;
  const r=b.clientWidth*(.26+(i%3)*.095),x=Math.cos(angle)*r,y=Math.sin(angle)*r;
  dot.className='sq-spark';dot.style.background=colors[i%colors.length];
  if(contact){dot.style.left='79%';dot.style.top='25%'}
  b.append(dot);
  dot.animate([{opacity:0,transform:'scale(.2)'},{offset:.25,opacity:1,transform:`translate(${x*.8}px,${y*.8}px) rotate(80deg) scale(1.2)`},
   {opacity:0,transform:`translate(${x}px,${y+10}px) rotate(190deg) scale(.3)`}],{duration:480+i*12}).onfinish=()=>dot.remove();
 }
}
class Friends extends HTMLElement{
 connectedCallback(){
  if(!this.childElementCount){
   this.turn=0;
   this.innerHTML=performer('star')+performer('cloud');
   for(const b of this.children){
    if(this.closest('.artboard'))b.title=(b.dataset.friend==='star'?'星絮':'云团')+' · 点一下让它们击掌';
    const el=sel=>b.querySelector('.sq-'+sel);
    eyes.set(b,{sign:b.dataset.friend==='star'?-1:1,body:el('body'),joint:el('joint'),jump:el('jump'),tilt:el('tilt'),look:el('look')});
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!this.dataset.act)wave(b)});
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))wave(b)});
   }
   this.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||this.dataset.act==='five')return;
    if(!still()){
     if(this.closest('.artboard')){
      meet(this);plan(this,10000);return;
     }
     if(!this.dataset.act)wave(b,true);celebrate(b);
    }
    b.dataset.hello=b.dataset.friend==='star'?'嗨，我是星絮！':'我是云团！';
    setTimeout(()=>delete b.dataset.hello,1400);
   });
  }
  observer.observe(this);
 }
 disconnectedCallback(){observer.unobserve(this);visible.delete(this);clearTimeout(this.timer);stop(this)}
}
function reschedule(){
 for(const p of visible){if(still())stop(p);plan(p,1400)}
}
motion.addEventListener('change',reschedule);
new MutationObserver(reschedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
customElements.define('sq-friends',Friends);

