;(()=>{
 const icon='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>'
 for(const anchor of [$('projects'),$('touchTools')?.firstElementChild]){
  if(!anchor)continue
  const b=document.createElement('button')
  b.title='Câmera';b.setAttribute('aria-label',b.title);b.innerHTML=icon
  b.onclick=openCamera
  anchor.after(b)
 }

 function openCamera(){
  if(modal.open)modal.close()
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label','Câmera NEO1')
  dialog.style.cssText='position:fixed;inset:0;margin:auto;width:100vw;height:100%;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#101011;color:white;overflow:hidden;transform:none'
  const root=dialog.appendChild(document.createElement('div')).attachShadow({mode:'open'})
  root.innerHTML=`
   <style>
   *{box-sizing:border-box}
   :host{display:block;height:100%;font:14px system-ui;color-scheme:dark}
   main{height:100%;display:grid;grid-template:48px minmax(0,1fr) 84px / minmax(0,1fr) 268px;gap:10px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
   header,footer,nav,label,section{display:flex;align-items:center;justify-content:space-between;gap:8px}
   header{grid-column:1/-1}header strong{letter-spacing:.08em;font-size:13px}
   button,select{font:inherit;color:inherit;border:0;border-radius:12px;background:#ffffff0d;padding:10px 13px;cursor:pointer;min-height:40px;max-width:100%}
   button:hover{background:#ffffff20}button[aria-pressed=true]{background:#ececed;color:#171718}
   button:disabled{opacity:.4;cursor:default}
   figure{margin:0;position:relative;background:black;border-radius:16px;overflow:hidden}
   canvas{width:100%;height:100%;object-fit:contain}
   section{position:absolute;inset:0;justify-content:center;flex-direction:column;text-align:center;padding:14px;background:#151517}
   aside{grid-area:2/2/4/3;background:#1d1d20;padding:12px;display:flex;flex-direction:column;gap:12px;border-radius:18px;min-height:0;overflow:hidden}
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
    main{grid-template:44px minmax(0,1fr) min(27dvh,220px) 74px/100%;gap:7px}
    aside{grid-area:3/1;padding:8px;gap:6px}
    #looks button{width:49%;margin-right:1%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
   }
   @media(max-height:510px){main{grid-template:40px minmax(0,1fr) 56px/minmax(0,1fr) 215px;gap:5px}#snap{width:54px;height:54px}aside{padding:6px;gap:4px}}
   </style>
   <main>
    <header><button id="exit">‹ Voltar</button><strong>NEO1</strong><button id="swap" disabled>Trocar câmera</button></header>
    <figure><video muted playsinline hidden></video><canvas></canvas><section><span role="status"></span><button id="retry" hidden>Tentar novamente</button></section><div id="notice" role="status"></div></figure>
    <aside><nav><button id="presets">Presets</button><button id="settings">Ajustes</button></nav>
    <article id="looks"><select aria-label="Pasta de presets"></select><div></div></article>
    <article id="controls" hidden><button id="auto">Automático</button><div id="light"></div><div id="hardware"></div></article></aside>
    <footer><span id="name"></span><button id="snap" disabled aria-label="Fotografar"></button></footer>
   </main>`
  const q=s=>root.querySelector(s),video=q('video'),view=q('canvas'),snap=q('#snap'),folder=q('select')
  const buffer=document.createElement('canvas'),ctx=buffer.getContext('2d',{willReadFrequently:true})
  const groups=new Map([['CAM',seasonKeys.filter(isCam)],['Outros presets',Object.keys(styles).filter(k=>k!=='Original'&&!isCam(k))]])
  for(const f of catalog.folders)groups.set(f.name+' · pessoais',catalog.entries.filter(e=>e.folder===f.id).map(e=>e.id))
  for(const [name,keys] of groups)if(keys.length)folder.add(new Option(name,name))
  let selected='Original',settings=clean(),stream,worker,frame,epoch=0,devices=[],deviceId,revision=0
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
       await track.applyConstraints({advanced:[change]})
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
  function stop(){
   epoch++;cancelAnimationFrame(frame);worker?.terminate()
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
   if(!navigator.mediaDevices?.getUserMedia)return fail('Abra a NEO1 em HTTPS em um navegador com acesso à câmera.')
   try{
    const source=await navigator.mediaDevices.getUserMedia({audio:false,video:{
     ...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),width:{ideal:3840},height:{ideal:2160}
    }})
    if(token!==epoch)return source.getTracks().forEach(t=>t.stop())
    stream=source
    if(document.hidden){close();return}
    const track=stream.getVideoTracks()[0]
    deviceId=track.getSettings().deviceId
    track.onended=()=>{if(token===epoch)fail('Câmera desconectada.')}
    video.srcObject=stream;await video.play()
    if(token!==epoch)return
    const modes=track.getCapabilities?.().exposureMode
    if(modes?.includes('continuous')){
     await track.applyConstraints({advanced:[{exposureMode:'continuous'}]}).catch(()=>{})
     if(token!==epoch)return
    }
    hardware(track)
    navigator.mediaDevices.enumerateDevices?.().then(list=>{
     if(token!==epoch)return
     devices=list.filter(d=>d.kind==='videoinput'&&d.deviceId)
     q('#swap').disabled=devices.length<2
    }).catch(()=>{})
    worker=new Worker('engine.js')
    worker.onerror=()=>{if(token===epoch)fail('Falha na prévia. Tente novamente.')}
    let sent
    function preview(){
     if(token!==epoch)return
     if(video.readyState<2){frame=requestAnimationFrame(preview);return}
     const w=video.videoWidth,h=video.videoHeight,k=Math.min(1,640/Math.max(w,h))
     const width=Math.round(w*k),height=Math.round(h*k)
     if(view.width!==width||view.height!==height){view.width=buffer.width=width;view.height=buffer.height=height}
     ctx.drawImage(video,0,0,width,height)
     const data=ctx.getImageData(0,0,width,height)
     sent=revision
     worker.postMessage({pic:data,s:settings,ref:styles[settings.preset],ev:meter(data.data)},[data.data.buffer])
    }
    worker.onmessage=e=>{
     if(token!==epoch)return
     if(sent===revision){
      view.getContext('2d').putImageData(e.data,0,0)
      status('');snap.disabled=false
     }
     frame=requestAnimationFrame(preview)
    }
    preview()
   }catch(e){
    if(token===epoch)fail(({NotAllowedError:'Permita a câmera nas configurações do site e do aparelho.',NotFoundError:'Nenhuma câmera encontrada.',NotReadableError:'Câmera ocupada. Feche outros apps que estejam usando a câmera.'})[e.name]||'Não foi possível abrir a câmera.')
   }
  }
  q('#swap').onclick=()=>start(devices[(devices.findIndex(d=>d.deviceId===deviceId)+1)%devices.length].deviceId)
  q('#retry').onclick=()=>start()
  q('#auto').onclick=()=>{if(stream?.active){resetLight();start(deviceId)}}
  function close(){stop();dialog.close();dialog.remove();document.removeEventListener('visibilitychange',visibility)}
  function visibility(){if(document.hidden&&stream?.active)close()}
  document.addEventListener('visibilitychange',visibility)
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.oncancel=e=>{e.preventDefault();close()}
  q('#exit').onclick=close
  snap.onclick=async()=>{
   if(video.readyState<2)return
   const photo=document.createElement('canvas'),s=structuredClone(settings)
   photo.width=video.videoWidth;photo.height=video.videoHeight
   const token=epoch
   cancelAnimationFrame(frame);worker.terminate();snap.disabled=true
   q('aside').inert=true;q('#swap').disabled=true
   status('Preparando foto…')
   try{
    photo.getContext('2d').drawImage(video,0,0)
    const blob=await new Promise(resolve=>photo.toBlob(resolve,'image/jpeg',.98))
    if(token!==epoch)return
    if(!blob)throw Error()
    const file=new File([blob],'NEO1-'+Date.now()+'.jpg',{type:blob.type})
    close()
    projectImport([{...item(file,file.name),s}])
   }catch{if(token===epoch)fail('Não foi possível capturar a foto.')}
  }
  document.body.append(dialog);dialog.showModal();start()
 }
})()
