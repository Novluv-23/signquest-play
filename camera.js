// Used by both the source worker and the standalone page. In the standalone
// build the runtime is bundled as JS, and its weights are passed as Blobs.
// No child resource in that build is resolved relative to a file: or blob: URL.
function createSQEngine(send,kit) {
  let hands,pose,anchor=null,lastPose=-Infinity,lastStamp=0;
  let dead=false,stage='启动',busy=false;
  const clean=()=>{
    for(const detector of [hands,pose])try{detector?.close()}catch{}
    hands=pose=null;
  };
  function report(e){
    if(!dead)send({type:'error',stage,message:String(e?.message||e).slice(0,600)});
  }
  async function init({assets,compat,portable}){
    stage='载入识别程序';
    const {FilesetResolver,HandLandmarker,PoseLandmarker}=kit?
      kit.vision():await import(new URL('vision_bundle.mjs',self.location.href).href);
    let wasm,simd,files;
    const read=async name=>{
      if(!assets?.[name]?.size)throw Error('未找到 '+name);
      return new Uint8Array(await assets[name].arrayBuffer());
    };
    stage='载入计算模块';
    if(kit){
      simd=!portable&&await FilesetResolver.isSimdSupported();
      const name=simd?'vision_wasm_internal.wasm':'vision_wasm_nosimd_internal.wasm';
      wasm=await read(name);
      files={wasmLoaderPath:'',wasmBinaryPath:name};
    }else{
      const base=new URL('.',self.location.href).href;
      files=await FilesetResolver.forVisionTasks(base.slice(0,-1));
      if(portable){
        files.wasmBinaryPath=base+'vision_wasm_nosimd_internal.wasm';
        files.wasmLoaderPath=base+'vision_wasm_nosimd_internal.js';
      }
    }
    async function create(Type,name,opts){
      const baseOptions=kit?{modelAssetBuffer:await read(name)}:
        {modelAssetPath:new URL(name,self.location.href).href};
      if(dead)return;
      const options={baseOptions,runningMode:'VIDEO',...opts};
      if(!kit)return Type.createFromOptions(files,options);
      if(compat && typeof document!=='undefined') options.canvas=document.createElement('canvas');
      // The vendored MediaPipe loader consumes and clears both globals on
      // each createFromOptions call. Give each task its own module instance.
      const oldModule=self.Module,oldFactory=self.ModuleFactory;
      try {
        self.Module={wasmBinary:wasm};
        self.ModuleFactory=simd?kit.fast():kit.portable();
        return await Type.createFromOptions(files,options);
      }finally{
        self.Module=oldModule;
        self.ModuleFactory=oldFactory;
      }
    }
    stage='载入手部模型';
    hands=await create(HandLandmarker,'hand_landmarker.task',{
      numHands:2,minHandDetectionConfidence:.45,minHandPresenceConfidence:.45,minTrackingConfidence:.45
    });
    if(dead)return clean();
    stage='载入肩部模型';
    pose=await create(PoseLandmarker,'pose_landmarker_lite.task',{
      numPoses:1,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.45
    });
    if(dead)return clean();
    wasm=null;
    stage='检查图形支持';
    const blank=typeof document==='undefined'?new OffscreenCanvas(320,240):document.createElement('canvas');
    blank.width=320;blank.height=240;
    blank.getContext('2d').fillRect(0,0,320,240);
    hands.detectForVideo(blank,0);
    pose.detectForVideo(blank,0);
    if(!dead)send({type:'ready'});
  }
  function shoulders(frame,t,aspect){
    if(t-lastPose>=165){
      lastPose=t;
      const p=pose.detectForVideo(frame,t).landmarks[0];
      if(p&&p[11].visibility>.5&&p[12].visibility>.5){
        const a=p[11],b=p[12],w=Math.hypot(a.x-b.x,(a.y-b.y)/aspect);
        if(w>.11&&w<1){
          const mix=anchor && t-anchor.t<650 ? .42 : 1;
          const blend=(k,x)=>mix*x+(1-mix)*(anchor?.[k]||0);
          anchor={x:blend('x',(a.x+b.x)/2),y:blend('y',(a.y+b.y)/(2*aspect)),w:blend('w',w),t};
        }
      }
    }
    if(anchor&&t-anchor.t>700)anchor=null;
    return anchor;
  }
  function receive(data){
    if(dead){data.frame?.close?.();return}
    if(data.type==='init'){
      if(busy)return;
      busy=true;
      init(data).catch(e=>{clean();report(e)});
      return;
    }
    if(data.type==='reset'){anchor=null;lastPose=-Infinity;return}
    const {frame,t}=data;
    try {
      // MediaPipe needs a strictly increasing timestamp even after an
      // exercise reset. Return the original timestamp for rhythm scoring.
      const stamp=lastStamp=Math.max(lastStamp+1,Math.round(t));
      const aspect=frame.width/frame.height;
      stage='定位双肩';
      const body=shoulders(frame,stamp,aspect);
      stage='识别手部';
      const result=hands.detectForVideo(frame,stamp);
      const points=result.landmarks;
      const sides=points.map((_,i)=>{
        const label=result.handedness?.[i]?.[0];
        return label?.score>=.7?label.categoryName:null;
      });
      send({type:'landmarks',t,points,sides,anchor:body,aspect});
    }catch(e){report(e)}
    finally{frame.close?.()}
  }
  return {receive,close(){dead=true;clean()}};
}
if(typeof document==='undefined'){
  const engine=createSQEngine(msg=>self.postMessage(msg),typeof sqPackKit==='function'?sqPackKit():null);
  self.onmessage=e=>engine.receive(e.data);
}

