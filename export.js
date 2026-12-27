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
async function render(p,worker){
 let c=surface(await decode(p.file),p.rot,Infinity,p.s.angle)
 try{let pic=pixels(c),ev=meter(pic.data),ref=styles[p.s.preset]
 let result=await new Promise((resolve,reject)=>{worker.onmessage=e=>resolve(e.data);worker.onerror=reject;worker.postMessage({pic,s:p.s,ref,ev},[pic.data.buffer])})
 let g=c.getContext('2d');g.putImageData(result,0,0);g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error()),'image/jpeg',.95))
 }finally{c.width=c.height=1}
}
function download(b,n){let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
function exportMenu(){
 show('Exportar','<p>JPEG · Tamanho original · Qualidade 95%<br>Exporte antes de fechar a página. Os metadados da câmera não serão incluídos.</p>')
 button(article,'Salvar esta foto',()=>batch([current],'one'),true)
 if(navigator.share)button(article,'Compartilhar ou salvar em Fotos',()=>batch([current],'share'))
 if(window.showDirectoryPicker)button(article,'Salvar '+photos.length+' fotos em pasta',async()=>{
 try{let parent=await showDirectoryPicker({mode:'readwrite'});let dir=await parent.getDirectoryHandle('Okka-'+Date.now(),{create:true});batch(photos,'dir',dir)}catch(e){if(e.name!=='AbortError')show('Pasta indisponível','<p>Tente outra pasta ou use ZIP.</p>')}})
 button(article,'Exportar coleção em ZIP',()=>batch(photos,'zip'))
}
async function batch(list,mode,dir){
 let worker=new Worker('engine.js'),cancel=false,zip=archive(),part=1,failed=0,done=0
 show('Exportando','<progress id="bar" value="0"></progress><p id="status"></p>')
 $('bar').max=list.length
 let stop=()=>cancel=true
 modal.addEventListener('close',stop)
 let abort=button(article,'Cancelar',()=>modal.close())
 async function savePart(last){
 let b=zip.finish(),name='Okka-'+part+++'.zip';zip=archive()
 await new Promise(resolve=>{
 let resume=button(article,last?'Baixar '+name:'Baixar '+name+' e continuar',()=>{download(b,name);resume.remove();resolve()},true)
 modal.addEventListener('close',()=>resolve(),{once:true})
 })}
 try{
 for(let i=0;i<list.length&&!cancel;i++){
 let p=list[i],name=String(i+1).padStart(5,'0')+'-Okka-'+p.name.replace(/\.[^.]*$/,'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,96)+'.jpg'
 $('status').textContent=(i+1)+' de '+list.length+' · '+p.name
 let b
 try{b=await render(p,worker)}catch{failed++;continue}
 if(cancel)return
 if(mode==='one')download(b,name)
 if(mode==='share'){
 let f=new File([b],name,{type:b.type})
 show('Foto pronta');button(article,'Abrir compartilhamento',async()=>{try{await navigator.share({files:[f]});modal.close()}catch(e){if(e.name!=='AbortError')download(b,name)}});return}
 if(dir){let handle=await dir.getFileHandle(name,{create:true}),writer=await handle.createWritable();await writer.write(b);await writer.close()}
 if(mode==='zip'){await zip.add(name,b);if(zip.size>96*1024*1024&&i<list.length-1)await savePart(false)}
 done++;if(!cancel)$('bar').value=i+1
 }
 if(cancel)return
 if(zip.size)await savePart(true)
 if(cancel)return
 if(failed)show('Resumo','<p>'+done+' exportada(s). '+failed+' falha(s). Verifique o formato e a memória disponível.</p>')
 else{modal.close();notify(done+' foto(s) exportada(s)')}
 }catch{if(!cancel)show('Exportação interrompida','<p>'+done+' arquivo(s) processado(s). Verifique o espaço e a permissão da pasta.</p>')}
 finally{worker.terminate();modal.removeEventListener('close',stop)}
}
