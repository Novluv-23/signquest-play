export const WORDS = {
  you: {name: "你", hands: 1, minRange:0, tip: "伸出食指，向前指向对方，稍作停留。"},
  like: {name: "像", hands: 1, minRange:0.045, tip: "食指和中指并拢直立，掌心斜向前，轻碰脸颊两下。"},
  blanket: {name: "被子", hands: 2, tip: "双手从腹部一起提到胸前，像把被子盖好。"},
  comfort: {name: "舒服", hands: 1, tip: "一手张开，掌心贴近胸前，逆时针画一圈。"},
  good: {name:"好", hands:1, extra:true, minRange:0, tip:"在胸前握拳，竖起大拇指，稍停一下。"},
  what: {name:"什么", hands:1, extra:true, minRange:0.04, tip:"一手食指向上，左右晃动几下。"},
  friend: {name:"朋友", hands:2, extra:true, minRange:0.035, tip:"双手握拳竖起拇指，两个拇指靠拢轻碰两下。"},
  drink: {name:"喝", hands:1, extra:true, minRange:0.08, tip:"一手作握杯状，向嘴边抬起，模拟喝水。"},
  red: {name:"红色", hands:1, extra:true, minRange:0, tip:"伸出食指和中指，并拢后在嘴唇附近轻触。"},
  sleep: {name:"睡", hands:1, extra:true, minRange:0, tip:"一手平伸贴在脸侧，头向手掌轻靠。"}
};
// Keep the laboratory's word picker unchanged. Both pages accept backups of all signs.
export const VOCAB = {
  ...WORDS,
  wind:    {name:"风", hands:1, minRange:0.14},
  guess:   {name:"猜", hands:2, minRange:0},
  unknown: {name:"不明白", hands:1, minRange:0.12},
  wrist:   {name:"手腕", hands:2, minRange:0},
  perfume: {name:"香水", hands:1, minRange:0.05},
  scent:   {name:"芬芳", hands:1, minRange:0.025},
  love:    {name:"爱不释手", hands:2, minRange:0},
  heels:   {name:"高跟鞋", hands:2, minRange:0.05}
};
export const WINDOW = 4500, GAP = 450, MIN_FRAMES = 12, DEFAULT_LIMIT = 0.34;
const STEPS = 24, BAND = 5;
const JOINTS = [4, 8, 12, 16, 20, 2, 6, 10, 14, 18];
const WIDTH = 3 + JOINTS.length * 3 + 5;
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);

// Use an unmirrored camera coordinate system. Lengths all share the image width as unit.
export function features(landmarks, anchor, aspect) {
  const p = landmarks.map(({x,y,z})=>({x,y:y/aspect,z}));
  const size = (dist(p[0],p[9]) + dist(p[5],p[17]))/2;
  if (!(size > 0.012 && anchor.w > 0)) return null;
  const cx = (p[0].x+p[9].x)/2, cy = (p[0].y+p[9].y)/2;
  const v = [(cx-anchor.x)/anchor.w, (cy-anchor.y)/anchor.w, Math.log(size/anchor.w)];
  for (const k of JOINTS) {
    for (const axis of ["x","y","z"]) v.push((p[k][axis]-p[0][axis])/size);
  }
  for (let base=1; base<=17; base+=4) {
    const length = dist(p[base],p[base+1])+dist(p[base+1],p[base+2])+dist(p[base+2],p[base+3]);
    v.push(dist(p[base],p[base+3])/length);
  }
  return v.every(x=>Number.isFinite(x) && Math.abs(x)<20) ? v : null;
}

// The detector may reorder its hands or briefly label both as the same side.
// Associate each observation with at most one track using palm position,
// local finger geometry and a soft handedness hint. Never require a side label.
class HandTracks {
  constructor() { this.active=[]; this.next=1; }
  assign({t,h,sides=[]}) {
    this.active=this.active.filter(p=>t-p.t<=GAP);
    if (!h.length) return [];
    const choices=h.map((v,i)=>{
      const options=[{id:null,cost:1}];
      for (const p of this.active) {
        const dt=t-p.t;
        const jump=Math.hypot(v[0]-p.v[0],v[1]-p.v[1]);
        let shape=0;
        for (let j=3;j<WIDTH-5;j+=3) shape+=Math.abs(v[j]-p.v[j]);
        const cost=jump/Math.min(1.15,0.38+dt*0.0026)+
          Math.min(0.52,0.5*shape/JOINTS.length)+
          (p.side && sides[i] && p.side!==sides[i] ? 0.27 : 0);
        if (cost<1) options.push({id:p.id,cost});
      }
      return options;
    });
    let min=Infinity, ids;
    for(const left of choices[0]) for(const right of choices[1]||[{id:null,cost:0}]){
      if(left.id && left.id===right.id) continue;
      if(left.cost+right.cost<min){
        min=left.cost+right.cost;
        ids=[left.id,right.id];
      }
    }
    return h.map((v,i)=>{
      const id=ids[i]??this.next++;
      const previous=this.active.find(p=>p.id===id);
      const current={t,v,id,side:sides[i]||previous?.side};
      if(previous) Object.assign(previous,current);
      else this.active.push(current);
      return id;
    });
  }
}

