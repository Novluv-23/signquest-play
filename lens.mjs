// Original condensed lettering and optical illustration, in one 1585 x 548 design space.
// The same letter outlines cut the negative waveform. No font / image loads are required.
const shapes = {
 S: 'M147 342 V319 Q147 300 141 300 C135 300 134 308 134 319 C134 345 137 347 156 373 C183 410 187 424 187 468 C187 515 173 541 140 541 C108 541 94 520 94 474 V439 H133 V473 Q133 494 141 494 C147 494 148 487 148 468 C148 440 145 432 125 405 C101 373 96 360 96 319 C96 279 110 257 141 257 C171 257 186 280 186 316 V342Z',
 I: 'M193 261 H231 V537 H193Z',
 G: 'M293 343 V325 Q293 303 285 303 Q277 303 277 325 V471 Q277 493 285 493 Q293 493 293 471 V414 H283 V367 H332 V470 C332 517 317 541 285 541 C253 541 238 517 238 470 V329 Q238 257 285 257 Q332 257 332 329 V343Z',
 N: 'M340 537 V261 H380 L403 388 L400 261 H438 V537 H398 L375 394 L377 537Z',
 T: 'M486 261 H570 V306 H546 V537 H507 V306 H486Z',
 O: 'M573 327 Q573 258 619 258 Q664 258 664 327 V472 Q664 540 619 540 Q573 540 573 472 Z M612 325 V470 Q612 493 619 493 Q627 493 627 470 V325 Q627 302 619 302 Q612 302 612 325Z',
 T2:'M800 261 H884 V306 H859 V537 H819 V306 H800Z',
 H: 'M893 261 H931 V366 H948 V261 H989 V537 H948 V416 H931 V537 H893Z',
 E: 'M999 261 H1074 V305 H1038 V361 H1067 V409 H1038 V489 H1076 V537 H999Z',
 B: 'M1128 261 H1167 Q1219 261 1219 317 V329 Q1219 377 1197 384 Q1220 392 1220 435 V470 Q1220 537 1167 537 H1128Z M1166 304 V364 H1170 Q1181 364 1181 344 V323 Q1181 304 1170 304Z M1166 413 V493 H1170 Q1181 493 1181 474 V432 Q1181 413 1170 413Z',
 E2:'M1227 261 H1304 V305 H1266 V361 H1295 V409 H1266 V489 H1305 V537 H1227Z',
 A: 'M1309 537 L1338 261 H1387 L1418 537 H1377 L1374 494 H1352 L1349 537Z M1355 446 H1370 L1362 322Z',
 T3:'M1410 261 H1491 V306 H1471 V537 H1431 V306 H1410Z',
};
const letters = Object.values(shapes);
const shell = 'M756 118 C854 118 907 230 890 366 C873 497 790 606 707 606 C612 606 557 497 578 354 C597 226 672 118 756 118Z';
const bore = 'M741 225 C706 228 676 299 669 365 C661 443 682 509 718 509 C748 509 782 446 789 362 C796 288 776 220 741 225Z';
const casePath = shell + bore;
let serial = 0;

