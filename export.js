// Store JPEGs without recompression. Limit in-memory ZIP parts on mobile.
const crcTable=Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x})
function archive(){
 let parts=[],entries=[],bytes=0
 function pack(...fields){let a=[];for(let [n,k] of fields)for(let j=0;j<k;j++)a.push(n>>>(j*8)&255);return new Uint8Array(a)}
 return {get size(){return bytes},async add(name,blob){
 let str=new TextEncoder().encode(name),crc=-1
 for(let byte of new Uint8Array(await blob.arrayBuffer()))crc=crcTable[(crc^byte)&255]^(crc>>>8)
 let meta=pack([20,2],[2048,2],[0,4],[33,2],[~crc,4],[blob.size,4],[blob.size,4],[str.length,2],[0,2])
 parts.push(pack([0x04034b50,4]),meta,str,blob)
 entries.push(pack([0x02014b50,4],[20,2]),meta,pack([0,4],[0,2],[0,4],[bytes,4]),str)
 bytes+=30+str.length+blob.size
 },finish(){let count=entries.length/4;return new Blob([...parts,...entries,pack([0x06054b50,4],[0,4],[count,2],[count,2],[entries.reduce((s,e)=>s+e.length,0),4],[bytes,4],[0,2])],{type:'application/zip'})}}
}
async function render(p,worker,{kind='extreme',square=false,logo=null,png=false,stageDone=()=>{}}={}){
 const img=await decode(p.file),max=p.s.crop?Infinity:outputSizes[kind][1]
 stageDone(1)
 const short=Math.min(img.width,img.height),long=Math.max(img.width,img.height)
 let c=framed(img,p,square?max*long/short:max)
 if(p.s.crop&&kind!=='enlarge'&&kind!=='extreme'){
 const limit=outputSizes[kind][1]
 c=surface(c,0,square?limit*Math.max(c.width,c.height)/Math.min(c.width,c.height):limit)
 }
 try{
 const g=c.getContext('2d')
 if(JSON.stringify(p.s)!==JSON.stringify(clean())){
 const pic=pixels(c),ev=p.s.auto?meter(pic.data):0,ref=styles[p.s.preset]
 stageDone(2)
 let result=await new Promise((resolve,reject)=>{worker.onmessage=e=>resolve(e.data);worker.onerror=reject;worker.postMessage({pic,s:p.s,ref,ev},[pic.data.buffer])})
 stageDone(3)
 g.putImageData(result,0,0)
 }else{stageDone(2);stageDone(3)}
 g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 let out=c
 if(square){
  const edge=Math.min(c.width,c.height)
  out=document.createElement('canvas');out.width=out.height=edge
  out.getContext('2d').drawImage(c,-Math.floor((c.width-edge)/2),-Math.floor((c.height-edge)/2))
 }
 if(kind==='enlarge'){
  const [w,h]=outputDimensions(out.width,out.height,kind,false)
  const scaled=document.createElement('canvas');scaled.width=w;scaled.height=h
  const g=scaled.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(out,0,0,w,h)
  sharpenUpscale(g,w,h)
  out=scaled
 }
 if(logo)stampLogo(out,logo)
 return await new Promise((ok,no)=>out.toBlob(b=>b?ok(b):no(Error()),png?'image/png':'image/jpeg',outputSizes[kind][2]))
 }finally{c.width=c.height=1}
}
function download(b,n){let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
const outputSizes={
 low:['Baixa · 1280 px',1280,.76],
 high:['Alta · 2560 px',2560,.93],
 extreme:['Extrema · Original',Infinity,1],
 uhd:['4K · 3840 px',3840,.98],
 enlarge:['Ampliar até 2× · limite 6000 px',6000,.98]
}
function outputDimensions(w,h,kind,square){
 const size=square?Math.min(w,h):Math.max(w,h)
 const scale=Math.min(kind==='enlarge'?2:1,outputSizes[kind][1]/size)
 return square?[Math.round(size*scale),Math.round(size*scale)]:[w,h].map(x=>Math.max(1,Math.round(scale*x)))
}
function folderSafe(t){
 return t.trim().normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/[. ]+$/,'').slice(0,64)
}
async function newDirectory(parent,name){
 for(let i=0;i<1000;i++){
  const title=i?name+' ('+i+')':name
  try{await parent.getDirectoryHandle(title)}
  catch(e){
   if(e.name==='NotFoundError')return parent.getDirectoryHandle(title,{create:true})
   if(e.name!=='TypeMismatchError')throw e
  }
 }
 throw Error('Pasta existente')
}
function exportChoices(form){
 const descriptions={
  scope:{one:'Somente a fotografia aberta',all:'Todas as fotos da pasta'},
  shape:{keep:'Manter o enquadramento',square:'Recorte central em 1:1'},
  target:{one:'Arquivo .jpg',png:'Compressão sem perdas',zip:'Coleção em JPEG',dir:'Escolher local no dispositivo',share:'Enviar por aplicativo'}
 }
 for(const field of form.querySelectorAll('select')){
  const title=field.labels[0].firstChild.textContent.trim()
  const trigger=button(field.parentElement,'',()=>{
   const menu=document.createElement('dialog')
   menu.className='exportChoices';menu.setAttribute('aria-label',title)
   const heading=document.createElement('h3');heading.textContent=title;menu.append(heading)
   for(const option of field.options){
    if(option.disabled)continue
    const row=button(menu,'',()=>{
     field.value=option.value
     field.dispatchEvent(new Event('change',{bubbles:true}))
     menu.close()
    })
    row.setAttribute('aria-pressed',option.selected)
    const [name,detail]=option.text.split(' · ')
    row.textContent=name
    const description=detail||descriptions[field.id]?.[option.value]
    if(description){const sub=document.createElement('small');sub.textContent=description;row.append(sub)}
   }
   menu.onclick=e=>{if(e.target===menu)menu.close()}
   menu.onclose=()=>menu.remove()
   document.body.append(menu);menu.showModal()
   menu.querySelector('[aria-pressed=true]')?.focus({focusVisible:false})
  })
  trigger.type='button';trigger.className='chooseValue';trigger.setAttribute('aria-haspopup','dialog')
  field.hidden=true;field.after(trigger)
  const sync=()=>{
   trigger.textContent=field.selectedOptions[0]?.text||'Escolher'
   trigger.setAttribute('aria-label',title+' · '+trigger.textContent)
  }
  form.addEventListener('change',sync);sync()
 }
}
function exportMenu(initial,selection){
 const native=typeof window.showDirectoryPicker==='function'
 show('Exportar','<div id="exportForm"><label>Fotos<select id="scope"><option value="one">Foto atual</option><option value="all">Coleção inteira ('+photos.length+')</option></select></label><div class="pair"><label>Qualidade<select id="quality"></select></label><label>Formato<select id="shape"><option value="keep">Proporção original</option><option value="square">Quadrado 1:1</option></select></label></div><p class="exportHint" id="sizeHint"></p><label>Salvar em<select id="target"></select></label><label id="folderRow">Nome da pasta<input id="exportFolder" maxlength="64" autocomplete="off"></label><p class="exportHint" id="destHint"></p><p id="exportError" role="alert"></p></div>')
 const form=$('exportForm'),q=$('quality'),dest=$('target'),field=$('exportFolder')
 const [,,w,h]=bounds(...$("format").textContent.split(" × ").map(Number),current.s.crop)
 field.value=folderSafe(project?.name||'NIVES')
 for(const [k,[title]] of Object.entries(outputSizes))q.add(new Option(title,k))
 q.value=current.s.upscale?'enlarge':'extreme'
 dest.add(new Option('Baixar PNG','png'))
 if(native)dest.add(new Option('Nova pasta no dispositivo','dir'))
 dest.add(new Option('Pasta em ZIP','zip'))
 dest.add(new Option('Baixar JPEG','one'))
 if(navigator.share)dest.add(new Option('Compartilhar foto','share'))
 if(selection){
  $('scope').replaceChildren(new Option('Selecionadas ('+selection.length+')','all'))
  initial='all'
 }
 $('scope').value=initial==='all'?'all':'one'
 dest.value=initial==='all'?'zip':current.s.upscale?'png':'one'
 if(!selection)button(form,'Salvar edição na Galeria',()=>saveGalleryCopy($('scope').value==='one'))
 const selectedLogo=logoTools(form)
 const submit=button(form,'Exportar',async()=>{
  const logo=selectedLogo()
  if(logo===false)return
  const target=dest.value,kind=q.value,square=$('shape').value==='square'
  const folder=folderSafe(field.value)
  if(['dir','zip'].includes(target)&&(!folder||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(folder))){
   $('exportError').textContent='Escolha um nome válido para a pasta.';field.focus();return
  }
  const list=selection||($('scope').value==='one'?[current]:photos.slice())
  let dir
  if(target==='dir'){
   try{
    const parent=await window.showDirectoryPicker({mode:'readwrite'})
    dir=await newDirectory(parent,folder)
   }catch(e){
    if(e.name!=='AbortError')$('exportError').textContent='Não foi possível criar a pasta. Escolha outro local ou use ZIP.'
    return
   }
  }
  if(submit.isConnected&&modal.open)batch(list,target==='png'?'one':target,dir,{folder,kind,square,logo,png:target==='png'})
 },true)
 function update(){
  const all=$('scope').value==='all',square=$('shape').value==='square'
  for(const option of dest.options)option.disabled=all&&['one','share','png'].includes(option.value)
  if(dest.selectedOptions[0].disabled)dest.value='zip'
  const eligible=(square?Math.min(w,h):Math.max(w,h))>=3840
  q.options[3].disabled=!all&&!eligible
  if(q.value==='uhd'&&q.options[3].disabled)q.value='extreme'
  const dims=outputDimensions(w,h,q.value,square)
  $('sizeHint').textContent=(dest.value==='png'?'PNG · ':'JPEG · ')+(all?'Foto atual · ':'')+(w&&h?dims.join(' × ')+' px':'Dimensões da imagem')+(square?' · Corte central':'')+(all?' · Cada foto mantém seu limite de resolução.':q.value==='enlarge'?' · Ampliação com ajuste de nitidez':!eligible?' · Resolução insuficiente para 4K.':'')
  if(selection)$('sizeHint').textContent='JPEG · Cada foto mantém seu limite de resolução.'
  $('folderRow').hidden=['one','share','png'].includes(dest.value)
  $('destHint').textContent=({png:'Uma cópia sem compressão com perdas.',dir:'Escolha onde criar a pasta. Se o nome já existir, será adicionada uma numeração.',zip:'Extraia o ZIP no dispositivo para abrir a pasta com as fotos.',one:'O arquivo vai para os downloads do navegador.',share:'Escolha o aplicativo depois de preparar a foto.'})[dest.value]
  submit.textContent=dest.value==='dir'?'Escolher local e exportar':dest.value==='zip'?'Preparar ZIP':'Exportar'
 }
 if(selection){
  $('scope').parentElement.hidden=true
  modal.querySelector('h2').textContent='Exportar seleção ('+selection.length+')'
 }
 form.onchange=update;update();exportChoices(form);modal.scrollTop=0
}
function transferCard(title,list,cancel){
 show(title,'<div class="transfer"><div class="transferMeta"><span id="status"></span><output>0%</output></div><div id="exportProgress" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><div class="ticks"></div></div>')
 const meterBar=$('exportProgress'),label=$('status'),percent=article.querySelector('output')
 const importing=title==='Importando'
 modal.style.setProperty('--previous-card',importing?'"Galeria"':'"Exportar"')
 modal.scrollTop=0
 const active=()=>modal.open&&meterBar.isConnected
 const stop=()=>{if(!modal.open||!meterBar.isConnected)cancel()}
 modal.addEventListener('close',stop)
 const abort=button(article,'Cancelar',()=>{cancel();modal.close()})
 abort.className='stopExport'
 const total=list.length+Number(importing)
 let actual=0,shown=0,frame=0,lastTime=0
 function draw(now){
  frame=0
  if(!active())return
  const step=lastTime?Math.max(1,(now-lastTime)*.68):10
  lastTime=now
  shown=Math.min(actual,shown+step)
  const value=Math.floor(shown)
  meterBar.setAttribute('aria-valuenow',value)
  percent.textContent=value+'%'
  meterBar.firstChild.style.width=value+'%'
  if(shown<actual)frame=requestAnimationFrame(draw)
  else lastTime=0
 }
 function advance(n){
  actual=Math.floor(100*n/total)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)shown=actual
  if(!frame)frame=requestAnimationFrame(draw)
 }
 const dispose=()=>modal.removeEventListener('close',stop)
 function complete(){
  advance(total)
  abort.remove()
  dispose()
 }
 return {advance,label,active,dispose,complete,
  file(i){label.textContent=(i+1)+' de '+list.length+' · '+list[i].name},
  async finish(){
   await new Promise(resolve=>setTimeout(resolve,importing?230:60))
   if(active())modal.close()
  }
 }
}
async function batch(list,mode,dir,opts){
 let worker=new Worker('engine.js'),cancel=false,zip=archive(),part=1,failed=0,done=0
 const ui=transferCard('Exportando',list,()=>cancel=true)
 const {advance,label}=ui
 async function savePart(last){
 let b=zip.finish(),name=opts.folder+(last&&part===1?'':'-'+part++)+'.zip';zip=archive()
 await new Promise(resolve=>{
 let resume=button(article,last?'Baixar '+name:'Baixar '+name+' e continuar',()=>{download(b,name);resume.remove();resolve()},true)
 modal.addEventListener('close',()=>resolve(),{once:true})
 })}
 try{
 for(let i=0;i<list.length&&!cancel;i++){
 let p=list[i],name=String(i+1).padStart(5,'0')+'-NIVES-'+p.name.replace(/\.[^.]*$/,'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,96)+(opts.png?'.png':'.jpg')
 label.textContent=(i+1)+' de '+list.length+' · '+p.name
 let b
 try{
  const kind=opts.individualSize?(p.s.upscale?'enlarge':'extreme'):opts.kind
  b=await render(p,worker,{...opts,kind,stageDone:step=>advance(i+step/5)})
  advance(i+.8)
 }catch{failed++;advance(i+1);continue}
 if(cancel)return
 if(mode==='one')download(b,name)
 if(mode==='share'){
 let f=new File([b],name,{type:b.type})
 show('Foto pronta');button(article,'Abrir compartilhamento',async()=>{try{await navigator.share({files:[f]});modal.close()}catch(e){if(e.name!=='AbortError')download(b,name)}});return}
 if(dir){let handle=await dir.getFileHandle(name,{create:true}),writer=await handle.createWritable();await writer.write(b);await writer.close()}
 if(mode==='zip'){await zip.add(opts.folder+'/'+name,b);if(zip.size>96*1024*1024&&i<list.length-1)await savePart(false)}
 done++;if(!cancel)advance(i+1)
 }
 if(cancel)return
 if(zip.size)await savePart(true)
 if(cancel)return
 if(failed)show('Resumo','<p>'+done+' exportada(s). '+failed+' falha(s). Verifique o formato e a memória disponível.</p>')
 else{ui.complete();await ui.finish();notify(done+' foto(s) exportada(s)'+(dir?' em '+dir.name:''))}
 }catch{if(!cancel)show('Exportação interrompida','<p>'+done+' arquivo(s) processado(s). Verifique o espaço e a permissão da pasta.</p>')}
 finally{worker.terminate();ui.dispose()}
}

// Keep the logo in memory for the current session. Only composite onto the output.
let logoChoice={image:null,x:.96,y:.96,size:22,alpha:90,position:'br'}
function stampLogo(out,logo){
 const g=out.getContext('2d'),img=logo.image,w=out.width,h=out.height
 const scale=Math.min(w/img.width,h/img.height)*logo.size/100
 const width=img.width*scale,height=img.height*scale
 g.save()
 g.globalCompositeOperation='source-over'
 g.imageSmoothingQuality='high'
 g.globalAlpha=logo.alpha/100
 g.drawImage(img,(w-width)*logo.x,(h-height)*logo.y,width,height)
 g.restore()
}
function logoTools(form){
 const area=document.createElement('div')
 area.id='logoTools'
 area.innerHTML=`<label id="logoToggle"><input type="checkbox" id="logoEnabled">Exportar com logo</label>
 <div id="logoPanel" hidden>
 <label>Arquivo do logo<input id="logoFile" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <p id="logoMessage" role="status"></p>
 <div id="logoConfig" hidden>
 <canvas id="logoCanvas" aria-label="Arraste o logo sobre a foto"></canvas>
 <p>Arraste o logo na prévia ou escolha a posição.</p>
 <label>Posição<select id="logoPosition"></select></label>
 <div class="pair">
 <label>Tamanho <output></output><input type="range" id="logoScale" min="3" max="100"></label>
 <label>Opacidade <output></output><input type="range" id="logoAlpha" min="1" max="100"></label>
 </div>
 <div class="pair" id="logoXY" hidden>
 <label>Horizontal<input type="range" id="logoX" min="0" max="100"></label>
 <label>Vertical<input type="range" id="logoY" min="0" max="100"></label>
 </div></div>
 <p id="logoScope"></p></div>`
 form.insertBefore(area,$('folderRow'))
 const enabled=$('logoEnabled'),file=$('logoFile'),preview=$('logoCanvas'),pos=$('logoPosition'),config=$('logoConfig'),msg=$('logoMessage')
 const positions={tl:['Superior esquerdo',.04,.04],tr:['Superior direito',.96,.04],center:['Centro',.5,.5],bl:['Inferior esquerdo',.04,.96],br:['Inferior direito',.96,.96],custom:['Personalizada']}
 for(const [key,[title]] of Object.entries(positions))pos.add(new Option(title,key))
 const logo={...logoChoice}
 let loading=false,version=0
 function draw(){
  if(!enabled.checked||!logo.image)return
  config.hidden=false
  const square=$('shape').value==='square'
  const w=canvas.width,h=canvas.height,short=Math.min(w,h),a=square?short:w,b=square?short:h
  const scale=Math.min(1,800/a,480/b)
  preview.width=Math.max(1,Math.round(a*scale));preview.height=Math.max(1,Math.round(b*scale))
  preview.getContext('2d').drawImage(canvas,(w-a)/2,(h-b)/2,a,b,0,0,preview.width,preview.height)
  stampLogo(preview,logo)
  pos.value=logo.position
  $('logoXY').hidden=logo.position!=='custom'
  $('logoX').value=logo.x*100;$('logoY').value=logo.y*100
  logoChoice={...logo}
 }
 function updateScope(){
  $('logoScope').textContent=$('scope').value==='all'?'O logo será aplicado a todas as fotos da coleção.':'Para aplicar em todas, selecione “Coleção inteira” em Fotos.'
 }
 for(const [id,prop] of [['logoScale','size'],['logoAlpha','alpha']]){
  const range=$(id)
  range.value=logo[prop]
  range.oninput=()=>{logo[prop]=Number(range.value);range.previousElementSibling.value=range.value+'%';draw()}
  range.oninput()
 }
 $('logoX').oninput=$('logoY').oninput=()=>{logo.x=$('logoX').value/100;logo.y=$('logoY').value/100;draw()}
 pos.onchange=()=>{
  logo.position=pos.value
  if(pos.value!=='custom')[,logo.x,logo.y]=positions[pos.value]
  draw()
 }
 enabled.onchange=()=>{$('logoPanel').hidden=!enabled.checked;updateScope();draw()}
 $('shape').addEventListener('change',draw)
 $('scope').addEventListener('change',updateScope)
 file.onchange=async()=>{
  const f=file.files[0]
  if(!f)return
  const token=++version
  loading=true;config.hidden=true;logo.image=null;msg.textContent='Carregando…'
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error()
   const image=await decode(f)
   if(token!==version||!form.isConnected){image.close?.();return}
   logo.image=image;msg.textContent='';draw()
  }catch{if(token===version)msg.textContent='Escolha um logo PNG, JPEG ou WebP válido.'}
  finally{if(token===version)loading=false}
 }
 let drag=null
 function move(e){
  if(drag?.id!==e.pointerId)return
  const rect=preview.getBoundingClientRect()
  const scale=Math.min(rect.width/logo.image.width,rect.height/logo.image.height)*logo.size/100
  const x=rect.width-scale*logo.image.width,y=rect.height-scale*logo.image.height
  logo.position='custom'
  logo.x=x>0?clamp(drag.x+(e.clientX-drag.left)/x):.5
  logo.y=y>0?clamp(drag.y+(e.clientY-drag.top)/y):.5
  draw()
 }
 preview.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  preview.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:logo.x,y:logo.y,left:e.clientX,top:e.clientY}
 }
 preview.onpointermove=move
 preview.onpointerup=e=>{move(e);drag=null}
 preview.onpointercancel=()=>{drag=null}
 return ()=>{
  if(!enabled.checked)return null
  if(loading||!logo.image){
   msg.textContent=loading?'Aguarde o carregamento do logo.':'Selecione um arquivo de logo antes de exportar.'
   file.focus();return false
  }
  return {...logo}
 }
}