function paths(frames,count) {
  if(count===2) {
    const points=frames.filter(f=>f.h.length===2).map(({t,h})=>({
      t,v:h[0][0]<=h[1][0]?h[0].concat(h[1]):h[1].concat(h[0])
    }));
    return [{id:0,points}];
  }
  const tracker=new HandTracks(), groups=new Map();
  for(const f of frames) {
    const ids=f.handIds??tracker.assign(f);
    ids.forEach((id,i)=>{
      if(!groups.has(id)) groups.set(id,{id,points:[]});
      groups.get(id).points.push({t:f.t,v:f.h[i]});
    });
  }
  return [...groups.values()];
}
const span = frames => frames.length<2 ? 0 : frames.at(-1).t-frames[0].t;

// Only for recording when two hands are visible. Keep one complete trajectory.
// For the static pointing demo favor a straight index and curled other fingers.
function recordingScore(word,points) {
  if(word==="you" || word==="what" || word==="good") {
    const index=WIDTH-4;
    return points.reduce((sum,{v})=>sum+(word==="good"?v[index-1]-v[index]:v[index])-
      (v[index+1]+v[index+2]+v[index+3])/3-0.04*v[1],0)/points.length;
  }
  if(word==="red" || word==="sleep") return -points.reduce((total,p)=>total+p.v[1],0)/points.length;
  return sequence(points,1).range[0];
}

export function capture(word, frames, duration) {
  const count = VOCAB[word].hands;
  const tracks=paths(frames,count).map(p=>p.points).sort((a,b)=>b.length-a.length);
  const viable=tracks.filter(p=>p.length>=MIN_FRAMES && p.length>=frames.length*0.65 &&
    span(p)>=Math.max(700,duration*0.62));
  if(viable.length>1) viable.sort((a,b)=>recordingScore(word,b)-recordingScore(word,a));
  const selected = viable[0]||tracks[0]||[];
  const ms = span(selected);
  if (selected.length<MIN_FRAMES || ms<700) {
    return {error: "只采到 "+selected.length+" 帧有效动作。请保持双肩和"+(count===2?"双手":"手")+"入镜，或延长录制时间。"};
  }
  if (selected.length<frames.length*0.65 || ms<duration*0.62 ||
      selected.some((f,i)=>i && f.t-selected[i-1].t>GAP)) {
    return {error:"动作跟踪中断，请让"+(count===2?"两只手都":"手和双肩")+"保持在画面内，再录一次。"};
  }
  const start = selected[0].t;
  const sample = {
    word, frames:selected.map(f=>({
      t: Math.round(f.t-start), v: f.v.map(x=>Math.round(x*10000)/10000)
    }))
  };
  const seq = prepare(sample).seq;
  if (seq.range.some(x=>x<(VOCAB[word].minRange??0.16)) ||
      (word==="love" && Math.max(...seq.range)<0.15)) {
    return {error:"手部移动幅度太小，请在录制期间做完一次完整动作。"};
  }
  return {sample};
}

export function validSample(s) {
  if (!s || typeof s.word!=="string" || !Object.hasOwn(VOCAB,s.word) ||
      !Array.isArray(s.frames) || s.frames.length<MIN_FRAMES || s.frames.length>350 ||
      !Number.isSafeInteger(s.created) || s.created<=0 || s.created>8640000000000000 ||
      typeof s.id!=="string" || !/^[a-zA-Z0-9-]{1,64}$/.test(s.id)) return false;
  return s.frames.every((f,i)=>f && Number.isInteger(f.t) &&
    (i===0 ? f.t===0 : f.t>s.frames[i-1].t && f.t-s.frames[i-1].t<=GAP) &&
    Array.isArray(f.v) && f.v.length===WIDTH*VOCAB[s.word].hands &&
    f.v.every(x=>Number.isFinite(x)&&Math.abs(x)<=20)) && span(s.frames)>=700 && span(s.frames)<=WINDOW;
}