function glass(id) {
 const url = name => 'url(#'+id+name+')';
 function ramp(stops) {
   return stops.map(([p, c, a=1]) => `<stop offset="${p}" stop-color="#${c}" stop-opacity="${a}"/>`).join('');
 }
 const lin = (key, x1, y1, x2, y2, ...colors) =>
   `<linearGradient gradientUnits="userSpaceOnUse" id="${id+key}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${ramp(colors)}</linearGradient>`;
 const spot = (key, ...colors) => `<radialGradient id="${id+key}">${ramp(colors)}</radialGradient>`;
 function tint(key, x, y, rx, ry, tilt=0, opacity=1) {
   return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${tilt} ${x} ${y})" fill="${url(key)}" opacity="${opacity}"/>`;
 }
 return `
 <defs>
   <clipPath id="${id}lens"><path clip-rule="evenodd" d="${casePath}"/></clipPath>
   ${lin('bulk',650,138,825,572,
     [0,'e3e8f8',.75],[.22,'ddeaf1',.91],[.36,'f9fbff',.73],[.47,'abbecb',.48],[.61,'b7d8df',.57],[.77,'ecfffe',.52],[.89,'d9eaf1',.89],[1,'faf1ea',.85])}
   ${lin('bevel',853,155,779,264,
     [0,'667581',.65],[.04,'fff9e5',.45],[.10,'cbe7fa',.87],[.135,'f2f8fc',.79],[.24,'748697',.60],[.37,'98a4af',.35],[.66,'fff3eb',.32],[.93,'c3d9e8',.18],[1,'fbfcff',0])}
   ${lin('wall',744,368,895,380,
     [0,'f7ffff',.2],[.3,'f7ffff',.58],[.49,'caecff',.53],[.54,'ffe9d4',.78],[.6,'d3e6f3',.31],[.84,'c3d7e2',.38],[.88,'eefaff',.56],[1,'eafaff',.85])}
   ${lin('edge',603,256,858,422,
     [0,'fff8e7'],[.075,'c4f0ff'],[.14,'fff'],[.36,'fff'],[.54,'b4edfd'],[.69,'fffdf2'],[.8,'a0b7ff'],[.96,'fff0d3'],[1,'fff'])}
   ${lin('flint',682,183,824,480,
     [0,'fff',.95],[.11,'e0edff'],[.21,'fffffc'],[.4,'fffbe1'],[.49,'a0beff'],[.72,'89d9ff'],[.93,'fff4e5'],[1,'fff'])}
   ${lin('lower',716,477,760,607,
     [0,'f4eff4',0],[.33,'dcf9f9',.56],[.54,'d9e9e9',.69],[.82,'cce4e9',.72],[.84,'fff',.77],[.9,'fff',.63],[1,'fff',.33])}
   ${lin('spec',609,566,829,532,
     [0,'fff'],[.26,'f7fcff'],[.48,'fffcca'],[.51,'a9f4ff'],[.54,'f9bbca'],[.565,'ffdb82'],[.61,'dffaff'],[.86,'fff3ef'],[1,'81daff',.2])}
   ${lin('prism',658,145,870,203,
     [0,'fff',0],[.16,'a6d5ff',.55],[.30,'8797ff',.51],[.42,'eaffff',.62],[.45,'ff84b8',.69],[.466,'ffe27a',.81],[.484,'80f7f6',.7],[.54,'fff',.52],[.71,'b0d4ff',.75],[.84,'4975b7',.63],[1,'c5b1da',0])}
   ${spot('white',[0,'fff',1],[.46,'fff',.99],[.76,'fff',.41],[1,'fff',0])}
   ${spot('milk',[0,'fff',.94],[.42,'fff',.68],[.77,'faffff',.19],[1,'fff',0])}
   ${spot('aqua',[0,'c9ffff',.93],[.55,'9dffff',.36],[1,'e1ffff',0])}
   ${spot('blue',[0,'7fa1d4',.51],[.46,'7595c5',.27],[1,'b1dbf3',0])}
   ${spot('blush',[0,'ffccb7',.77],[.54,'ffd4ee',.61],[1,'ffe7f5',0])}
   ${spot('spectrum',[0,'fff',1],[.20,'fff9ff',.96],[.31,'ffdefc',.85],[.5,'aaf9ff',.96],[.60,'c1ffff',.9],[.71,'fffbc1',.95],[.78,'ffddf3',.53],[.93,'a5c8ff',.16],[1,'b3d7ff',0])}
   ${spot('refract',[0,'feffff',.85],[.18,'f5ffff',.98],[.48,'97fbff',.3],[.67,'9dffff',.73],[.82,'c6ffcb',.8],[1,'d6f8f9',0])}
   ${spot('penumbra',[0,'8eb8d9',.5],[.67,'8fb2d7',.3],[1,'97bcd6',0])}
   <filter id="${id}blur" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
     <feGaussianBlur stdDeviation="1.8"/>
   </filter>
 </defs>
 <g data-optics="cast">
   ${tint('penumbra',732,615,232,70,0,.68)}
   ${tint('spectrum',733,612,216,60,-2)}
   ${tint('refract',725,626,197,48,1,.83)}
   ${tint('white',737,620,87,14,1,.65)}
 </g>
 <g data-optics="lens">
  <g class="sq-lens-reveal">
   <path fill-rule="evenodd" fill="${url('bulk')}" d="${casePath}"/>
   <g clip-path="${url('lens')}">
    ${tint('blue',748,122,106,48,10,.64)}
    ${tint('blush',661,174,111,15,-42,.72)}
    ${tint('aqua',763,586,175,80,-33)}
    ${tint('milk',674,575,124,98,34)}
    <path fill="${url('wall')}" d="M773 253Q771 192 816 173C904 210 900 400 797 532L719 524C789 442 799 322 773 253"/>
    <path fill="${url('bevel')}" d="M773 260Q769 194 816 173C860 184 890 242 897 307L836 411L791 414Q795 295 773 260"/>
    <path fill="${url('lower')}" d="M574 360Q650 586 815 461L862 513Q806 615 707 611Q572 602 574 360"/>
    <g stroke-linecap="round" fill="none" filter="${url('blur')}">
     <path d="M592 296 C614 211 674 138 744 132 Q789 129 818 175" stroke="#fff" opacity=".63" stroke-width="8"/>
     <path d="M662 462 C635 339 690 210 744 222" stroke="#fff" opacity=".85" stroke-width="9"/>
     <path d="M603 485Q623 576 726 590Q793 582 832 522" stroke="url(#${id}spec)" opacity=".73" stroke-width="7"/>
     <path d="M665 541 Q710 584 744 579 T837 525" stroke="#b6d1e2" opacity=".57" stroke-width="3"/>
     <path d="M744 572 Q762 537 849 492" stroke="#fff1ef" opacity=".64" stroke-width="8"/>
     <path d="M872 268 Q898 407 774 544" stroke="#9cc9e4" opacity=".72" stroke-width="4"/>
     <path d="M802 279 Q835 447 722 520" stroke="#fff0da" opacity=".87" stroke-width="5"/>
     <path d="M785 267 C819 414 743 501 738 502" stroke="#acc6f3" opacity=".77" stroke-width="4"/>
     <path d="M801 258 C834 357 803 476 741 502" stroke="#fff" opacity=".69" stroke-width="11"/>
    </g>
    <g fill="none" stroke-linecap="round">
     <path d="M598 283 Q690 19 878 225" stroke="${url('prism')}" opacity=".64" stroke-width="1.8"/>
     <path d="M620 230 C674 142 742 92 818 174" stroke="${url('prism')}" stroke-width="2"/>
     <path d="M793 136 Q857 147 886 263" stroke="#608fac" opacity=".57" stroke-width="2.6"/>
     <path d="M816 173 Q866 185 886 281" stroke="#ffa375" opacity=".85" stroke-width="2.4"/>
     <path d="M771 253 Q770 187 818 173" stroke="#fff9e4" stroke-width="2.1"/>
     <path d="M788 329 C801 389 763 498 729 504" stroke="#fe9c6b" opacity=".81" stroke-width="1.7"/>
     <path d="M599 500 Q624 577 712 594T866 447" stroke="${url('spec')}" opacity=".81" stroke-width="2.4"/>
    </g>
    <g data-optics="gleam">
     ${tint('white',630,265,18,155,23,.58)}
     ${tint('aqua',729,217,78,40,-11)}
     ${tint('milk',713,228,90,67,-14)}
     ${tint('white',731,222,41,20,-12)}
     ${tint('blue',821,168,45,21,24,.56)}
     ${tint('milk',875,286,62,119,-16,.47)}
     ${tint('aqua',706,516,78,26,-20)}
     ${tint('white',708,509,47,11,-7)}
     ${tint('white',662,583,54,10,29,.8)}
    </g>
   </g>
   <path d="${shell}" fill="none" stroke="${url('edge')}" stroke-width="3.3"/>
   <path d="${bore}" fill="none" stroke="${url('flint')}" stroke-width="4.1"/>
   ${tint('milk',732,219,41,20,-9)}
   ${tint('white',711,509,50,9,0,.7)}
   ${tint('white',766,140,15,1.35,-18,.74)}
  </g>
 </g>`;
}

