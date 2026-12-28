(()=>{
const fmt=n=>n.toLocaleString('pt-BR')
function bytes(n){
 const unit=n>=1073741824?3:n>=1048576?2:n>=1024?1:0
 return (n/1024**unit).toLocaleString('pt-BR',{maximumFractionDigits:1})+' '+['B','KB','MB','GB'][unit]
}
const dialog=document.createElement('dialog');dialog.id='gallery';dialog.setAttribute('aria-label','Galeria')
dialog.innerHTML='<div class="gPage"><div class="gHead"><button id="gBack" aria-label="Voltar ao editor">'+returnIcon+'</button><strong>Galeria</strong><button id="gSave">Salvar todas</button><button id="gNew">＋ Nova pasta</button></div><div class="gInside"><div class="gSummary"><div><small>Armazenamento local</small><div id="gSpace">—</div></div><p id="gTotal"></p></div><div id="gMeter"></div><div id="gLegend"></div><form id="gForm" hidden><label for="gName">Nome da pasta</label><input id="gName" required maxlength="90"><button type="submit">Salvar</button><button type="button" id="gCancel">Cancelar</button></form><div id="gMessage" role="status"></div><div class="gControls"><div id="gViews">Pastas</div><input id="gSearch" type="search" placeholder="Buscar pasta" aria-label="Buscar pasta"><select id="gOrder" aria-label="Ordenar pastas"><option value="date">Recentes</option><option value="name">Nome</option><option value="size">Mais fotos</option></select></div><div id="gFolders"></div><p class="gFoot">Fotos e ajustes ficam neste navegador. Exporte as fotos antes de limpar os dados do site.</p></div></div>'
document.body.append(dialog)
let all=[],busy=false
const msg=$('gMessage'),grid=$('gFolders')
function lock(on){
 busy=on;dialog.querySelector('.gPage').inert=on
 dialog.setAttribute('aria-busy',String(on))
}
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function summary(){
 const stats=[0,0,0,0],seen=new Set()
 for(const p of all)for(const a of p.items){
  if(seen.has(a.key))continue
  seen.add(a.key)
  const i=/\.jpe?g$/i.test(a.name)?0:/\.png$/i.test(a.name)?1:/\.webp$/i.test(a.name)?2:3
  stats[i]+=a.bytes||0
 }
 const total=stats.reduce((n,v)=>n+v,0)
 $('gSpace').textContent=bytes(total)
 $('gTotal').textContent=fmt(all.length)+(all.length===1?' pasta salva':' pastas salvas')+'  ·  '+fmt(seen.size)+(seen.size===1?' foto':' fotos')
 $('gMeter').replaceChildren();$('gLegend').replaceChildren()
 stats.forEach((n,i)=>{
  const band=document.createElement('i'),key=document.createElement('span')
  band.style.flex=n;band.style.background='var(--c'+i+')'
  if(n)$('gMeter').append(band)
  key.style.setProperty('--dot','var(--c'+i+')')
  const title=document.createElement('span'),value=document.createElement('strong'),ratio=document.createElement('small')
  title.textContent=['JPEG','PNG','WebP','Outros'][i];value.textContent=bytes(n)
  ratio.textContent=(total?Math.round(100*n/total):0)+'%'
  key.append(title,value,ratio);$('gLegend').append(key)
 })
}
function draw(){
 const q=norm($('gSearch').value),sort=$('gOrder').value
 const rows=all.slice().sort((a,b)=>a.id.localeCompare(b.id)).map((p,i)=>({...p,slot:i%9})).filter(p=>norm(p.name).includes(q))
 rows.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt-BR'):sort==='size'?b.items.length-a.items.length:(b.updated||0)-(a.updated||0))
 grid.replaceChildren()
 for(const p of rows){
  const active=project?.id===p.id
  const card=button(grid,'',()=>openFolder(p))
  card.className='gCard'
  const id=p.slot===-1?Array.from(p.id).reduce((a,c)=>a+c.charCodeAt(0),0)%9:p.slot
  card.dataset.color=id
  card.innerHTML='<span class="gCover"></span><span class="gFront"><span class="gTitle"></span><span class="gMeta"><b></b><small></small><em></em></span></span>'
  card.querySelector('.gTitle').textContent=p.name
  card.querySelector('b').textContent=fmt(p.items.length)
  card.querySelector('small').textContent=p.items.length===1?'foto':'fotos'
  const size=p.items.reduce((n,x)=>n+(x.bytes||0),0)
  card.querySelector('em').textContent=size?bytes(size):'Local'
  if(active)card.setAttribute('aria-current','true')
  card.title='Abrir · '+p.name
 }
 if(!rows.length)grid.innerHTML=q?'<p>Nenhuma pasta com esse nome.</p>':'<div class="gEmpty">Nenhuma pasta salva ainda. Importe fotos em Nova pasta ou salve a edição atual.</div>'
}
$('gSearch').oninput=$('gOrder').onchange=draw
async function perform(fn){
 if(busy)return
 lock(true);msg.textContent='Carregando…'
 try{await fn();msg.textContent=''}
 catch(err){msg.textContent=err.message==='duplicate'?'Já existe uma pasta com esse nome.':'Não foi possível acessar a pasta. Confira o armazenamento do navegador.'}
 finally{lock(false);if(!$('gForm').hidden&&!inside.hidden)$('gName').select()}
}
async function saveFolder(name,list,n){
 if(!db)throw Error()
 if(all.some(p=>norm(p.name)===norm(name)))throw Error('duplicate')
 const p={id:crypto.randomUUID(),name},copies=[],fresh=[]
 for(const a of list){
  let {file,key}=a
  if(typeof file==='string'){
   const res=await fetch(file);if(!res.ok)throw Error()
   file=new File([await res.blob()],a.name,{type:'image/webp'})
  }
  const copy={...a,file,key:key||crypto.randomUUID(),s:structuredClone(a.s)}
  copies.push(copy);if(!key)fresh.push(copy)
 }
 await write(snapshot(p,copies,n),fresh)
 const saved=snapshot(p,copies,n)
 all.unshift(saved);$('gForm').hidden=true;summary();draw();openFolder(saved)
}
const album=document.createElement('div')
album.id='album';album.hidden=true;dialog.querySelector('.gInside').after(album)
const inside=dialog.querySelector('.gInside'),heading=dialog.querySelector('.gHead strong')
let folder=null,selected=-1,page=0,version=0
function back(){
 if(busy)return
 if(selected>=0)return openFolder(folder,page)
 if(!folder)return dialog.close()
 version++;folder=null;album.hidden=true;album.replaceChildren()
 inside.hidden=false;heading.textContent='Galeria'
 $('gSave').hidden=$('gNew').hidden=false;$('gBack').setAttribute('aria-label','Voltar ao editor')
 dialog.scrollTop=0
}
async function fileAt(p,i){
 const a=p.items[i],file=await read('files',a.key)
 if(!file)throw Error()
 return {...a,file}
}
async function preview(p,i,host,max,id){
 try{
  const a=await fileAt(p,i)
  if(id!==version)return
  const img=await decode(a.file)
  if(id!==version){img.close?.();return}
  const c=framed(img,a,max),raw=pixels(c)
  const result=grade(raw,a.s,styles[a.s.preset],meter(raw.data))
  if(a.s.upscale){
   const scale=Math.min(2,max/Math.max(c.width,c.height))
   c.width=Math.round(c.width*scale);c.height=Math.round(c.height*scale)
   drawEnhanced(c,result)
  }else c.getContext('2d').putImageData(result,0,0)
  if(id===version){c.setAttribute('aria-label',a.name);host.replaceChildren(c)}
 }catch{if(id===version)host.textContent='Foto indisponível'}
}
function openFolder(p,start=0){
 const id=++version;folder=p;selected=-1;page=start
 heading.textContent=p.name;inside.hidden=true;album.hidden=false
 $('gSave').hidden=$('gNew').hidden=true;$('gBack').setAttribute('aria-label','Voltar às pastas')
 album.innerHTML='<div class="albumBar"><span></span></div><div class="photoGrid"></div>'
 const bar=album.firstChild,tiles=album.lastChild,end=Math.min(start+12,p.items.length)
 bar.firstChild.textContent=p.items.length+(p.items.length===1?' foto':' fotos')+' · '+new Date(p.updated).toLocaleDateString('pt-BR')
 if(start>0)button(bar,'Anteriores',()=>openFolder(p,start-12))
 if(end<p.items.length)button(bar,'Próximas',()=>openFolder(p,end))
 const jobs=[]
 for(let i=start;i<end;i++){
  const b=button(tiles,'',()=>showImage(p,i))
  b.innerHTML='<span>Carregando…</span><small></small>';b.lastChild.textContent=(p.items[i].favorite?'★ ':'')+p.items[i].name
  jobs.push(()=>preview(p,i,b.firstChild,500,id))
 }
 dialog.scrollTop=0
 async function drain(){while(id===version&&jobs.length)await jobs.shift()()}
 drain();drain()
}
// Delete only the selected entry. An original may back multiple virtual copies.
function commitAlbum(old,next,removedKey){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['projects','files'],'readwrite')
  tx.oncomplete=resolve
  tx.onabort=()=>reject(tx.error||Error())
  const table=tx.objectStore('projects'),request=table.get(old.id)
  request.onsuccess=()=>{
   const stored=request.result
   if(!stored||stored.updated!==old.updated){tx.abort();return}
   if(next.items.length)table.put(next,next.id)
   else table.delete(old.id)
   if(!removedKey||next.items.some(a=>a.key===removedKey))return
   const scan=table.openCursor()
   scan.onsuccess=()=>{
    const cursor=scan.result
    if(!cursor)tx.objectStore('files').delete(removedKey)
    else if(!cursor.value.items.some(a=>a.key===removedKey))cursor.continue()
   }
  }
 })
}
function returnToSamples(){
 project=null
 try{localStorage.removeItem('okkaLast')}catch{}
 $('folderName').textContent=$('folderName').title=''
 $('projects').title='Galeria'
 photos=['Aurora','Brisa','Sol','Sombra','Âmbar'].map((n,i)=>item(i+'.webp',n+' 0'+(i+1)+'.webp'))
 resetStudio();cache.clear();openPhoto(0)
}
function confirmRemoval(name,last){
 return confirm('Excluir “'+name+'”'+(last?' e remover a pasta vazia':' desta coleção')+'?\nO arquivo original no dispositivo e as outras cópias serão preservados.')
}
function afterRemoval(pos,i,len){return Math.min(pos-(i<pos?1:0),len-1)}
async function modifyPhoto(p,i,action){
 if(busy)return
 const active=p.id===project?.id,remove=action==='delete',copy=action==='copy'
 const a=p.items[i]
 if(remove&&!confirmRemoval(a.name,p.items.length===1))return
 lock(true)
 try{
  const items=p.items.slice()
  if(remove)items.splice(i,1)
  else if(copy){
   const duplicate=structuredClone(a)
   duplicate.name=a.name.replace(/(\.[^.]+)?$/, ' · cópia$1')
   items.splice(i+1,0,duplicate)
  }else items[i]={...a,favorite:!a.favorite}
  const pos=active?index:p.index
  const n=remove?afterRemoval(pos,i,items.length):pos+(copy&&pos>i?1:0)
  const next={id:p.id,name:p.name,items,index:n,updated:Date.now()}
  await commitAlbum(p,next,remove?a.key:null)
  if(active){
   if(!items.length)returnToSamples()
   else if(!remove&&!copy)photos[i].favorite=items[i].favorite
   else{
    const list=photos.slice()
    if(remove)list.splice(i,1)
    else list.splice(i+1,0,{...structuredClone(items[i+1]),file:photos[i].file})
    activate(next,list,n);clearTimeout(saveTimer);saveTimer=0
   }
  }
  all=all.filter(x=>x.id!==p.id)
  if(items.length)all.unshift(next)
  summary();draw()
  if(items.length)showImage(next,Math.min(i+Number(copy),items.length-1))
  else{selected=-1;lock(false);back()}
 }catch{alert('Não foi possível atualizar a pasta. Reabra a Galeria e tente novamente.')}
 finally{lock(false)}
}
const trash=button($('photoBottom'),'',async()=>{
 if(trash.disabled||!confirmRemoval(current.name,!!project&&photos.length===1))return
 trash.disabled=true
 const original=current
 const freeze=e=>{e.preventDefault();e.stopImmediatePropagation()}
 const events=['keydown','pointerdown','click','input']
 for(const type of events)window.addEventListener(type,freeze,true)
 const list=photos.slice(),i=index
 list.splice(i,1)
 const n=Math.min(i,list.length-1)
 try{
  if(project){
   clearTimeout(saveTimer);saveTimer=0
   const old=await read('projects',project.id)
   if(!old||old.items.length!==photos.length||old.items.some((x,j)=>x.key!==photos[j].key))throw Error()
   await commitAlbum(old,snapshot(project,list,n),original.key)
  }
  if(!list.length)returnToSamples()
  else{photos=list;resetStudio();cache.clear();openPhoto(n)}
  notify('Foto excluída da coleção')
 }catch{notify('Não foi possível excluir. Reabra a coleção.')}
 finally{
  for(const type of events)window.removeEventListener(type,freeze,true)
  trash.disabled=false
 }
})
trash.id='deletePhoto';trash.title='Excluir foto';trash.setAttribute('aria-label',trash.title)
trash.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>'
$('rotatePhoto').before(trash)
function showImage(p,i){
 const id=++version;selected=i;page=Math.floor(i/12)*12
 $('gBack').setAttribute('aria-label','Voltar às fotos')
 album.innerHTML='<div class="albumBar"><span></span><button id="gPrev" aria-label="Anterior">‹</button><button id="gNext" aria-label="Próxima">›</button></div><div id="gPhoto">Preparando foto…</div><div class="albumBar"><span role="status"></span><button id="gEdit">Editar</button><button id="gDownload">Baixar PNG</button></div>'
 album.firstChild.firstChild.textContent=(i+1)+' / '+p.items.length+' · '+p.items[i].name
 $('gPrev').disabled=!i;$('gNext').disabled=i+1===p.items.length
 $('gPrev').onclick=()=>showImage(p,i-1);$('gNext').onclick=()=>showImage(p,i+1)
 const status=album.lastChild.firstChild,save=$('gDownload')
 $('gEdit').onclick=async()=>{
  lock(true)
  try{const list=await loadFolderFiles(p);activate(p,list,i);dialog.close()}
  catch{status.textContent='Não foi possível abrir a edição.'}finally{lock(false)}
 }
 const bar=album.lastChild,a=p.items[i]
 bar.classList.add('gActions')
 const act=(name,fn)=>button(bar,name,fn)
 const send=act('Enviar',()=>prepare('share',send))
 const jpg=act('Salvar JPEG',()=>prepare('jpg',jpg))
 save.onclick=()=>prepare('png',save)
 async function prepare(mode,b){
  let worker
  b.disabled=true;status.textContent='Preparando foto…'
  try{
   const entry=await fileAt(p,i)
   worker=new Worker('engine.js')
   const blob=await render(entry,worker,{kind:a.s.upscale?'enlarge':'extreme',png:mode==='png'})
   if(version!==id)return
   const name=a.name.replace(/\.[^.]+$/,'')+'-NEO1.'+(mode==='png'?'png':'jpg')
   if(mode!=='share'){download(blob,name);status.textContent='Download solicitado';return}
   const data={files:[new File([blob],name,{type:blob.type})]}
   if(!navigator.share||!navigator.canShare?.(data)){
    download(blob,name);status.textContent='Compartilhamento indisponível. Envie o JPEG baixado.';return
   }
   status.textContent='Foto pronta para enviar.'
   b.textContent='Escolher aplicativo'
   b.onclick=async()=>{
    try{await navigator.share(data);status.textContent='Foto compartilhada'}
    catch(e){if(e.name!=='AbortError'){download(blob,name);status.textContent='Envie o JPEG baixado.'}}
   }
  }catch{status.textContent='Falha ao preparar a foto.'}
  finally{worker?.terminate();b.disabled=false}
 }
 act('Criar cópia',()=>modifyPhoto(p,i,'copy')).title='Criar uma versão editável na mesma pasta'
 act(a.favorite?'★ Favorita':'☆ Favoritar',()=>modifyPhoto(p,i,'favorite')).setAttribute('aria-pressed',!!a.favorite)
 act('Informações',async()=>{
  try{
   const entry=await fileAt(p,i),img=await decode(entry.file)
   status.textContent=img.width+' × '+img.height+' px · '+bytes(entry.file.size)+' · '+a.s.preset
   img.close?.()
  }catch{status.textContent='Informações indisponíveis'}
 })
 act('Excluir foto',()=>modifyPhoto(p,i,'delete')).className='gDelete'
 dialog.scrollTop=0;preview(p,i,$('gPhoto'),2400,id)
}
$('gBack').onclick=back
dialog.oncancel=e=>{e.preventDefault();back()}
dialog.onkeydown=e=>{
 e.stopPropagation()
 if(selected<0||busy)return
 if(e.key==='ArrowLeft')$('gPrev').click()
 if(e.key==='ArrowRight')$('gNext').click()
}
dialog.onclose=()=>{version++;album.replaceChildren();album.hidden=true;inside.hidden=false;folder=null;selected=-1;heading.textContent='Galeria';$('gSave').hidden=$('gNew').hidden=false}
$('gNew').onclick=()=>{dialog.close();importFiles()}
let single=false
function copyForm(one){
 single=one
 $('gForm').querySelector('label').textContent=one?'Pasta da cópia · 1 foto':'Pasta da coleção · '+photos.length

 $('gForm').hidden=false;$('gName').value=one?(current.name.replace(/\.[^.]+$/,'').slice(0,80)+' · cópia'):project?(project.name+' · cópia').slice(0,90):'Minha edição';$('gName').select()
}
$('gSave').onclick=()=>copyForm(false)
$('gCancel').onclick=()=>{$('gForm').hidden=true;msg.textContent=''}
$('gForm').onsubmit=e=>{e.preventDefault();const name=$('gName').value.trim();if(name)perform(()=>saveFolder(name,single?[current]:photos,single?0:index))}
$('projects').onclick=()=>{
 if(busy||dialog.open)return
 dialog.showModal();dialog.scrollTop=0;grid.replaceChildren();$('gForm').hidden=true;$('gSearch').value='';$('gOrder').value='date'
 perform(async()=>{
  if(!db||await flush()===false)throw Error()
  all=await read('projects')
  for(const folder of all)for(const a of folder.items)if(a.bytes==null)a.bytes=(await read('files',a.key))?.size||0
  summary();draw()
 })
}
window.saveGalleryCopy=one=>{
 if(busy)return
 modal.close()
 $('projects').click()
 copyForm(one)
}
function actions(all){
 show(all?'Lote · '+photos.length+' fotos':'Foto atual','<div class="photoSummary"><canvas></canvas><p></p><div></div></div>')
 const box=article.firstChild,thumb=box.firstChild,tiles=box.lastChild
 const scale=Math.min(1,700/Math.max(canvas.width,canvas.height))
 thumb.width=Math.max(1,canvas.width*scale);thumb.height=Math.max(1,canvas.height*scale)
 thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height)
 box.querySelector('p').textContent=current.name
 const paths={
  save:'M3 5h7l2 2h9v12H3z M12 10v6m-3-3h6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  adjust:'M3 7h4m4 0h10M3 17h11m4 0h3M7 5h4v4H7zM14 15h4v4h-4z',
  sync:'M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5M20 13a8 8 0 0 1-14 4l-2-2m0 5v-5h5',
  send:'M12 16V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2'
 }
 function tile(icon,title,sub,fn){
  const b=button(tiles,'',fn);b.setAttribute('aria-label',title)
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[icon]+'"/></svg><span></span><strong></strong>'
  const labels={save:all?'Salvar todas':'Salvar cópia',download:all?'Baixar todas':'Baixar foto',sync:'Aplicar efeito',adjust:'Opções',send:'Enviar foto'}
  b.querySelector('span').textContent=labels[icon]
  b.title=title;b.lastChild.textContent=sub
 }
 tile('save',all?'Salvar todas na Galeria':'Salvar cópia na Galeria','Galeria local',()=>saveGalleryCopy(!all))
 tile('download',all?'Baixar todas em ZIP':'Baixar foto',all?'JPEG · ZIP':'JPEG · Original',()=>batch(all?photos.slice():[current],all?'zip':'one',null,{
  folder:folderSafe(project?.name||'NEO1')||'NEO1',individualSize:true
 }))
 if(all)tile('sync','Aplicar efeito em todas','Em todas',()=>$('apply').click())
 else tile('send','Enviar foto',navigator.share?'Compartilhar':'Baixar JPEG',()=>batch([current],navigator.share?'share':'one',null,{individualSize:true}))
 const options=()=>exportMenu(all?'all':'one')
 tile('adjust','Formato, qualidade e destino','Formato e destino',options)
 const arrow=button(box,'',options)
 arrow.className='openSettings';arrow.setAttribute('aria-label','Abrir opções de exportação')
 arrow.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 19 19 5M5 5h14v14"/></svg>'
}
for(const [label,all] of [['Salvar',false],['Lote',true]]){
 const b=button($('photoBottom'),label,()=>actions(all))
 b.className='photoAction'
 b.title=all?'Aplicar efeito, salvar ou baixar todas':'Salvar cópia ou baixar foto'
 $('rotatePhoto').before(b)
}
})()