// Align time by real capture timestamps first. Interpolation is only for DTW,
// never used to satisfy the minimum frame count shown on screen.
function sequence(frames,count) {
  const dim = WIDTH*count, data = new Float32Array(STEPS*dim);
  const duration = span(frames);
  let right = 1;
  for (let k=0; k<STEPS; k++) {
    const t = frames[0].t+duration*k/(STEPS-1);
    while (right<frames.length-1 && frames[right].t<t) right++;
    const a=frames[right-1], b=frames[right], f=(t-a.t)/(b.t-a.t);
    for (let j=0; j<dim; j++) data[k*dim+j] = a.v[j]+(b.v[j]-a.v[j])*f;
  }
  const range = [], motion = [];
  for (let s=0; s<dim; s+=WIDTH) {
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for (let i=s; i<data.length; i+=dim) {
      minX=Math.min(minX,data[i]); maxX=Math.max(maxX,data[i]);
      minY=Math.min(minY,data[i+1]); maxY=Math.max(maxY,data[i+1]);
    }
    const size=Math.hypot(maxX-minX,maxY-minY);
    range.push(size);
    // The signed area of the path closed by its end-to-start chord distinguishes
    // opposite loops. Averaging endpoints reduces the influence of wrist jitter.
    let area=0, dx=0, dy=0;
    for (let k=1;k<STEPS;k++) {
      const i=s+k*dim, j=i-dim;
      area+=(data[j]-data[s])*(data[i+1]-data[s+1])-(data[j+1]-data[s+1])*(data[i]-data[s]);
    }
    for (let k=0;k<3;k++) {
      const i=s+k*dim, j=s+(STEPS-1-k)*dim;
      dx+=(data[j]-data[i])/3;
      dy+=(data[j+1]-data[i+1])/3;
    }
    motion.push({dx,dy,net:Math.hypot(dx,dy),turn:area/(2*size*size+1e-6)});
  }
  let midX=0,midY=0;
  for(let i=0;i<data.length;i+=WIDTH){
    midX+=data[i]/(STEPS*count);midY+=data[i+1]/(STEPS*count);
  }
  return {data,range,motion,dim,count,duration,frames:frames.length,midX,midY};
}

export function prepare(sample) {
  const word=sample.word, seq=sequence(sample.frames,VOCAB[word].hands);
  function reflect(v){
    const hand=v.slice();
    hand[0]=-hand[0];
    for(let j=3;j<WIDTH-5;j+=3)hand[j]=-hand[j];
    return hand;
  }
  // Two-hand features are sorted by screen x, so reflecting a pair also
  // swaps the two blocks. A missing hand is never synthesised.
  if(seq.count===2){
    const reverse=sample.frames.map(({t,v})=>({
      t,v:reflect(v.slice(WIDTH)).concat(reflect(v.slice(0,WIDTH)))
    }));
    return {word,seq,rhythmMirror:sequence(reverse,2)};
  }
  const mirrored=sample.frames.map(({t,v})=>({t,v:reflect(v)}));
  const alternatives=[sequence(mirrored,1)];
  if(!VOCAB[word].extra || word==="red"){
    // A player can switch hands while keeping the same path through space.
    // Keep displacement and reflect the hand shape about the new centre.
    const xs=sample.frames.map(f=>f.v[0]);
    const shift=Math.min(...xs)+Math.max(...xs);
    mirrored.forEach(({v},i)=>{v[0]=xs[i]-shift;});
    alternatives.push(sequence(mirrored,1));
  }
  return {word,seq,alternatives};
}

function frameCost(a,b,i,j,dim,offsetX,offsetY,adapt,swap=false) {
  let sum = 0;
  for (let k=0; k<dim; k+=WIDTH) {
    const u=i*dim+k, v=j*dim+(swap?WIDTH-k:k);
    const x=a[u]-b[v]-offsetX, y=a[u+1]-b[v+1]-offsetY, z=a[u+2]-b[v+2];
    let shape=0, curl=0;
    for (let c=3; c<WIDTH-5; c++) {
      const d = a[u+c]-b[v+c];
      shape += d*d*(c%3===2 ? 0.55 : 1);
    }
    for (let c=WIDTH-5; c<WIDTH; c++) {
      const d = a[u+c]-b[v+c];
      curl += d*d;
    }
    // Across players, hand tilt and depth vary more than finger flexion.
    const pos=Math.sqrt(x*x+y*y), pose=Math.sqrt(shape/JOINTS.length), bend=Math.sqrt(curl/5);
    sum += adapt ? .48*pos+.07*Math.abs(z)+.30*pose+.56*bend
                 : .62*pos+.10*Math.abs(z)+.44*pose+.38*bend;
  }
  // At a contact or wrist crossing, horizontal order can change from
  // one frame to the next. Account for either pairing near the crossing.
  if(adapt && !swap && dim===2*WIDTH && (Math.abs(a[i*dim]-a[i*dim+WIDTH])<.2 ||
      Math.abs(b[j*dim]-b[j*dim+WIDTH])<.2)){
    return Math.min(sum/2,.02+frameCost(a,b,i,j,dim,offsetX,offsetY,adapt,true));
  }
  return sum/(dim/WIDTH);
}