function illustration(id) {
  const type = letters.map((d, i)=>`<path class="sq-lens-glyph" style="--seq:${i}" d="${d}"/>`).join('');
  return `<svg class="sq-lens-art" viewBox="0 95 1585 548" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
   <clipPath id="${id}type"><path clip-rule="evenodd" d="${letters.join('')}"/></clipPath>
   <linearGradient id="${id}line" gradientUnits="userSpaceOnUse" x1="67" x2="1558">
    <stop offset="0" stop-color="#0b0c10"/>
    <stop offset=".945" stop-color="#0b0c10"/>
    <stop offset="1" stop-color="#0b0c10" stop-opacity="0"/>
   </linearGradient>
  </defs>
  ${glass(id)}
  <g data-optics="type">
   <g fill="#0b0b0c" fill-rule="evenodd">${type}</g>
   <path class="sq-lens-star" fill="#0b0b0c" d="M1515 239 C1518 253 1522 258 1537 260 C1522 263 1519 267 1515 282 C1512 268 1509 264 1493 260 C1508 257 1512 252 1515 239Z"/>
   <g data-optics="wave" stroke-linecap="round" stroke-width="2.32">
    <g fill="#0b0b0c"><path data-wave="" stroke="url(#${id}line)" fill="none"/><circle data-dot="" r="9.15"/></g>
    <g clip-path="url(#${id}type)" fill="#fff"><path data-wave="" stroke="#fff" fill="none"/><circle data-dot="" r="9.15"/></g>
   </g>
  </g>
 </svg>`;
}

