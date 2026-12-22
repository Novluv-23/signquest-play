import {albums,cover} from './catalog.mjs';
import {icon} from './icons.mjs';
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const range=(p,a,b)=>smooth(clamp((p-a)/(b-a)));
const tau=2*Math.PI;
const guided=[[0,0],[.18,.208],[.31,.294],[.50,.526],[.705,.684],[1,1]];
const pose=[
 [.18,.44,-17,17,1.08],[.31,.182,9,-19,.83],[.68,.19,-9,13,.89],[.85,.48,14,-18,1.02],[.658,.793,13,-8,.93],
 [.087,.16,7,-14,.79],[.29,.79,-9,17,.9],[.49,.145,-6,-6,.63],[.91,.83,-14,-16,.82],[.085,.836,17,-12,.68]
];
export function songStage(){
 return `<div class="album-hub" inert>
   <div class="spreadTitle"><span>音乐闯关</span><strong>Pick a track</strong></div>
   <div class="axis" aria-hidden="true"><svg viewBox="-50 -50 100 100"><path d="M0 -42 Q4 -4 42 0 Q4 4 0 42 Q-4 4 -42 0 Q-4 -4 0 -42"/></svg></div>
   <div class="collection" inert>
     <div class="rack-title"><h1>音乐闯关</h1><p>1 首手语挑战 <span> / </span> 9 首试听</p>
       <button data-replay="1" class="replay">${icon('replay')} 重播转场</button></div>
     <div class="rack">${albums.map((a,i)=>`<a class="album" href="#song-${i+1}" title="《${a.album}》 · ${a.artist}" data-song="${i}">
       <span class="destination">${cover(a)}${a.scope?'<em>手语挑战</em>':''}<i>${icon(a.scope?'play':'listen')}</i></span>
       <span class="info"><b>${a.title}</b><small>${a.artist}${a.scope?('　·　16 拍'):'　·　试听'}</small></span>
     </a>`).join('')}</div>
   </div>
   <div class="space3D" aria-hidden="true"><div class="orbit">${albums.map((a,i)=>`<div class="flying">${cover(a)}<span class="card-back">${cover(a)}</span></div>`).join('')}</div></div>
   <button class="travel" data-jump="1"><span>滑动选歌</span><i></i>${icon('arrow')}</button>
 </div>`
}
// One native scroll coordinate for the home, scatter, tilted 3D ring and measured grid.
// Never accumulate angles or transform deltas. The exact same function handles reverse travel.
export function setupScroll(scroller,{initial=0,reduced=false,onChange,stageArt}){
 const one=s=>scroller.querySelector(s);
 const stage=one('.viewport'),home=one('.front'),hub=one('.album-hub'),
       scene=one('.space3D'),gallery=one('.collection'),title=one('.rack-title'),ring=one('.axis'),
       copy=one('.spreadTitle'),travel=one('.travel'),cards=[...scroller.querySelectorAll('.flying')],
       destinations=[...scroller.querySelectorAll('.destination')];
 const pixel=!!one('.px-frame');
 const ac=new AbortController(),sig={signal:ac.signal};
 let end=0,h,w,targets=[],p=initial,frame=0,autoframe=0,dead=false,status,mode,focusAfter=false;
 const setMode=name=>{
  if(mode===name)return;
  if(name!=='home')home.classList.add('departed');
  mode=name;
  stage.dataset.view=name;home.inert=name!=='home';hub.inert=name==='home';gallery.inert=name!=='grid';
  travel.inert=name!=='journey';gallery.style.visibility=name==='home'?'hidden':'visible';
  if(name!=='grid'&&gallery.scrollTop)gallery.scrollTop=0;
  if(name==='grid'&&focusAfter){focusAfter=false;gallery.querySelector('a')?.focus({preventScroll:true})}
 };
 function render(){
  frame=0;if(dead||!w||!h)return;
  p=clamp(scroller.scrollTop/end);
  if(end-scroller.scrollTop<1.1)p=1;
  if(reduced)p=p<.3?0:1;
  const atGrid=p===1,atHome=p<.105;
  setMode(atGrid?'grid':atHome?'home':'journey');
  const next=p>.105?'levels':'home';
  if(status!==next){status=next;onChange(next)}
  const out=range(p,0,.185),enter=range(p,.055,.242),t=range(p,.29,.525);
  home.style.opacity=1-out; home.style.visibility=out===1?'hidden':'visible';
  // The fixed pixel background must keep the viewport as its containing block at rest.
  const peel=out===0||out===1?'none':`translateY(${-h*.085*out}px) scale(${1+out*.31})`;
  if(pixel)home.style.setProperty('--peel',peel);
  else home.style.transform=peel;
  hub.style.visibility=p<=.001?'hidden':'visible';
  stageArt?.(out===1);
  if(p<=.001){scene.style.visibility='hidden';travel.style.visibility='hidden';return}
  const landing=range(p,.70,.997),label=range(p,.875,.998);
  const tracking=range(p,.32,.77);
  ring.style.opacity=range(p,.4,.52)*(1-range(p,.675,.78));
  ring.style.transform=`translate(-50%,-50%) rotate(${tracking*180}deg) scale(${.65+.35*t})`;
  copy.style.opacity=enter*(1-range(p,.315,.47));
  copy.style.transform=`translate(-50%,-50%) scale(${.68+.32*enter-.33*t})`;
  title.style.opacity=range(p,.77,.935);
  title.style.transform=`translateY(${(1-range(p,.77,.935))*-25}px)`;
  gallery.style.setProperty('--reveal',label);
  const hint=range(p,.12,.2)*(1-range(p,.78,.91));
  travel.style.opacity=hint;travel.inert=hint<.1;travel.style.visibility=hint<=.001?'hidden':'visible';
  travel.style.setProperty('--way',p);
  scene.style.visibility=atGrid?'hidden':'visible';
  if(atGrid)return;
  const size=Math.min(w*.148,h*.28),radius=Math.min(w*.308,h*.523);
  const angle=tracking*tau*.63-.53,tilt=.475-.18*tracking,cs=Math.cos(tilt),sn=Math.sin(tilt);
  const diag=-.115*Math.sin(tracking*Math.PI);
  for(let i=0;i<cards.length;i++){
   const card=cards[i],a=pose[i],d=targets[i],theta=tau*i/cards.length+angle;
   const wave=Math.sin(theta),depth=Math.cos(theta);
   const start=range(p,.025+.004*i,.201+.004*i);
   // Keep the suspended pose alive without adding a second, time-based clock.
   const breath=Math.sin(p*34+i*1.35)*start*(1-t);
   const looseX=(a[0]-.5)*w+.012*size*breath,looseY=(a[1]-.5)*h+.035*size*breath;
   const rollX=radius*wave,rollY=radius*sn*depth;
   const xr=rollX*Math.cos(diag)-rollY*Math.sin(diag),yr=rollX*Math.sin(diag)+rollY*Math.cos(diag)-h*.046;
   // Monotone landing offsets read from the same timeline. No CSS interpolation on the cards.
   const f=range(p,.68+.009*i,.945+.0055*i);
   const x=mix(mix(looseX*(1.74-.74*start),xr,t),d.x,f);
   const y=mix(mix(looseY*(2.6-1.6*start),yr,t),d.y,f);
   const z=mix(mix(-size*(1-start)*2+(i%3-1)*size*.3,radius*cs*depth,t),0,f);
   // Choose the closest equivalent angle for each end. While fully formed,
   // switching by one turn leaves the ring's pose unchanged.
   const side=theta-tau*Math.round(i/cards.length+(t===1?.63-.53/tau:0));
   const ry=mix(a[3]+(1-start)*50,side*180/Math.PI,t)*(1-f);
   const rx=mix((1-start)*60,-tilt*180/Math.PI,t)*(1-f);
   const rz=mix(a[2]*(1.8-.8*start)+1.45*breath,diag*180/Math.PI,t)*(1-f);
   const l=mix(mix(size*a[4]*(.5+.5*start),radius*.555,t),d.s,f);
   card.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${l/200})`;
   card.style.setProperty('--shade',Math.max(0,.36*(1-depth)*t*(1-landing)));
   card.style.setProperty('--shadow',1-landing);
   card.style.opacity=Math.min(1,start*4);
  }
 }
 function measure(){
  if(dead||!stage.offsetWidth)return;
  const pos=stage.getBoundingClientRect();w=pos.width;h=pos.height;
  scene.style.perspective=Math.max(750,Math.min(2200,w*1.06,h*2.35))+'px';
  const prev=gallery.scrollTop;
  // The parent keeps its normal dimensions while the cover lifts on hover.
  targets=destinations.map(s=>{const b=s.parentElement.getBoundingClientRect();return {x:b.left-pos.left+b.width/2-w/2,y:b.top-pos.top+b.width/2-h/2+prev,s:b.width}});
  end=Math.max(1,scroller.scrollHeight-scroller.clientHeight);
  scroller.scrollTop=Math.round(end*p);render();
 }
 function stop(){cancelAnimationFrame(autoframe);autoframe=0;focusAfter=false}
 function go(dest=1,{instant=false,replay=false,focus=false}={}){
   stop();focusAfter=focus;
   if(reduced||instant||Math.abs(p-dest)<.001){scroller.scrollTop=end*dest;render();if(focusAfter&&dest===1)gallery.querySelector('a')?.focus({preventScroll:true});focusAfter=false;return}
   const from=p,now=performance.now(),duration=(replay?4450:dest===0?1100:2980)*Math.max(.22,Math.abs(dest-p));
   const tick=tm=>{
    if(dead)return;
    const v=clamp((tm-now)/duration);
    // Let the spread and the completed ring breathe on auto-play. A wheel
    // or touch immediately hands the very same timeline back to the player.
    const n=guided.findIndex(([q],i)=>i>0&&v<=q),[a,b]=guided[n-1],[c,d]=guided[n];
    const step=(v-a)/(c-a);
    const progress=dest===1&&from<.01?mix(b,d,step*.74+smooth(step)*.26):v*.58+smooth(v)*.42;
    scroller.scrollTop=end*mix(from,dest,progress);
    render();if(v<1)autoframe=requestAnimationFrame(tick);else autoframe=0;
   };autoframe=requestAnimationFrame(tick);
 }
 function onKey(e){
  if(dead||!scroller.offsetWidth||document.querySelector('dialog[open],.overlay:not([hidden])')||e.target.closest('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['ArrowDown','ArrowUp','PageUp','PageDown','Home','End',' '].includes(e.key))stop();
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:1,{focus:true});return}
  if(e.key==='Escape'&&mode==='journey'){e.preventDefault();go(0);return}
  if(!['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key)||e.key===' '&&e.target.closest('button,a'))return;
  if(mode==='grid'&&gallery.scrollHeight>gallery.clientHeight+1&&(gallery.scrollTop>0||e.key==='ArrowDown'||e.key==='PageDown'))return;
  const step=e.key==='ArrowUp'||e.key==='ArrowDown'? .065:.28;
  e.preventDefault();
  const dir=['PageUp','ArrowUp'].includes(e.key)||e.shiftKey?-1:1;
  scroller.scrollTop+=dir*(reduced?end:Math.ceil(step*end));
 }
 scroller.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(render)},{...sig,passive:true});
 for(const ev of ['wheel','pointerdown','touchstart'])scroller.addEventListener(ev,stop,{...sig,passive:true});
 document.addEventListener('keydown',onKey,sig);
 travel.onclick=()=>go(1,{focus:true});
 one('.replay').onclick=()=>{stop();p=0;scroller.scrollTop=0;render();go(1,{replay:true})};
 const ro=new ResizeObserver(measure);
 measure();ro.observe(stage);ro.observe(one('.rack'));
 document.fonts?.ready.then(measure);
 return {go,get position(){return p},stop,destroy(){dead=true;stop();cancelAnimationFrame(frame);ro.disconnect();ac.abort()}};
}

