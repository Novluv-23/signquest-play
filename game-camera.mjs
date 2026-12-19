import {features} from "./dtw.mjs?v=06";

// One transferable image at a time. Retire both detector and stream on exit.
// Tag frames *before* inference so a late response can't leak into another run.
export class GameCamera {
  constructor(receive, lost) {
    this.receive=receive;
    this.lost=lost;
    this.token=0;
    this.epoch=0;
  }
  reset() {
    this.epoch++;
    this.lastTime=-1;
    this.worker?.postMessage({type:"reset"});
  }
  stop() {
    this.token++;
    this.cancel?.();
    this.cancel=null;
    this.worker?.terminate();
    if(this.stream) for(const t of this.stream.getTracks()){
      t.onended=null;
      t.stop();
    }
    this.worker=this.stream=this.flight=this.preparing=null;
    this.ready=false;
    this.reset();
  }
  warm() {
    if(!this.preparing) this.preparing=this.prepareWorker();
    return this.preparing;
  }
  async prepareWorker() {
    const token=this.token;
    const current=()=>this.token===token;
    const worker=this.worker=new Worker(globalThis.cameraURL||new URL("./camera.js",import.meta.url));
    await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>fail("追踪模型启动超时，请重试。"),45000);
        const finish=()=>{clearTimeout(timeout); this.cancel=null; resolve();};
        this.cancel=finish;
        const fail=message=>{
          if(!current()) return;
          if(!this.cancel) return this.lost(message);
          clearTimeout(timeout);
          this.cancel=null;
          reject(Error(message));
        };
        worker.onerror=()=>fail("本地追踪模块无法启动，请使用新版 Chrome 或 Edge。");
        worker.onmessage=({data})=>{
          if(!current()) return;
          if(data.type==="ready") return finish();
          if(data.type==="error") return fail("追踪模型出错，请重新启动摄像头。");
          const flight=this.flight;
          this.flight=null;
          if(!flight || flight.epoch!==this.epoch || data.t!==flight.t) return;
          const {t,anchor,points,aspect,sides}=data;
          const frame={t,h:[],sides:[]};
          if(anchor) points.forEach((p,i)=>{
            const v=features(p,anchor,aspect);
            if(v) {frame.h.push(v);frame.sides.push(sides[i]);}
          });
          this.receive(frame,data,flight);
        };
    });
    return current();
  }
  async open(status) {
    const token=this.token;
    const current=()=>this.token===token;
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw Error("请在双击打开的离线文件或本机地址中允许摄像头。");
      status("正在启动本机手部和肩部追踪…");
      await this.warm();
      if(!current()) return;
      status("请允许摄像头访问，保持双肩和手入镜。");
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        width:{ideal:640},height:{ideal:480},facingMode:"user"
      }});
      if(!current()) {stream.getTracks().forEach(t=>t.stop());return;}
      this.stream=stream;
      for(const t of stream.getTracks()) t.onended=()=>{if(current()) this.lost("摄像头已断开。");};
      this.ready=true;
      this.lastTime=-1;
      return stream;
    } catch(e) {
      if(!current()) return;
      this.stop();
      throw Error(e.name==="NotAllowedError"?"浏览器没有摄像头权限。":
        e.name==="NotReadableError"||e.name==="NotFoundError"?"未连接摄像头，或设备正被占用。":e.message);
    }
  }
  async pump(video,context,mediaTime){
    if(!this.ready || this.flight || video.readyState<2 || video.currentTime===this.lastTime) return;
    this.lastTime=video.currentTime;
    const request=this.flight={epoch:this.epoch,context,mediaTime,t:performance.now()};
    try {
      const frame=await createImageBitmap(video);
      if(this.flight!==request || this.epoch!==request.epoch) {
        frame.close();
        if(this.flight===request) this.flight=null;
        return;
      }
      this.worker.postMessage({t:request.t,frame},[frame]);
    } catch {
      if(this.flight===request) this.lost("摄像头画面读取失败。");
    }
  }
}