// Extremes of the resting string. Each interval has a horizontal tangent at both ends.
const knots = [[67,407],[143,423],[231,389],[330,444],[424,408],[559,455],
 [623,435],[740,338],[877,444],[971,409],[1079,448],[1190,403],[1307,450],
 [1408,416],[1482,443],[1546,425],[1559,426]];
const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi,v));
const { sin,cos,exp } = Math;
const startX = knots[0][0], endX = knots.at(-1)[0];
function resting(x) {
 let n=1;
 while(n<knots.length-1 && knots[n][0]<x)n++;
 const [x0,y0]=knots[n-1], [x1,y1]=knots[n];
 const t=clamp((x-x0)/(x1-x0),0,1);
 // Preserve a smooth slope at the inflection before the lens.
 return y0 + (y1-y0)*t*t*(3-2*t)
  + (n===6 ? .57*(x1-x0)*t*t*(1-t) : n===7 ? -.57*(x1-x0)*t*(1-t)*(1-t) : 0);
}
function waveform(time, volume, cursor, impulse, marker) {
 const drift = 10*sin(time*.82);
 const read = x => {
   const dx = x-cursor.x;
   const y = resting(x+drift+4*sin(time*1.36+x*.008));
   const glow = volume*(14*sin(x*.047-time*8)+10*sin(x*.074+time*4));
   const ripple = (cursor.bend + 13*cursor.pull*sin(time*3.25+dx*.024))*exp(-dx*dx/10600);
   const distance = Math.abs(x-impulse.x)-impulse.age*405;
   const shock = impulse.age < 1.6 ? 44*exp(-impulse.age*2.5-distance*distance/17500)*cos(distance*.049) : 0;
   return 421+(y-421)*(1+.038*sin(time*1.56)+.18*volume)+6*sin(x*.016-time*1.28)+glow+ripple+shock;
 };
 let path = 'M'+startX+' '+read(startX).toFixed(2);
 for(let x=startX+7;x<endX;x+=7) path+=' L'+x+' '+read(x).toFixed(2);
 path+=' L'+endX+' '+read(endX).toFixed(2);
 return {path,y:read(marker)};
}

