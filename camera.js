// Classic worker so the MediaPipe loader can use importScripts for the local WASM runtime.
let hands, pose, lastPose=-Infinity, anchor=null;
const url = path=>self.assets?.[path] || new URL("./"+path.replace(/^wasm\//,""), self.location.href).href;
async function init() {
  const {FilesetResolver,HandLandmarker,PoseLandmarker}=await import(url("vision_bundle.mjs"));
  const files = await FilesetResolver.forVisionTasks("wasm");
  files.wasmLoaderPath=url(files.wasmLoaderPath);
  files.wasmBinaryPath=url(files.wasmBinaryPath);
  hands=await HandLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:url("hand_landmarker.task")},
    runningMode:"VIDEO",numHands:2,minHandDetectionConfidence:0.45,
    minHandPresenceConfidence:0.45,minTrackingConfidence:0.45
  });
  pose=await PoseLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:url("pose_landmarker_lite.task")},
    runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:0.45,
    minPosePresenceConfidence:0.45,minTrackingConfidence:0.45
  });
  // Exercise both models on an empty frame before requesting access to a camera.
  const blank = new OffscreenCanvas(320,240);
  blank.getContext("2d").fillRect(0,0,320,240);
  const frame=blank.transferToImageBitmap();
  try {
    hands.detectForVideo(frame,0);
    pose.detectForVideo(frame,0);
  } finally {frame.close();}
  self.postMessage({type:"ready"});
}

function shoulders(frame, t, aspect) {
  if (t-lastPose>=165) {
    lastPose=t;
    const p=pose.detectForVideo(frame,t).landmarks[0];
    if (p && p[11].visibility>0.5 && p[12].visibility>0.5) {
      const a=p[11], b=p[12];
      const w=Math.hypot(a.x-b.x,(a.y-b.y)/aspect);
      if (w>0.11 && w<1.0) {
        const mix=anchor && t-anchor.t<650 ? 0.42 : 1;
        const filter=(key,x)=>mix*x+(1-mix)*(anchor?.[key]||0);
        anchor={x:filter("x",(a.x+b.x)/2),y:filter("y",(a.y+b.y)/(2*aspect)),w:filter("w",w),t};
      }
    }
  }
  if (anchor && t-anchor.t>700) anchor=null;
  return anchor;
}
function fail(e) {
  self.postMessage({type:"error", message:String(e.message||e)});
}
self.onmessage=({data})=>{
  if (data.type==="reset") {anchor=null; lastPose=-Infinity; return;}
  const {frame,t}=data;
  try {
    const aspect=frame.width/frame.height;
    const body=shoulders(frame,t,aspect);
    const result=hands.detectForVideo(frame,t);
    const points=result.landmarks;
    // Only use a confident side as a hint for track association. Camera
    // mirroring conventions do not affect the comparisons.
    const sides=points.map((_,i)=>{
      const label=result.handedness?.[i]?.[0];
      return label?.score>=0.70 ? label.categoryName : null;
    });
    self.postMessage({type:"landmarks",t,points,sides,anchor:body,aspect});
  } catch (e) {fail(e);}
  finally {frame.close();}
};
init().catch(fail);