// Symmetric step weights give every complete alignment the same divisor.
function dtw(a,b, rhythm=false, upper=Infinity) {
  let penalty = 0;
  for (let k=0;k<a.count;k++) {
    const x=a.range[k], y=b.range[k];
    const ref=a.motion[k], cur=b.motion[k];
    // Small movement of a supporting hand varies across performances.
    const support=rhythm && a.count===2 && x<.30 && a.range[1-k]>2*x;
    if (!support && x>0.14 && y<x*(rhythm ? .28 : .40)) return Infinity;
    if (!support && ref.net>0.20 && ref.net>0.65*x &&
        ref.dx*cur.dx+ref.dy*cur.dy<(rhythm ? .10 : .20)*ref.net*ref.net) return Infinity;
    if (!support && x>0.16 && Math.abs(ref.turn)>0.14 &&
        Math.sign(ref.turn)*cur.turn<0.035) {
      if(!rhythm || Math.sign(ref.turn)*cur.turn<-.045) return Infinity;
      penalty+=.04;
    }
    penalty += Math.abs(x-y)*(rhythm ? .115 : .18)/a.count;
  }
  // A limited constant shift absorbs stance and camera framing. Do not
  // normalise each frame independently: travel, shape and height still matter.
  const adjust=rhythm;
  const offsetX=adjust?Math.max(-.34,Math.min(.34,(a.midX-b.midX)*.80)):0;
  const offsetY=adjust?Math.max(-.23,Math.min(.23,(a.midY-b.midY)*.66)):0;
  // An alignment must cross each row. All remaining costs are nonnegative.
  const bound=(upper-penalty)*2*STEPS;
  if(bound<=0)return Infinity;
  let prev=new Float32Array(STEPS+1).fill(Infinity);
  let cur=new Float32Array(STEPS+1);
  prev[0]=0;
  for (let i=1; i<=STEPS; i++) {
    cur.fill(Infinity);
    let floor=Infinity;
    for (let j=Math.max(1,i-BAND);j<=Math.min(STEPS,i+BAND);j++) {
      const cost=frameCost(a.data,b.data,i-1,j-1,a.dim,offsetX,offsetY,rhythm);
      cur[j]=Math.min(prev[j-1]+2*cost,prev[j]+cost+0.018,cur[j-1]+cost+0.018);
      if(cur[j]<floor)floor=cur[j];
    }
    if(floor>=bound)return Infinity;
    [prev,cur]=[cur,prev];
  }
  return prev[STEPS]/(2*STEPS)+penalty;
}

function windows(frames,count,rhythm) {
  const latest=frames.at(-1)?.t;
  return paths(frames,count).flatMap(({id,points})=>{
    if(!points.length || latest-points.at(-1).t>(count===2?160:0)) return [];
    return segments(points,count,rhythm).map(c=>({...c,track:id}));
  });
}

function segments(seq,count,rhythm) {
  for (let i=seq.length-1;i>0;i--) {
    if (seq[i].t-seq[i-1].t>GAP) { seq=seq.slice(i); break; }
  }
  // Live play at 8–12 fps needs short windows. Template capture stays strict.
  const minFrames=rhythm?4:MIN_FRAMES,minMs=rhythm?280:700;
  if (seq.length<minFrames || span(seq)<minMs) return [];
  const starts = new Set([0]);
  for (const ms of [...(rhythm?[360,450,540,650,750]:[]),850,1150,1500,1900,2350,2850,3450,4000]) {
    const start = seq.findIndex(f=>f.t>=seq.at(-1).t-ms);
    if (seq.length-start>=minFrames && seq.at(-1).t-seq[start].t>=minMs) starts.add(start);
  }
  return Array.from(starts,i=>{
    const frames=seq.slice(i),chunk=sequence(frames,count);
    if(rhythm){
      // Do not mistake the single jump from the preceding pose for a dynamic sign.
      let moving=0;
      for(let j=1;j<frames.length&&moving<2;j++){
        const a=frames[j-1].v,b=frames[j].v;
        for(let k=0;k<count*WIDTH;k+=WIDTH){
          if(Math.hypot(a[k]-b[k],a[k+1]-b[k+1])>.006){moving++;break}
        }
      }
      chunk.moving=moving;
    }
    return chunk;
  });
}

