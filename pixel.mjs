// 06 · Sign to the Beat. Hand-lettered so the joins and the descender of the
// italic g always fit, including on machines without any display fonts.
const letterforms = [
  // Sign
  'M524 190 L520 190 C533 154 457 157 455 191 C453 213 506 218 502 249 C499 278 455 308 411 305 C369 303 367 265 408 249 L409 252 C385 266 389 295 423 297 C454 299 480 279 483 259 C488 233 435 227 437 200 C439 172 486 152 524 160 C545 164 532 178 524 190 Z',
  'M516 229 C528 216 542 210 557 212 L526 272 C519 287 533 282 548 266 L551 268 C539 281 526 291 516 291 C504 291 508 281 513 270 L536 226 C542 215 529 222 518 231 Z M552 188 C555 179 566 175 571 180 C576 186 568 196 559 197 C552 197 550 193 552 188 Z',
  'M580 261 C556 272 561 278 575 278 L596 278 C637 278 605 337 546 340 C504 342 512 305 558 289 C544 284 551 270 575 260 C549 249 571 211 608 211 C617 211 622 214 625 217 C634 216 641 212 644 205 C651 203 649 222 627 221 C636 238 608 267 580 261 Z M584 257 C602 262 627 217 607 216 C588 213 568 253 584 257 Z M565 290 C530 299 522 334 557 332 C594 330 617 290 589 290 Z',
  'M639 228 C660 207 685 200 676 216 L663 245 C684 219 697 207 712 207 C724 207 724 218 716 235 L699 270 C693 283 705 281 721 264 L723 266 C708 282 697 289 689 288 C680 288 680 280 687 266 L704 230 C715 205 687 216 662 253 L644 287 L629 288 L659 226 C665 211 650 222 640 230 Z',
  // to
  'M771 216 L776 210 L790 209 L803 190 L816 187 L805 209 L825 209 L820 215 L801 216 C791 235 780 256 776 267 C770 284 786 277 803 261 L805 263 C790 280 775 289 765 285 C753 281 763 262 769 249 L786 216 Z',
  'M807 251 C818 211 873 189 884 221 C893 249 850 296 817 283 C805 278 803 266 807 251 Z M823 250 C809 292 848 291 866 243 C882 198 840 200 823 250 Z',
  // the
  'M628 360 L633 354 L648 353 L661 333 L674 330 L662 353 L684 352 L678 359 L658 360 C647 382 638 401 633 414 C627 431 642 423 660 407 L662 410 C643 430 630 437 621 432 C610 426 621 406 628 391 L644 360 Z',
  'M702 309 L704 305 L734 301 L692 390 C709 366 724 349 740 349 C753 349 753 360 746 376 L728 415 C721 429 736 422 752 406 L754 408 C740 423 726 434 718 433 C709 432 710 423 716 410 L734 371 C745 344 710 365 688 402 L674 431 L659 432 L712 317 C716 308 711 309 702 309 Z',
  'M769 392 C758 426 784 427 810 404 L812 406 C796 426 776 435 762 429 C732 416 766 350 809 348 C844 346 826 383 769 392 Z M771 388 C805 382 820 357 808 354 C799 350 781 364 771 388 Z',
  // Beat
  'M832 429 L834 425 C847 425 852 421 857 411 L902 318 C907 308 899 308 889 308 L891 303 C924 305 972 294 979 317 C985 337 958 355 936 360 C990 372 961 431 892 430 Z M901 358 C967 364 978 297 929 309 Q924 310 922 315 Z M898 364 L875 411 C869 424 875 425 894 425 C941 425 969 356 898 364 Z',
  'M984 392 C973 427 1000 428 1025 404 L1027 407 C1011 426 992 436 977 430 C946 417 982 350 1025 349 C1058 348 1041 384 984 392 Z M986 388 C1019 382 1034 357 1022 354 C1013 351 996 365 986 388 Z',
  'M1122 349 L1096 408 C1088 427 1103 423 1118 406 L1120 409 C1102 428 1091 434 1084 430 C1077 426 1080 415 1087 396 C1073 416 1055 433 1041 431 C1013 427 1040 357 1091 349 C1107 346 1109 352 1122 349 Z M1103 358 C1074 340 1033 405 1047 418 C1055 425 1075 409 1091 383 Z',
  'M1128 357 L1134 351 L1149 350 L1161 330 L1174 327 L1162 349 L1184 349 L1178 356 L1159 356 C1148 377 1138 397 1135 409 C1128 431 1150 415 1167 399 L1169 402 C1144 426 1133 434 1124 429 C1113 423 1124 401 1130 388 L1145 357 Z',
];