// Mild, bounded edge enhancement in strips to limit peak memory.
function sharpenUpscale(ctx,w,h){
 let carry
 for(let y=0;y<h;y+=96){
  const n=Math.min(96,h-y),top=y?1:0
  const block=ctx.getImageData(0,y-top,w,n+top+(y+n<h?1:0))
  const src=block.data.slice(),stride=w*4
  if(carry)src.set(carry)
  carry=src.slice((n+top-1)*stride,(n+top)*stride)
  for(let row=top;row<top+n;row++){
   if(!row||row===block.height-1)continue
   for(let i=row*stride+4;i<(row+1)*stride-4;i+=4){
    const k=i+1
    const d=src[k]-(src[k-4]+src[k+4]+src[k-stride]+src[k+stride])*.25
    const delta=clamp(d*.52,-6,6)
    for(let c=0;c<3;c++)block.data[i+c]=src[i+c]+delta
   }
  }
  ctx.putImageData(block,0,y-top,0,top,w,n)
 }
}

function drawEnhanced(out,data){
 const tmp=document.createElement('canvas')
 tmp.width=data.width;tmp.height=data.height;tmp.getContext('2d').putImageData(data,0,0)
 const g=out.getContext('2d')
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.drawImage(tmp,0,0,out.width,out.height)
 sharpenUpscale(g,out.width,out.height)
 tmp.width=1
}
