import {features} from "./dtw.mjs";

function problem(stage,reason){
  const detail=String(reason?.message||reason||'').slice(0,600);
  console.warn('[SignQuest] '+stage,detail);
  const text=/webgl|opengl|gl_context|gl context|GL_INVALID|graphics context/i.test(detail)?
    '浏览器图形加速不可用。请在 Chrome 设置中开启图形加速并重启浏览器。':
    /fetch|load.*module|wasm.*load|network|importscript|未找到/i.test(detail)?
    '识别资源未能载入，请使用完整的独立网页或本机启动版。':
    '请重试，或使用本机启动版。';
  const error=new Error(stage+'失败。'+text);
  error.detail=detail;
  return error;
}
const mediaMessage=e=>({
  NotAllowedError:'未获得摄像头权限。请在 Chrome 和系统的隐私设置中允许摄像头。',
  SecurityError:'当前页面无法申请摄像头权限，请用本机启动版打开。',
  NotReadableError:'摄像头无法读取。请先关闭其他占用摄像头的程序。',
  NotFoundError:'没有找到可用的摄像头，请检查设备连接。',
  OverconstrainedError:'摄像头不支持当前分辨率，请换一个可用设备。'
}[e.name]||e.message);

// Keep at most one inference in flight. Camera access belongs to the game,
// independently of detector restarts. Neither mode records or uploads images.
export class GameCamera {
  constructor(receive,lost) {
    this.receive=receive;
    this.lost=lost;
    this.token=0;
    this.epoch=0;
    this.ready=false;
    this.compat=false;
  }
  reset() {
    this.epoch++;
    this.lastTime=-1;
    this.worker?.postMessage({type:'reset'});
  }
  releaseDetector(){
    this.cancel?.();
    this.cancel=null;
    clearTimeout(this.watchdog);
    const worker=this.worker;
    this.worker=this.flight=null;
    if(worker){
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      worker.terminate();
    }
  }
  stop() {
    this.token++;
    this.ready=false;
    this.releaseDetector();
    for(const t of this.stream?.getTracks()||[]){t.onended=null;t.stop()}
    this.stream=this.preparing=this.surface=this.ctx=this.status=null;
    this.compat=this.recovering=false;
    this.reset();
  }
  warm() {
    if(!this.preparing)this.preparing=this.initWithFallback();
    return this.preparing;
  }
  async initWithFallback(){
    const token=this.token;
    try{return await this.prepareWorker(false)}
    catch(e){
      if(token!==this.token)return false;
      this.releaseDetector();
      this.status?.('正在切换到兼容模式…');
      return this.prepareWorker(true,e);
    }
  }
  async recover(error){
    if(this.recovering)return;
    if(this.compat||!this.ready)return this.lost(error.message);
    const token=this.token;
    this.recovering=true;
    this.releaseDetector();
    this.status?.('识别暂时中断，正在切换到兼容模式…');
    try{
      this.preparing=this.prepareWorker(true,error);
      if(await this.preparing&&token===this.token){
        this.reset();
        if(this.waitingForPreview)this.startGuard();
      }
    }catch(e){
      if(token===this.token)this.lost(e.message);
    }finally{
      if(token===this.token)this.recovering=false;
    }
  }
  async prepareWorker(compat,cause){
    const portable=compat && /WebAssembly|wasm|simd|CompileError/i.test(cause?.detail||'');
    const token=this.token;
    this.compat=compat;
    let worker;
    try{
      worker=this.worker=globalThis.sqCameraWorker?
        globalThis.sqCameraWorker(compat):new Worker(new URL('./camera.js',import.meta.url));
    }catch(e){throw problem('创建识别环境',e)}
    const current=()=>this.token===token&&this.worker===worker;
    return new Promise((resolve,reject)=>{
      let pending=true;
      const timeout=setTimeout(()=>fail('等待模型启动','初始化超时'),20000);
      const finish=(value,error)=>{
        if(!pending)return;
        pending=false;clearTimeout(timeout);this.cancel=null;
        if(error)reject(error);else resolve(value);
      };
      this.cancel=()=>finish(false);
      const fail=(stage,detail)=>{
        if(!current())return;
        const e=problem(stage,detail);
        if(pending)return finish(false,e);
        this.recover(e);
      };
      worker.onerror=e=>fail('启动识别程序',e.message);
      worker.onmessageerror=()=>fail('读取模型结果','消息格式错误');
      worker.onmessage=({data})=>{
        if(!current())return;
        if(data.type==='ready')return finish(true);
        if(data.type==='error')return fail(data.stage||'运行手语模型',data.message);
        if(data.type!=='landmarks')return;
        const flight=this.flight;
        if(!flight||data.t!==flight.t)return;
        clearTimeout(this.watchdog);
        this.flight=null;
        this.waitingForPreview=false;
        if(flight.epoch!==this.epoch)return;
        const {t,anchor,points,aspect,sides}=data;
        const frame={t,h:[],sides:[]};
        if(anchor)points.forEach((p,i)=>{
          const v=features(p,anchor,aspect);
          if(v){frame.h.push(v);frame.sides.push(sides[i])}
        });
        this.receive(frame,data,flight);
      };
      try{worker.postMessage({type:'init',compat,portable,assets:globalThis.sqCameraAssets?.()})}
      catch(e){fail('读取识别资源',e)}
    });
  }
  async open(status){
    const token=this.token;
    const current=()=>this.token===token;
    this.status=status;
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw Error('当前页面不能使用摄像头，请用本机启动版打开。');
      status('正在检查手部和肩部模型…');
      if(!await this.warm()||!current())return;
      status('请允许摄像头访问，保持双肩和手入镜。');
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        width:{ideal:640},height:{ideal:480},facingMode:'user'
      }});
      if(!current()){stream.getTracks().forEach(t=>t.stop());return}
      this.stream=stream;
      for(const t of stream.getTracks())t.onended=()=>{if(current())this.lost('摄像头已断开。')};
      this.lastTime=-1;
      return stream;
    }catch(e){
      if(!current())return;
      this.stop();
      throw Error(mediaMessage(e));
    }
  }
  // Wait until the visible preview can actually render a frame. A rejected
  // play() cannot be treated as a working camera.
  async attach(preview,game){
    const stream=this.stream;
    if(!stream)return false;
    const token=this.token;
    preview.srcObject=game.srcObject=stream;
    let timer;
    try{
      game.play().catch(()=>{});
      await Promise.race([preview.play(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('摄像头没有返回画面，请检查镜头是否被占用。')),9000)
      })]);
      if(stream!==this.stream||this.token!==token)return false;
      this.ready=true;
      this.waitingForPreview=true;
      this.startGuard();
      return true;
    }catch(e){
      if(token!==this.token)return false;
      this.stop();
      throw Error(e.name==='NotAllowedError'?'浏览器阻止了摄像头预览，请点击重试。':e.message);
    }finally{clearTimeout(timer)}
  }
  startGuard(){
    clearTimeout(this.watchdog);
    const token=this.token;
    this.watchdog=setTimeout(()=>{
      if(token===this.token&&this.ready)this.recover(problem('读取摄像头画面','等待首帧超时'));
    },10000);
  }
  async pump(video,context,mediaTime){
    if(!this.ready||this.recovering||this.flight||video.readyState<2||!video.videoWidth||
      !video.videoHeight||video.currentTime===this.lastTime)return;
    this.lastTime=video.currentTime;
    const request=this.flight={epoch:this.epoch,context,mediaTime,t:performance.now()};
    clearTimeout(this.watchdog);
    this.watchdog=setTimeout(()=>{
      if(this.flight===request)this.recover(problem('处理摄像头画面','模型长时间未返回结果'));
    },8000);
    try{
      // Normalise Mac camera/continuity camera pixel formats and resolutions
      // before crossing threads. Keep the full image and its original aspect.
      if(!this.surface){
        this.surface=document.createElement('canvas');
        this.ctx=this.surface.getContext('2d',{alpha:false,willReadFrequently:true});
      }
      const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
      const width=Math.max(1,Math.round(video.videoWidth*scale)),height=Math.max(1,Math.round(video.videoHeight*scale));
      if(this.surface.width!==width||this.surface.height!==height){
        this.surface.width=width;this.surface.height=height;
      }
      this.ctx.drawImage(video,0,0,width,height);
      const frame=this.worker.direct?this.surface:await createImageBitmap(this.surface);
      if(this.flight!==request||this.epoch!==request.epoch){
        frame.close?.();
        if(this.flight===request){clearTimeout(this.watchdog);this.flight=null}
        return;
      }
      this.worker.postMessage({t:request.t,frame},this.worker.direct?[]:[frame]);
    }catch(e){
      if(this.flight===request)this.recover(problem('转换摄像头画面',e));
    }
  }
}

