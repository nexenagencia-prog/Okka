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
async function render(p,worker,{kind='extreme',square=false}={}){
 const img=await decode(p.file),max=outputSizes[kind][1]
 const short=Math.min(img.width,img.height),long=Math.max(img.width,img.height)
 let c=surface(img,p.rot,square?max*long/short:max,p.s.angle)
 try{let pic=pixels(c),ev=meter(pic.data),ref=styles[p.s.preset]
 let result=await new Promise((resolve,reject)=>{worker.onmessage=e=>resolve(e.data);worker.onerror=reject;worker.postMessage({pic,s:p.s,ref,ev},[pic.data.buffer])})
 let g=c.getContext('2d');g.putImageData(result,0,0);g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 let out=c
 if(square){
  const edge=Math.min(c.width,c.height)
  out=document.createElement('canvas');out.width=out.height=edge
  out.getContext('2d').drawImage(c,-Math.floor((c.width-edge)/2),-Math.floor((c.height-edge)/2))
 }
 return await new Promise((ok,no)=>out.toBlob(b=>b?ok(b):no(Error()),'image/jpeg',outputSizes[kind][2]))
 }finally{c.width=c.height=1}
}
function download(b,n){let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
const outputSizes={
 low:['Baixa · 1280 px',1280,.76],
 high:['Alta · 2560 px',2560,.93],
 extreme:['Extrema · Original',Infinity,1],
 uhd:['4K · 3840 px',3840,.98]
}
function outputDimensions(w,h,kind,square){
 const size=square?Math.min(w,h):Math.max(w,h)
 const scale=Math.min(1,outputSizes[kind][1]/size)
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
function exportMenu(){
 const native=typeof window.showDirectoryPicker==='function'
 show('Exportar','<div id="exportForm"><label>Fotos<select id="scope"><option value="one">Foto atual</option><option value="all">Coleção inteira ('+photos.length+')</option></select></label><div class="pair"><label>Qualidade<select id="quality"></select></label><label>Formato<select id="shape"><option value="keep">Proporção original</option><option value="square">Quadrado 1:1</option></select></label></div><p class="exportHint" id="sizeHint"></p><label>Salvar em<select id="target"></select></label><label id="folderRow">Nome da pasta<input id="exportFolder" maxlength="64" autocomplete="off"></label><p class="exportHint" id="destHint"></p><p id="exportError" role="alert"></p></div>')
 const form=$('exportForm'),q=$('quality'),dest=$('target'),field=$('exportFolder')
 const [w,h]=$('format').textContent.split(' × ').map(Number)
 field.value=folderSafe(project?.name||'Okka')
 for(const [k,[title]] of Object.entries(outputSizes))q.add(new Option(title,k))
 q.value='extreme'
 if(native)dest.add(new Option('Nova pasta no dispositivo','dir'))
 dest.add(new Option('Pasta em ZIP','zip'))
 dest.add(new Option('Baixar JPEG','one'))
 if(navigator.share)dest.add(new Option('Compartilhar foto','share'))
 const submit=button(form,'Exportar',async()=>{
  const target=dest.value,kind=q.value,square=$('shape').value==='square'
  const folder=folderSafe(field.value)
  if(['dir','zip'].includes(target)&&(!folder||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(folder))){
   $('exportError').textContent='Escolha um nome válido para a pasta.';field.focus();return
  }
  const list=$('scope').value==='one'?[current]:photos.slice()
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
  if(submit.isConnected&&modal.open)batch(list,target,dir,{folder,kind,square})
 },true)
 function update(){
  const all=$('scope').value==='all',square=$('shape').value==='square'
  for(const option of dest.options)option.disabled=all&&['one','share'].includes(option.value)
  if(dest.selectedOptions[0].disabled)dest.selectedIndex=0
  const eligible=(square?Math.min(w,h):Math.max(w,h))>=3840
  q.options[3].disabled=!all&&!eligible
  if(q.value==='uhd'&&q.options[3].disabled)q.value='extreme'
  const dims=outputDimensions(w,h,q.value,square)
  $('sizeHint').textContent='JPEG · '+(all?'Foto atual · ':'')+(w&&h?dims.join(' × ')+' px':'Dimensões da imagem')+(square?' · Corte central':'')+(all?' · Cada foto mantém seu limite de resolução.':!eligible?' · Resolução insuficiente para 4K.':'')
  $('folderRow').hidden=['one','share'].includes(dest.value)
  $('destHint').textContent=({dir:'Escolha onde criar a pasta. Se o nome já existir, será adicionada uma numeração.',zip:'Extraia o ZIP no dispositivo para abrir a pasta com as fotos.',one:'O arquivo vai para os downloads do navegador.',share:'Escolha o aplicativo depois de preparar a foto.'})[dest.value]
  submit.textContent=dest.value==='dir'?'Escolher local e exportar':dest.value==='zip'?'Preparar ZIP':'Exportar'
 }
 form.onchange=update;update();modal.scrollTop=0
}
async function batch(list,mode,dir,opts){
 let worker=new Worker('engine.js'),cancel=false,zip=archive(),part=1,failed=0,done=0
 show('Exportando','<progress id="exportProgress" value="0"></progress><p id="status"></p>')
 $('exportProgress').max=list.length
 let stop=()=>cancel=true
 modal.addEventListener('close',stop)
 let abort=button(article,'Cancelar',()=>modal.close())
 async function savePart(last){
 let b=zip.finish(),name=opts.folder+(last&&part===1?'':'-'+part++)+'.zip';zip=archive()
 await new Promise(resolve=>{
 let resume=button(article,last?'Baixar '+name:'Baixar '+name+' e continuar',()=>{download(b,name);resume.remove();resolve()},true)
 modal.addEventListener('close',()=>resolve(),{once:true})
 })}
 try{
 for(let i=0;i<list.length&&!cancel;i++){
 let p=list[i],name=String(i+1).padStart(5,'0')+'-Okka-'+p.name.replace(/\.[^.]*$/,'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,96)+'.jpg'
 $('status').textContent=(i+1)+' de '+list.length+' · '+p.name
 let b
 try{b=await render(p,worker,opts)}catch{failed++;continue}
 if(cancel)return
 if(mode==='one')download(b,name)
 if(mode==='share'){
 let f=new File([b],name,{type:b.type})
 show('Foto pronta');button(article,'Abrir compartilhamento',async()=>{try{await navigator.share({files:[f]});modal.close()}catch(e){if(e.name!=='AbortError')download(b,name)}});return}
 if(dir){let handle=await dir.getFileHandle(name,{create:true}),writer=await handle.createWritable();await writer.write(b);await writer.close()}
 if(mode==='zip'){await zip.add(opts.folder+'/'+name,b);if(zip.size>96*1024*1024&&i<list.length-1)await savePart(false)}
 done++;if(!cancel)$('exportProgress').value=i+1
 }
 if(cancel)return
 if(zip.size)await savePart(true)
 if(cancel)return
 if(failed)show('Resumo','<p>'+done+' exportada(s). '+failed+' falha(s). Verifique o formato e a memória disponível.</p>')
 else{modal.close();notify(done+' foto(s) exportada(s)'+(dir?' em '+dir.name:''))}
 }catch{if(!cancel)show('Exportação interrompida','<p>'+done+' arquivo(s) processado(s). Verifique o espaço e a permissão da pasta.</p>')}
 finally{worker.terminate();modal.removeEventListener('close',stop)}
}