const markup = `
  <div class="px-title">
    <h1 class="px-heading">Sign to the Beat</h1>
    <svg class="px-type" viewBox="338 145 910 310" aria-hidden="true">
      ${letterforms.map((d,i) => `<path class="px-letter" style="--i:${i}" d="${d}"/>`).join('')}
    </svg>
    <button class="px-tap" type="button" aria-label="轻点节拍">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path fill="currentColor" d="M3 0H5V1H6V5H8V6H10V7H12V8H13V13H12V15H11V16H3V14H2V12H1V10H0V7H2V1H3Z"/>
        <path fill="white" d="M3 1H5V9H6V6H7V9H8V7H9V10H10V8H11V9H12V13H11V14H10V15H4V13H3V11H2V9H1V8H3Z"/>
      </svg>
      <i class="px-fleck"></i><i class="px-fleck"></i>
    </button>
  </div>`;

// Contour heights in viewport fractions. The top right and bottom left carry
// most of the colour. Flat bands and half-tone fringes share the same grid.
const north = [[0,.06],[.16,.068],[.21,.107],[.28,.104],[.37,.136],[.40,.145],[.46,.096],[.55,.111],[.66,.117],[.8,.113],[.91,.15],[.94,.108],[1,.17]];
const south = [[0,.115],[.10,.09],[.19,.072],[.28,.019],[.32,.01],[.43,.044],[.54,.023],[.65,.067],[.74,.054],[.81,.08],[.89,.02],[.98,.016],[1,.086]];
const west  = [[0,.031],[.14,0],[.28,.016],[.33,0],[.4,.022],[.55,.046],[.63,.075],[.74,.102],[.8,.162],[.85,.18],[.96,.005],[1,0]];
const east  = [[0,.076],[.14,.05],[.29,.01],[.35,-.02],[.71,-.02],[.83,.01],[1,.018]];
const lerp = (a,b,t) => a+(b-a)*t;
function contour(points, u){
  let i=1;
  while(i<points.length-1 && u>points[i][0]) i++;
  const [x0,v0]=points[i-1], [x1,v1]=points[i];
  return lerp(v0,v1,(u-x0)/(x1-x0));
}
function stipple(ctx, size, color) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=size*2;
  const draw=tile.getContext('2d');
  draw.fillStyle=color;
  draw.fillRect(0,0,size,size);
  draw.fillRect(size,size,size,size);
  return ctx.createPattern(tile,'repeat');
}
function horizon(canvas) {
  const ctx=canvas.getContext('2d');
  let cells=[], paints=[], nx=0, ny=0, layout='';
  function resize(rect,scale) {
    if (!ctx || !canvas.clientWidth || !canvas.clientHeight || !scale) return;
    const dpr=Math.min(2, window.devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*dpr), h=Math.round(canvas.clientHeight*dpr);
    const key=[w,h,rect.left,rect.top,rect.width,rect.height,scale].join(':');
    if(layout===key) return;
    layout=key;
    canvas.width=w;
    canvas.height=h;
    // Typical desktop is 64 x 40. Cap tile sizes on very wide displays.
    const edge=Math.max(dpr*11, Math.min(w/59,h/38));
    nx=Math.ceil(w/edge);
    ny=Math.ceil(h/edge);
    const dot=Math.max(1, Math.round(dpr*1.15));
    paints=[null,stipple(ctx,dot,'#72c7ff'),stipple(ctx,dot,'#21aeff'),'#b7e6ff','#7ccfff','#00aff8','#0054ff'];
    cells=[];
    let seed=382131;
    const random=() => (seed=Math.imul(seed,16807)>>>0)/4294967296;
    const ox=rect.left+rect.width/2, oy=rect.top+rect.height/2;
    for(let row=0;row<ny;row++){
      const v=(row+.5)/ny;
      for(let col=0;col<nx;col++){
        const u=(col+.5)/nx;
        // Leave the central reading area unpainted.
        if(v>.24 && v<.64 && u>.11 && u<.89) continue;
        if(v>.64 && v<.79 && u>.25 && u<.94) continue;
        const x=Math.round(w*col/nx), y=Math.round(h*row/ny);
        const right=Math.round(w*(col+1)/nx), low=Math.round(h*(row+1)/ny);
        // Reserve the outline above the capital S and the ascenders. On
        // narrower windows the title is wider relative to the sky.
        const leftX=(x/dpr-ox)/scale+793, rightX=(right/dpr-ox)/scale+793;
        const bottomY=(low/dpr-oy)/scale+300;
        if(rightX>355 && leftX<912 && bottomY>132 && (y/dpr-oy)/scale<58) {
          const tip=rightX>424 && leftX<553 ? 132 : leftX<425 ? 218 : 156;
          if(bottomY>tip) continue;
        }
        if(rightX>601 && leftX<1255 && bottomY>294 && (y/dpr-oy)/scale<168) continue;
        const dx=Math.max(contour(west,v)-u,contour(east,v)+u-1);
        const dy=Math.max(contour(north,u)-v,contour(south,u)+v-.932);
        const depth=Math.max(dy*ny,dx*nx);
        if(depth < -3.5) continue;
        const top=v<.5;
        const bright=top
          ? Math.min((u-.49)*nx, (.105-v)*ny)
          : Math.max(Math.min((v-.75)*ny,(.167-u)*nx),Math.min((v-.89)*ny,(u-.33)*nx,(.51-u)*nx));
        cells.push({x,y,w:right-x,h:low-y,u,v,depth,bright,r:random(),offset:random()-.5,index:0});
      }
    }
  }

  function paint(time, beat, wave){
    if(!ctx || !cells.length) return;
    const loop=time*1.45;
    const pulse=beat*.94;
    for (const cell of cells){
      const {x,y,w,h,u,v,depth,bright,r,offset}=cell;
      const swell=Math.sin(u*19+loop+v*7)*.42 + Math.sin(v*26-loop*1.15+u*12)*.32;
      const crest=wave?Math.max(0,1-9*Math.abs(u-wave)):0;
      const edge=depth+swell+offset*1.50+pulse+crest*2.1;
      const core=bright+swell+offset*1.25+pulse*.7;
      let index=0;
      if(edge>-.23) {
        if(crest>.68 && edge<1.9) index=6;
        else if(edge<.63 && r<.71) index=1;
        else if(core>.05) index=5;
        else if(core>-.77 && r<.62) index=2;
        else if(edge<1.6 && r<.22) index=3;
        else index=4;
      } else if(edge>-1.12 && r>.64) index=1;
      else if(edge>-2.3 && r>.975) index=1;
      if(cell.index===index) continue;
      // Only touch cells that crossed a contour since the last paint.
      if(index<3) ctx.clearRect(x,y,w,h);
      if(index) {
        ctx.fillStyle=paints[index];
        ctx.fillRect(x,y,w,h);
      }
      cell.index=index;
    }
  }
  return {resize,paint};
}

