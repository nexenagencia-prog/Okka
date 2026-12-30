;(()=>{
 const icon='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>'
 for(const anchor of [$('projects'),$('touchTools')?.firstElementChild]){
  if(!anchor)continue
  const b=document.createElement('button')
  b.title='Câmera';b.setAttribute('aria-label',b.title);b.innerHTML=icon
  b.onclick=openCamera
  if(anchor.id==='projects')anchor.before(b)
  else anchor.after(b)
 }

 // Bake only pixel-local operations. Spatial filters and
 // scene matching need the frame. Grain is applied after the color table.
 function independent(s,ref){
  const local=p=>!p||!['sharp','texture','clarity','haze','vignette','radial','gradient','brush','spots','retouch','skyMask','glare','zones','portrait','protect','skin'].some(k=>p[k])
  return !ref?.curves&&local(s)&&local(ref?.look)
 }

 function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,desynchronized:true})
  if(!gl)return null
  const program=gl.createProgram()
  function shader(type,code){
   const sh=gl.createShader(type)
   gl.shaderSource(sh,'#version 300 es\n'+code);gl.compileShader(sh)
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,`
   out vec2 uv;
   void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    uv=vec2(p.x,1.-p.y);
    gl_Position=vec4(2.*p-1.,0.,1.);
   }`)
  shader(gl.FRAGMENT_SHADER,`
   precision highp float;
   in vec2 uv;
   uniform highp sampler2D camera;
   uniform highp sampler3D colors;
   uniform float amount,grain;
   uniform bool scene;
   out vec4 pixel;
   void main(){
    vec3 rgb=texture(camera,uv).rgb;
    vec3 pos=rgb*255.;
    if(scene){
     vec3 match=texture(colors,(pos/16.+.5)/17.).rgb;
     rgb=clamp(mix(rgb,match,amount),0.,1.);
    }else{
     vec3 index=pos*.25+max(pos-252.,0.)/12.;
     rgb=texture(colors,(index+.5)/65.).rgb;
    }
    if(grain>0.){
     vec3 h=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
     h+=dot(h,h.yxz+33.33);
     vec3 noise=fract((h.xxy+h.yxx)*h.zyx);
     float l=dot(rgb,vec3(.25,.5,.25));
     rgb+=(dot(noise,vec3(2.))-3.)*grain*(.25+3.*l*(1.-l));
    }
    pixel=vec4(rgb,1.);
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
  gl.useProgram(program)
  function texture(unit,type,name){
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(type,gl.createTexture())
   gl.texParameteri(type,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   gl.texParameteri(type,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(type,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(type,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.uniform1i(gl.getUniformLocation(program,name),unit)
  }
  texture(1,gl.TEXTURE_3D,'colors');texture(0,gl.TEXTURE_2D,'camera')
  const loc=name=>gl.getUniformLocation(program,name)
  const scene=loc('scene'),amount=loc('amount'),noise=loc('grain')
  let width=0,height=0
  return {
   update(data,adaptive,mix,grain){
    gl.activeTexture(gl.TEXTURE1)
    if(adaptive){
     const rgba=new Float32Array(17**3*4)
     for(let i=0,j=0;i<data.length;i+=3,j+=4){
      rgba[j]=data[i]/255;rgba[j+1]=data[i+1]/255;rgba[j+2]=data[i+2]/255;rgba[j+3]=1
     }
     gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA16F,17,17,17,0,gl.RGBA,gl.FLOAT,rgba)
    }else gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,65,65,65,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.buffer))
    gl.uniform1i(scene,adaptive?1:0);gl.uniform1f(amount,mix);gl.uniform1f(noise,grain/255)
    gl.activeTexture(gl.TEXTURE0)
    return gl.getError()===gl.NO_ERROR
   },
   draw(video){
    const firstUpload=!width
    gl.viewport(0,0,canvas.width,canvas.height)
    if(width!==video.videoWidth||height!==video.videoHeight){
     width=video.videoWidth;height=video.videoHeight
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video)
    }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,video)
    gl.drawArrays(gl.TRIANGLES,0,3)
    return !firstUpload||gl.getError()===gl.NO_ERROR
   },
   dispose(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
  }
 }

 function openCamera(){
  if(modal.open)modal.close()
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label','Câmera NIVES')
  dialog.style.cssText='position:fixed;inset:0;margin:auto;width:100vw;height:100%;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#101011;color:white;overflow:hidden;transform:none'
  const root=dialog.appendChild(document.createElement('div')).attachShadow({mode:'open'})
  root.innerHTML=`
   <style>
   *{box-sizing:border-box}
   :host{display:block;height:100%;font:14px system-ui;color-scheme:dark}
   main{height:100%;display:grid;grid-template:48px minmax(0,1fr) 84px / 248px minmax(0,1fr);gap:10px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
   header,footer,nav,label,section{display:flex;align-items:center;justify-content:space-between;gap:8px}
   header{grid-column:1/-1}header strong{letter-spacing:.08em;font-size:13px}
   button,select{font:inherit;color:inherit;border:0;border-radius:12px;background:#ffffff0d;padding:10px 13px;cursor:pointer;min-height:40px;max-width:100%}
   button:hover{background:#ffffff20}button[aria-pressed=true]{background:#ececed;color:#171718}
   button:disabled{opacity:.4;cursor:default}
   figure{margin:0;position:relative;background:black;border-radius:16px;overflow:hidden}
   video,canvas{position:absolute;inset:0;background:black;width:100%;height:100%;object-fit:contain}
   section{position:absolute;inset:0;justify-content:center;flex-direction:column;text-align:center;padding:14px;background:#151517}
   aside{grid-area:2/1/4/2;background:#1d1d20;padding:12px;display:flex;flex-direction:column;gap:12px;border-radius:18px;min-height:0;overflow:hidden}
   nav{background:#111113;border-radius:14px;padding:3px}nav button{flex:1;background:none}
   article{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
   #looks button{width:100%;text-align:left;margin-bottom:4px}
   #controls{padding:0 4px}label,small{margin:12px 0 5px;display:flex;justify-content:space-between}small,output{color:#bebec4;font-variant-numeric:tabular-nums}
   input{width:100%;margin:0;accent-color:white;height:26px}
   footer{justify-content:center;position:relative}
   #snap{width:68px;height:68px;border-radius:50%;border:3px solid white;background:white;box-shadow:inset 0 0 0 4px #101011}
   #snap:active{transform:scale(.92)}
   #name{position:absolute;left:4px;max-width:35%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
   #notice{position:absolute;bottom:5px;left:50%;transform:translateX(-50%);background:#111c;border-radius:10px;padding:8px;text-align:center}
   [hidden],#notice:empty{display:none}
   @media(max-width:700px) and (orientation:portrait){
    main{grid-template:44px minmax(0,1fr) 74px/clamp(98px,29vw,155px) minmax(0,1fr);gap:6px;padding-inline:5px}
    aside{padding:5px;gap:6px;font-size:12px}
    nav{flex-direction:column;gap:2px}
    nav button,select,#auto{width:100%;padding:5px}
    #looks button{padding:6px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    label,small{flex-wrap:wrap;gap:1px}#controls{padding:0}
    #name{font-size:11px}header strong{font-size:11px}
   }
   @media(max-height:510px){main{grid-template:40px minmax(0,1fr) 56px/200px minmax(0,1fr);gap:5px}#snap{width:54px;height:54px}aside{padding:6px;gap:4px}}
   </style>
   <main>
    <header><button id="exit">‹ Voltar</button><strong>NIVES</strong><button id="swap" disabled>Trocar câmera</button></header>
    <figure><video muted playsinline></video><canvas hidden></canvas><canvas id="gpu" hidden></canvas><section><span role="status"></span><button id="retry" hidden>Tentar novamente</button></section><div id="notice" role="status"></div></figure>
    <aside><nav><button id="presets">Presets</button><button id="settings">Ajustes</button></nav>
    <article id="looks"><select aria-label="Pasta de presets"></select><div></div></article>
    <article id="controls" hidden><button id="auto">Automático</button><div id="light"></div><div id="hardware"></div></article></aside>
    <footer><span id="name"></span><button id="snap" disabled aria-label="Fotografar"></button></footer>
   </main>`
  const q=s=>root.querySelector(s),video=q('video'),view=q('canvas'),snap=q('#snap'),folder=q('select')
  const screen=q('#gpu')
  let gpu
  const buffer=document.createElement('canvas'),ctx=buffer.getContext('2d',{willReadFrequently:true})
  const groups=new Map([['CAM',presetKeys('cam')],['PRO ONE',presetKeys('proOne')],['Neo',presetKeys('neo')],['Black Piano',presetKeys('blackPiano')],['Lifestyle',presetKeys('lifestyle')],['Outros presets',presetKeys('*').filter(k=>k!=='Original'&&!catalog.folders.some(f=>f.id===presetFolder(k)))]])
  for(const f of catalog.folders)groups.set(f.name+' · pessoais',presetKeys(f.id))
  for(const [name,keys] of groups)if(keys.length)folder.add(new Option(name,name))
  let selected='Original',settings=clean(),stream,frame,capture,photoOptions,epoch=0,devices=[],deviceId,revision=0
  function tab(looks){
   q('#looks').hidden=!looks;q('#controls').hidden=looks
   q('#presets').setAttribute('aria-pressed',looks);q('#settings').setAttribute('aria-pressed',!looks)
  }
  q('#presets').onclick=()=>tab(true);q('#settings').onclick=()=>tab(false);tab(true)
  function list(){
   const host=q('#looks div');host.replaceChildren()
   for(const key of ['Original',...groups.get(folder.value)]){
    const b=button(host,labelFor(key),()=>{selected=key;resetLight();list()})
    b.setAttribute('aria-pressed',key===selected)
   }
  }
  folder.onchange=()=>{list();q('#looks').scrollTop=0}
  function slider(host,title,min,max,step,value,fn){
   const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
   Object.assign(input,{type:'range',min,max,step,value})
   input.setAttribute('aria-label',title)
   out.value=input.value;label.append(title,out);host.append(label,input)
   input.oninput=()=>{out.value=input.value;fn(+input.value,input,out)}
  }
  function resetLight(){
   settings=settingsFor(selected,clean());revision++
   q('#name').textContent=labelFor(selected)
   q('#light').replaceChildren()
   for(const [k,title] of Object.entries({mix:'Intensidade',exposure:'Exposição',light:'Luminosidade',contrast:'Contraste',high:'Realces',shadow:'Sombras',temp:'Temperatura',sat:'Saturação'})){
    if(k==='mix'&&selected==='Original')continue
    slider(q('#light'),title,k==='mix'?0:-100,100,1,settings[k]??0,v=>{settings[k]=v;q('#auto').setAttribute('aria-pressed',false);revision++})
   }
  }
  list();resetLight()
  function hardware(track){
   const caps=track.getCapabilities?.()||{},actual=track.getSettings(),host=q('#hardware')
   host.replaceChildren()
   let queue=Promise.resolve()
   for(const [key,title] of Object.entries({iso:'ISO',aperture:'Abertura',exposureCompensation:'Compensação EV',zoom:'Zoom'})){
    const range=caps[key]
    if(!(range?.max>range?.min)){
     if(key==='iso'||key==='aperture'){
      const line=document.createElement('small')
      line.textContent=title+' · '+(actual[key]??'Sem controle manual');host.append(line)
     }
     continue
    }
    slider(host,title,range.min,range.max,range.step||.1,actual[key]??range.min,(value,input,out)=>{
     queue=queue.then(async()=>{
      if(track.readyState==='ended'||value!==+input.value)return
      const change={[key]:value}
      if(key==='iso'&&caps.exposureMode?.includes('manual'))change.exposureMode='manual'
      try{
       await track.applyConstraints({...track.getConstraints(),advanced:[change]})
       const applied=track.getSettings()[key]
       if(applied==null||Math.abs(applied-value)>(range.step||.1)/2)throw Error()
       q('#auto').setAttribute('aria-pressed',false);q('#notice').textContent=''
      }catch{
       input.value=track.getSettings()[key]??actual[key]??range.min;out.value=input.value
       q('#notice').textContent=title+' indisponível neste modo.'
      }
     })
    })
   }
   q('#auto').setAttribute('aria-pressed',actual.exposureMode!=='manual')
  }
  const workers=[]
  function cancelPreview(){
   if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frame)
   else cancelAnimationFrame(frame)
   for(const worker of workers.splice(0))worker.terminate()
  }
  function stop(){
   epoch++;cancelPreview();capture=photoOptions=null
   view.hidden=screen.hidden=true
   stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;snap.disabled=true
  }
  function status(msg,retry=false){
   q('section').hidden=!msg;q('section span').textContent=msg;q('#retry').hidden=!retry
  }
  function fail(msg){stop();status(msg,true)}
  async function start(id){
   stop();q('aside').inert=false
   const token=epoch
   q('#notice').textContent='';q('#swap').disabled=true;q('#hardware').replaceChildren()
   status('Abrindo câmera…')
   if(!navigator.mediaDevices?.getUserMedia)return fail('Abra a NIVES em HTTPS em um navegador com acesso à câmera.')
   try{
    const still=typeof ImageCapture==='function'&&ImageCapture.prototype.takePhoto
    const source=await navigator.mediaDevices.getUserMedia({audio:false,video:{
     ...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),width:{ideal:still?1920:4096},height:{ideal:still?1080:3072},frameRate:{ideal:30}
    }})
    if(token!==epoch)return source.getTracks().forEach(t=>t.stop())
    stream=source
    if(document.hidden){close();return}
    const track=stream.getVideoTracks()[0]
    // Some devices bind still size to stream size. Prefer the larger
    // sensor mode there, but keep the display pipeline independently sized.
    const caps=track.getCapabilities?.()||{}
    async function readSize(){
     try{
      const info=await capture?.getPhotoCapabilities?.()
      if(token!==epoch||!info)return
      const imageWidth=info.imageWidth?.max,imageHeight=info.imageHeight?.max
      if(imageWidth&&imageHeight)photoOptions={imageWidth,imageHeight}
     }catch{}
    }
    if(still)try{capture=new ImageCapture(track)}catch{}
    await readSize()
    if(token!==epoch)return
    const w=caps.width?.max,h=caps.height?.max
    if(w&&h&&w*h>(photoOptions?.imageWidth*photoOptions?.imageHeight||0)){
     await track.applyConstraints({...track.getConstraints(),width:{ideal:w},height:{ideal:h}}).catch(()=>{})
     if(token!==epoch)return
     await readSize()
     if(token!==epoch)return
    }
    deviceId=track.getSettings().deviceId
    track.onended=()=>{if(token===epoch)fail('Câmera desconectada.')}
    video.srcObject=stream;await video.play()
    if(token!==epoch)return
    const modes=track.getCapabilities?.().exposureMode
    if(modes?.includes('continuous')){
     await track.applyConstraints({...track.getConstraints(),advanced:[{exposureMode:'continuous'}]}).catch(()=>{})
     if(token!==epoch)return
    }
    hardware(track)
    navigator.mediaDevices.enumerateDevices?.().then(list=>{
     if(token!==epoch)return
     devices=list.filter(d=>d.kind==='videoinput'&&d.deviceId)
     q('#swap').disabled=devices.length<2
    }).catch(()=>{})
    const output=view.getContext('2d',{alpha:false})
    if(gpu===undefined)gpu=renderer(screen)
    screen.onwebglcontextlost=()=>{gpu=null;screen.hidden=true}
    const worker=new Worker('engine.js?preview=2')
    workers.push(worker)
    worker.onerror=()=>{if(token===epoch)fail('Falha na prévia. Tente novamente.')}
    let processing=false,last=-1,limit=960,fastFrames=0,ready=-1,baked=-1,lastGrid=-Infinity
    function sample(width,height){
     if(buffer.width!==width||buffer.height!==height){buffer.width=width;buffer.height=height}
     ctx.drawImage(video,0,0,width,height)
     return ctx.getImageData(0,0,width,height)
    }
    function renderFrame(w,h){
     const version=revision,ref=styles[settings.preset],mix=settings.mix/100
     const grain=(ref?.filmGrain||0)*mix
     const local=independent(settings,ref)&&!settings.auto
     const adaptive=!!ref?.curves&&!settings.auto&&!recipes.has(settings.preset)&&
      !['exposure','light','contrast','high','shadow','temp','sat'].some(k=>settings[k])
     if(gpu&&(local||adaptive)){
      // Scene matching refreshes independently of the display frame rate.
      if(!processing&&(ready!==version||(adaptive&&performance.now()-lastGrid>180))){
       processing=true
       const ratio=Math.min(1,160/Math.max(w,h))
       const pic=adaptive?sample(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio))):null
       worker.onmessage=({data})=>{
        processing=false
        if(token!==epoch||version!==revision||!gpu)return
        if(!data||!gpu.update(data,adaptive,mix,grain)){gpu=null;screen.hidden=true;return}
        ready=version;lastGrid=performance.now()
       }
       worker.postMessage({camera:adaptive?'grid':'table',pic,s:settings,ref},pic?[pic.data.buffer]:[])
      }
      if(ready!==version)return
      const k=Math.min(1,Math.max(1280,Math.min(2160,Math.max(screen.parentElement.clientWidth,screen.parentElement.clientHeight)*devicePixelRatio))/Math.max(w,h))
      const width=Math.round(w*k),height=Math.round(h*k)
      if(screen.width!==width||screen.height!==height){screen.width=width;screen.height=height}
      if(!gpu.draw(video)){gpu=null;screen.hidden=true;return}
      screen.hidden=false;view.hidden=true
      return
     }
     if(processing)return
     const k=Math.min(1,limit/Math.max(w,h))
     const width=Math.max(1,Math.round(w*k)),height=Math.max(1,Math.round(h*k))
     const bakedBefore=baked===version,started=performance.now(),pic=sample(width,height)
     processing=true
     worker.onmessage=({data})=>{
      processing=false
      if(token!==epoch||version!==revision)return
      if(local)baked=version
      if(view.width!==width||view.height!==height){view.width=width;view.height=height}
      output.putImageData(data,0,0)
      screen.hidden=true;view.hidden=false
      const duration=performance.now()-started
      if(duration>50&&(!local||bakedBefore)){limit=Math.max(800,limit-80);fastFrames=0}
      else if(duration<24){
       if(++fastFrames>=10){limit=Math.min(1440,limit+80);fastFrames=0}
      }else fastFrames=0
     }
     worker.postMessage({camera:local?'pixels':'full',refresh:!bakedBefore,grain,pic,s:settings,ref,ev:settings.auto?meter(pic.data):0},[pic.data.buffer])
    }
    function schedule(){
     frame=video.requestVideoFrameCallback?video.requestVideoFrameCallback(preview):requestAnimationFrame(preview)
    }
    function preview(now,meta){
     if(token!==epoch||q('aside').inert)return
     schedule()
     if(video.readyState<2||!video.videoWidth)return
     const time=meta?.mediaTime??video.currentTime
     if(time===last)return
     last=time
     if(snap.disabled){status('');snap.disabled=false}
     if(selected==='Original'&&!['exposure','light','contrast','high','shadow','temp','sat'].some(key=>settings[key])){
      view.hidden=screen.hidden=true;return
     }
     renderFrame(video.videoWidth,video.videoHeight)
    }
    schedule()
   }catch(e){
    if(token===epoch)fail(({NotAllowedError:'Permita a câmera nas configurações do site e do aparelho.',NotFoundError:'Nenhuma câmera encontrada.',NotReadableError:'Câmera ocupada. Feche outros apps que estejam usando a câmera.'})[e.name]||'Não foi possível abrir a câmera.')
   }
  }
  q('#swap').onclick=()=>start(devices[(devices.findIndex(d=>d.deviceId===deviceId)+1)%devices.length].deviceId)
  q('#retry').onclick=()=>start()
  q('#auto').onclick=()=>{if(stream?.active){resetLight();start(deviceId)}}
  function close(){stop();gpu?.dispose();dialog.close();dialog.remove();document.removeEventListener('visibilitychange',visibility)}
  function visibility(){if(document.hidden&&stream?.active)close()}
  document.addEventListener('visibilitychange',visibility)
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.oncancel=e=>{e.preventDefault();close()}
  q('#exit').onclick=close
  snap.onclick=async()=>{
   if(video.readyState<2)return
   const s=structuredClone(settings)
   const token=epoch
   cancelPreview();snap.disabled=true
   q('aside').inert=true;q('#swap').disabled=true
   status('Preparando foto…')
   try{
    let blob
    if(capture&&(!photoOptions||photoOptions.imageWidth*photoOptions.imageHeight>=video.videoWidth*video.videoHeight)){
     try{blob=await capture.takePhoto(photoOptions||{})}
     catch{if(photoOptions&&token===epoch)blob=await capture.takePhoto().catch(()=>null)}
    }
    if(token!==epoch)return
    if(!blob?.size){
     const photo=document.createElement('canvas')
     photo.width=video.videoWidth;photo.height=video.videoHeight
     photo.getContext('2d').drawImage(video,0,0)
     blob=await new Promise(resolve=>photo.toBlob(resolve,'image/jpeg',1))
    }
    if(token!==epoch)return
    if(!blob)throw Error()
    const file=new File([blob],'NIVES-'+Date.now()+({ 'image/png':'.png','image/webp':'.webp' }[blob.type]||'.jpg'),{type:blob.type})
    close()
    projectImport([{...item(file,file.name),s}])
   }catch{if(token===epoch)fail('Não foi possível capturar a foto.')}
  }
  document.body.append(dialog);dialog.showModal();start()
 }
})()