export function match(frames,templates,limit=DEFAULT_LIMIT,rhythm=false) {
  const candidates={}, byWord={};
  let compared = false;
  for (const {word,seq,alternatives=[],rhythmMirror,origin} of templates) {
    const references=rhythm && rhythmMirror ? [seq,rhythmMirror] : [seq,...alternatives];
    const chunks=candidates[seq.count] ??= windows(frames,seq.count,rhythm);
    // Each physical hand and each template competes separately. An unrelated
    // second template must not increase the best distance for the other hand.
    for (const c of chunks) {
      if (c.duration<seq.duration*(rhythm ? .18 : .42) || c.duration>seq.duration*1.80) continue;
      if(rhythm && VOCAB[word].minRange!==0 && (c.moving<2 || Math.max(...c.range)<.022)) continue;
      compared = true;
      for (const reference of references) {
        const distance=dtw(reference,c,rhythm,byWord[word]?.distance)+(rhythm && c.frames<6 ? .025 : 0);
        if (distance<(byWord[word]?.distance??Infinity)) {
          byWord[word]={word,distance,frames:c.frames,ms:c.duration,track:c.track,mirrored:reference!==seq};
          if (origin) byWord[word].origin=origin;
        }
      }
    }
  }
  // Score the pair as a whole when the recent window actually contains
  // both hands and a plausible two-hand trajectory. Never infer a missing hand.
  if(rhythm && frames.at(-1)?.h.length===2 && candidates[2]?.length){
    const pair=Math.min(...Object.values(byWord).filter(x=>VOCAB[x.word].hands===2).map(x=>x.distance));
    if(frames.slice(-5).filter(x=>x.h.length===2).length>=4){
      for(const x of Object.values(byWord))if(VOCAB[x.word].hands===1)x.distance+=pair<=limit ? .15 : .08;
    }
  }
  const ranking=Object.values(byWord).sort((a,b)=>a.distance-b.distance);
  const [best,next]=ranking;
  let reason="";
  if (!templates.length) reason="请先录入动作模板";
  else if (!best && compared) reason="动作幅度或方向与模板不符";
  else if (!best && !candidates[1] && frames.at(-1)?.h.length===1) reason="请让双手同时入镜";
  else if (!best) reason="等待足够的连续动作帧";
  else if (best.distance>limit) reason="与模板距离过大";
  else if (next && next.distance-best.distance<(rhythm ? .018 : .045)) reason="两个动作过于接近";
  return {ranking, reason, result:reason?null:best};
}

export class Tracker {
  constructor() {
    this.frames=[];
    this.hands=new HandTracks();
    this.lastSeen=-Infinity;
    this.resetVotes();
  }
  resetVotes() {
    this.previous=null;
    this.confirmed=null;
    this.lastMatch=-Infinity;
    this.lastHit=-Infinity;
    this.report=null;
  }
  push(frame) {
    if (frame.t-this.lastSeen>GAP && this.frames.length) {
      this.frames=[];
      this.resetVotes();
    }
    if (frame.h.length) this.lastSeen=frame.t;
    if (frame.h.length || this.frames.length) this.frames.push({...frame,handIds:this.hands.assign(frame)});
    while (this.frames.length && frame.t-this.frames[0].t>WINDOW) this.frames.shift();
  }
  detect(t,templates,limit,rhythm=false) {
    if (t-this.lastMatch<(rhythm?80:120) || !this.frames.at(-1)?.h.length) return null;
    this.lastMatch=t;
    const start=performance.now();
    const report=match(this.frames,templates,limit??(rhythm ? .445 : DEFAULT_LIMIT),rhythm);
    this.report={...report,elapsed:performance.now()-start};
    const hit=report.result;
    let event=null;
    // A short but very clear sign can finish between two samples of the matcher.
    const clear=rhythm && hit && hit.distance<.245 && hit.ms>=300 &&
      (!report.ranking[1] || report.ranking[1].distance-hit.distance>.060);
    // A fleeting partial pose while lifting the second hand is not a finished sign.
    const stable=!rhythm || (hit && (hit.ms>=420 || hit.distance<.32));
    if (hit && (clear || (stable && hit.word===this.previous?.word && hit.track===this.previous.track))) {
      if (hit.word!==this.confirmed?.word || hit.track!==this.confirmed.track) event=hit;
      this.confirmed=hit;
      this.lastHit=t;
    } else if (t-this.lastHit>350) this.confirmed=null;
    this.previous=hit;
    return event;
  }
}