// Allow a different chart to drive the header without importing a second copy
// of the dictionary and its image data. Times below are the 16 sign cues of
// the current 28.703 s excerpt.
const cueTimes=[2.28,2.54,4.32,5.94,7.67,8.72,9.73,10.98,12.76,13.09,15.23,16.92,18.44,18.64,23.68,24.45];

export function mountPixel(host, {reduced=false, chart, clipSeconds=28.703}={}) {
  const canvas=document.createElement('canvas');
  canvas.className='px-horizon';
  canvas.setAttribute('aria-hidden','true');
  const frame=document.createElement('div');
  frame.className='px-frame';
  frame.classList.toggle('px-still', reduced);
  frame.innerHTML=markup;
  host.append(canvas,frame);
  const title=frame.querySelector('.px-title'), tap=frame.querySelector('.px-tap');
  const glyphs=Array.from(frame.querySelectorAll('.px-letter'));
  const sky=horizon(canvas);
  const cues=chart?.length ? chart.map(n=>n.at) : cueTimes;
  const start=performance.now();
  let alive=true, playing=false, progress=0, reducedMotion=!!reduced;
  let raf=0, last=-Infinity, tapped=-Infinity, animations=[];
  let visible=true;

  function render(t) {
    const duration=reducedMotion ? 0 : (t-start)/1000;
    let pulse=0, wave=0;
    if (!reducedMotion) {
      const dt=(t-tapped)/1000;
      if(dt>=0 && dt<1.05) {
        wave=1.12-dt*1.2;
        pulse=Math.exp(-dt*5);
      }
      if(playing) {
        const section=progress*clipSeconds;
        for (const cue of cues) {
          const gap=section-cue;
          if(gap>=0 && gap<.64) pulse=Math.max(pulse,Math.exp(-gap*6));
        }
      }
      // The visual pointer shares the sign cue clock with the horizon.
      const idle=2.9*Math.sin(duration*2.35)+1.1*Math.sin(duration*1.37);
      tap.style.setProperty('--bounce',(idle+pulse*8).toFixed(2)+'%');
    }
    sky.paint(duration,pulse,wave);
  }

  function loop(t) {
    raf=0;
    if(!alive || reducedMotion || !visible || document.hidden) return;
    const interval=playing || t-tapped<1180 ? 25 : 49;
    if(t-last>=interval) {
      render(t);
      last=t;
    }
    raf=requestAnimationFrame(loop);
  }

  function sync() {
    cancelAnimationFrame(raf);
    raf=0;
    if(!alive || !visible || document.hidden) return;
    render(performance.now());
    if(!reducedMotion) raf=requestAnimationFrame(loop);
  }

  function measure() {
    if(!alive) return;
    const scale=Math.min(host.clientWidth / 910, host.clientHeight / 310);
    title.style.width=(scale*910)+'px';
    title.style.height=(scale*310)+'px';
    sky.resize(host.getBoundingClientRect(),scale);
    sync();
  }

  function cancelTap() {
    for(const anim of animations) anim.cancel();
    animations=[];
  }

  function tapBeat() {
    cancelTap();
    if(!alive || reducedMotion) return;
    tapped=performance.now();
    if(!tap.animate) return;
    animations.push(tap.animate([
      { transform:'translate(0)' },
      { transform:'translate(-11%,-12%) scale(.94)',offset:.21 },
      { transform:'translate(3%,3%) scale(1.03)',offset:.68 },
      { transform:'translate(0)' }
    ],{duration:350,easing:'ease-out'}));
    // A wave travels through the ink backwards from the point of contact.
    for(const [i,letter] of glyphs.entries()) {
      animations.push(letter.animate([
        { transform:'none', fill:'#050506' },
        { transform:'translateY(-8%) rotate(-2deg)', fill:'#0054ff', offset:.32 },
        { transform:'translateY(2%)', fill:'#11a0ff', offset:.78 },
        { transform:'none', fill:'#050506' }
      ],{duration:490,delay:(glyphs.length-1-i)*40,easing:'ease-in-out'}));
    }
  }

  const sizeObserver=typeof ResizeObserver!=='undefined' ? new ResizeObserver(measure) : null;
  const positionObserver=typeof IntersectionObserver!=='undefined' ? new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }) : null;
  sizeObserver?.observe(host);
  sizeObserver?.observe(canvas);
  positionObserver?.observe(host);
  window.addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',sync);
  tap.addEventListener('click',tapBeat);
  measure();

  return {
    update(next={}) {
      if(!alive) return;
      if('playing' in next) playing=!!next.playing;
      if(Number.isFinite(next.progress)) progress=Math.max(0,Math.min(1,next.progress));
      if('reduced' in next && !!next.reduced!==reducedMotion) {
        reducedMotion=!!next.reduced;
        frame.classList.toggle('px-still',reducedMotion);
        tap.style.removeProperty('--bounce');
        tapped=-Infinity;
        cancelTap();
        sync();
      }
    },
    destroy() {
      if(!alive) return;
      alive=false;
      cancelAnimationFrame(raf);
      cancelTap();
      sizeObserver?.disconnect();
      positionObserver?.disconnect();
      window.removeEventListener('resize',measure);
      document.removeEventListener('visibilitychange',sync);
      tap.removeEventListener('click',tapBeat);
      frame.remove();
      canvas.remove();
      canvas.width=canvas.height=0;
    }
  };
}