export function mountLens(host,{reduced=false}={}) {
 const heading = document.createElement('h1');
 heading.className='sq-lens';
 heading.setAttribute('aria-label','Sign to the Beat');
 heading.innerHTML='<span class="sq-lens-copy">Sign to the Beat</span>'+illustration('optical'+(++serial)+'-');
 host.appendChild(heading);
 const layer = key => heading.querySelector('[data-optics="'+key+'"]');
 const lens=layer('lens'), cast=layer('cast'), gleam=layer('gleam'), type=layer('type');
 const paths=heading.querySelectorAll('[data-wave]'), dots=heading.querySelectorAll('[data-dot]');
 const box=heading.closest('#qmain');
 const cursor={x:740,y:395,pull:0,bend:0}, target={...cursor};
 const impulse={x:740,age:4};
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let playing=false,progress=0,energy,volume=0;
 let dead=false,seen=true,quiet,frame=0,last=0,clock=0,scale=1,stretch=1;
 const transform=(el,s)=>el.setAttribute('transform',s);
 function render(dt) {
   const time=quiet?0:clock;
   const power=energy??parseFloat(box?.style?.getPropertyValue('--energy')||'0');
   const live=playing&&!quiet ? .18 + .82*clamp(power||0,0,1) : 0;
   const ease = dt ? 1-exp(-dt*8) : 1;
   volume+=(live-volume)*ease;
   impulse.age+=dt;
   for(const k of ['x','y','pull','bend'])cursor[k]+=(target[k]-cursor[k])*ease;
   const px=quiet?0:cursor.pull*(cursor.x-792)/792;
   const py=quiet?0:cursor.pull*(cursor.y-370)/274;
   const angle=sin(.7*time)*1.9+px*5;
   const dx=sin(.49*time)*6+px*24, dy=sin(time*.92)*6+py*9-volume*6;
   const zoom=1+volume*.026;
   const radius=scale*(1+sin(time*.64)*.045+px*.13)*zoom;
   transform(lens,`translate(${732+dx} ${362+dy}) rotate(${angle}) scale(${radius} ${zoom}) translate(-732 -362)`);
   transform(cast,`translate(${732+dx*.72} 601) scale(${scale*(1+volume*.13)} .68) translate(-732 -616)`);
   cast.setAttribute('opacity',String(.86+.07*sin(time)+.07*volume));
   transform(gleam,`translate(${sin(time*.82)*11-px*40} ${cos(.76*time)*4-py*22})`);
   const marker = startX+progress*(1535-startX);
   const wave = waveform(time,volume,cursor,impulse,marker);
   for(const p of paths) p.setAttribute('d',wave.path);
   for(const d of dots){
     d.setAttribute('cx',marker);
     d.setAttribute('cy',wave.y);
     d.setAttribute('r',9+volume*4);
   }
 }
 function draw(now){
   frame=0;
   if(dead || !seen || document.hidden || quiet)return;
   // Cap idle work; listen mode and direct manipulation run at the display rate.
   const elapsed=last?now-last:1000/60;
   if(elapsed>=30 || playing || cursor.pull>.02 || target.pull || impulse.age<1.6){
     const dt = clamp(elapsed/1000,0,.066);
     clock+=dt;
     last=now;
     render(dt);
   }
   frame=requestAnimationFrame(draw);
 }
 function schedule(){
   cancelAnimationFrame(frame);
   frame=last=0;
   if(dead || !seen || document.hidden)return;
   if(quiet) render(0);
   else frame=requestAnimationFrame(draw);
 }
 function resize(){
   const width=heading.clientWidth, height=heading.clientHeight;
   if(!width || !height || dead)return;
   const aspect=(width/height)/(1585/548);
   // Keep the silhouette round on ultrawide displays and readable on narrow windows.
   scale=clamp(Math.pow(aspect,-.64),.62,1.55);
   stretch=clamp(1.18*aspect,.30,1);
   transform(type,`translate(0 399) scale(1 ${stretch}) translate(0 -399)`);
   render(0);
 }
 function release(){
   target.pull=target.bend=0;
 }
 function move(e){
   if(quiet||dead||!seen)return;
   const bounds=heading.getBoundingClientRect();
   const x=1585*(e.clientX-bounds.left)/bounds.width;
   const y=95+548*(e.clientY-bounds.top)/bounds.height;
   if(!(x>=0 && x<=1585 && y>=95 && y<=643))return release();
   target.x=x; target.y=y; target.pull=1;
   const gap=399+(y-399)/stretch-resting(x);
   target.bend=gap*exp(-gap*gap/12000);
   if(e.type==='pointerdown'){
     impulse.x=x; impulse.age=0;
   }
 }
 function setMotion(){
   quiet=Boolean(reduced||motion.matches);
   heading.classList.toggle('sq-lens-still',quiet);
   if(quiet){release(); impulse.age=4}
   schedule();
 }
 const listeners=new AbortController();
 const on=(el,name,fn)=>el.addEventListener(name,fn,{passive:true,signal:listeners.signal});
 on(document,'pointermove',move);
 on(heading,'pointerdown',move);
 on(document,'pointerleave',release);
 on(window,'blur',release);
 on(window,'pointercancel',release);
 on(window,'pointerup',e=>{if(e.pointerType==='touch')release()});
 on(document,'visibilitychange',schedule);
 on(motion,'change',setMotion);
 const size=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize);
 if(size)size.observe(heading);else on(window,'resize',resize);
 const monitor=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
   seen=entry.isIntersecting;
   schedule();
 });
 monitor?.observe(heading);
 setMotion();
 resize();
 return {
   update(opts={}){
     if(dead)return;
     if('playing' in opts)playing=!!opts.playing;
     if(Number.isFinite(opts.progress))progress=clamp(opts.progress,0,1);
     if('energy' in opts)energy=Number.isFinite(opts.energy)?opts.energy:undefined;
     if('reduced' in opts && reduced!==!!opts.reduced){reduced=!!opts.reduced;setMotion()}
     else if(quiet && seen && !document.hidden)render(0);
   },
   destroy(){
     if(dead)return;
     dead=true;
     cancelAnimationFrame(frame);
     size?.disconnect();
     monitor?.disconnect();
     listeners.abort();
     heading.remove();
   }
 };
}
