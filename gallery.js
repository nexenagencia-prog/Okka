(()=>{
const fmt=n=>n.toLocaleString('pt-BR')
function bytes(n){
 const unit=n>=1073741824?3:n>=1048576?2:n>=1024?1:0
 return (n/1024**unit).toLocaleString('pt-BR',{maximumFractionDigits:1})+' '+['B','KB','MB','GB'][unit]
}
const dialog=document.createElement('dialog');dialog.id='gallery';dialog.setAttribute('aria-label','Galeria')
dialog.innerHTML='<div class="gPage"><div class="gHead"><button id="gBack" aria-label="Voltar ao editor">'+returnIcon+'</button><strong>Galeria</strong><button id="gSave">Selecionar e salvar</button><button id="gNew">＋ Importar fotos</button></div><div class="gInside"><form id="gForm" hidden><label for="gName">Nome da pasta</label><input id="gName" required maxlength="90"><button type="submit">Salvar</button><button type="button" id="gCancel">Cancelar</button></form><div id="gMessage" role="status"></div><div class="gControls"><div id="gViews">Pastas</div><input id="gSearch" type="search" placeholder="Buscar pasta" aria-label="Buscar pasta"><select id="gOrder" aria-label="Ordenar pastas"><option value="date">Recentes</option><option value="name">Nome</option><option value="size">Mais fotos</option></select></div><div id="gFolders"></div><div class="gSummary"><div><small>Armazenamento local</small><div id="gSpace">—</div></div><p id="gTotal"></p></div><div id="gMeter"></div><div id="gLegend"></div><p class="gFoot">Fotos e ajustes ficam neste navegador. Exporte as fotos antes de limpar os dados do site.</p></div></div>'
mat.append(dialog)
const spaceBtn=button($('bar'),'Clientes',()=>{if(!busy)inlineGallery()?spaceHome():openGallery(true)})
spaceBtn.id='spaceBtn';spaceBtn.title='Salvos para clientes'
$('neoBrand').after(spaceBtn)

const quick=document.createElement('dialog')
quick.id='projectMenu';quick.setAttribute('aria-label','Pastas e projetos')
quick.innerHTML='<header><strong>Pastas</strong><button aria-label="Fechar">×</button></header><input type="search" placeholder="Buscar pasta" aria-label="Buscar pasta"><section></section><small>Marque o círculo para validar o projeto.</small><footer><button id="newProject">＋ Novo projeto</button><button id="validated">Projetos validados</button></footer>'
document.body.append(quick)
const galleryBtn=$('projects')
galleryBtn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg><span>Galeria</span>'
galleryBtn.title='Galeria'
galleryBtn.setAttribute('aria-controls','gallery')
galleryBtn.setAttribute('aria-expanded','false')
$('tools').prepend(galleryBtn)
const chooser=button(paneSwitch,'',openQuick)
chooser.id='chooseGallery'
chooser.setAttribute('aria-haspopup','dialog')
chooser.innerHTML='<span>Escolher galeria</span><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>'
chooser.firstChild.after($('folderName'))
galleryBtn.onclick=()=>{if(dialog.open){if(!busy)dialog.close()}else openGallery(false)}
const search=quick.querySelector('input'),rows=quick.querySelector('section')
let projectsList=[],validatedOnly=false
function positionQuick(){
 if(!quick.open)return
 const r=chooser.getBoundingClientRect()
 quick.style.left=Math.max(8,Math.min(innerWidth-quick.offsetWidth-8,r.right-quick.offsetWidth))+'px'
 quick.style.top=Math.max(8,r.bottom+6+quick.offsetHeight<=innerHeight-8?r.bottom+6:r.top-6-quick.offsetHeight)+'px'
}
window.addEventListener('resize',positionQuick)
quick.querySelector('header button:last-child').onclick=()=>quick.close()
quick.onclick=e=>{if(e.target===quick){
 const r=quick.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)quick.close()
}}
quick.onkeydown=e=>e.stopPropagation()
quick.onclose=()=>chooser.setAttribute('aria-expanded','false')
quick.oncancel=e=>{if(quick.inert)e.preventDefault()}
function isValidated(p){try{return localStorage.getItem('neo1.validated.'+p.id)==='1'}catch{return false}}
function drawQuick(){
 rows.replaceChildren()
 $('validated').textContent=validatedOnly?'Todas as pastas':'Projetos validados'
 quick.querySelector('strong').textContent=validatedOnly?'Validados':'Escolher galeria'
 for(const p of projectsList){
  const checked=isValidated(p)
  if((validatedOnly&&!checked)||!norm(p.name).includes(norm(search.value)))continue
  const row=document.createElement('div')
  rows.append(row)
  const open=button(row,'',()=>changeProject(p))
  row.onclick=e=>{if(e.target===row)open.click()}
  open.innerHTML='<span></span><small></small>'
  open.firstChild.textContent=p.name;open.title=p.name
  open.lastChild.textContent=p.items.length+(p.items.length===1?' foto':' fotos')+(project?.id===p.id?' · Atual':'')
  if(project?.id===p.id)row.classList.add('current')
  const check=button(row,'✓',()=>{
   try{
    const key='neo1.validated.'+p.id
    if(checked)localStorage.removeItem(key);else localStorage.setItem(key,'1')
    drawQuick()
   }catch{rows.textContent='Não foi possível salvar a validação.'}
  })
  check.title=(checked?'Remover validação de ':'Validar projeto ')+p.name
  check.setAttribute('aria-label',check.title);check.setAttribute('aria-pressed',checked)
 }
 if(!rows.childElementCount)rows.textContent=search.value?'Nenhuma pasta encontrada.':validatedOnly?'Use o ✓ ao lado da pasta para validar o projeto.':'Crie um projeto para importar fotos.'
 positionQuick()
}
search.oninput=drawQuick
$('validated').onclick=()=>{validatedOnly=!validatedOnly;search.value='';drawQuick()}
$('newProject').onclick=()=>{quick.close();closeCollection();switchPane(false);importFiles()}
async function openQuick(){
 if(quick.open||quick.inert)return
 if($('rt')?.open&&$('rt').classList.contains('sideRetouch'))$('rt').finishEditing()
 validatedOnly=false;search.value='';projectsList=[]
 rows.textContent='Carregando…';quick.showModal();chooser.setAttribute('aria-expanded','true');positionQuick()
 try{
  projectsList=(await read('projects')).sort((a,b)=>b.updated-a.updated)
  drawQuick()
 }catch{rows.textContent='Não foi possível carregar as pastas.'}
}
async function preserveDraft(folders,reserved=""){
   if(!project&&photos.some(a=>snap(a)!==snap(item(a.file,a.name)))){
    let name='Rascunho',i=1
    while(norm(name)===norm(reserved)||folders.some(f=>norm(f.name)===norm(name)))name='Rascunho '+(++i)
    const draft=await storeCopy(name,photos,index)
    folders.unshift(draft)
    notify('Edição salva na Galeria · '+name)
   }
}
window.prepareCaptureDraft=async name=>{if(!project)await preserveDraft(await read("projects"),name)}
async function changeProject(p){
 if(quick.inert)return
 quick.inert=true
 try{
  if(project?.id!==p.id){
   await preserveDraft(projectsList)
   if(await flush()===false)throw Error()
   const fresh=await read('projects',p.id),list=await loadFolderFiles(fresh)
   if(!list.length)throw Error()
   activate(fresh,list,Math.min(fresh.index||0,list.length-1))
  }
  closeCollection();switchPane(false);quick.close()
 }catch{rows.textContent='Falha ao trocar de pasta. Confira o armazenamento.'}
 finally{quick.inert=false}
}
const home=$('gBack')
function trail(label){
 home.innerHTML=returnIcon+'<span></span>'
 home.lastChild.textContent=label;home.setAttribute('aria-label','Voltar · '+label)
}
trail('Editor')
const filesSelected=new Set()
let picking=false,destination=''
const goSpace=button(dialog.querySelector('.gHead'),'Salvos para clientes',()=>spaceHome(),true)
goSpace.id='goSpace'
const spaceView=document.createElement('section')
spaceView.id='spaceView';spaceView.hidden=true
dialog.querySelector('.gPage').append(spaceView)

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
  const card=button(grid,'',()=>browse(p))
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
 if(!rows.length)grid.innerHTML=q?'<p>Nenhuma pasta com esse nome.</p>':'<div class="gEmpty">Nenhuma pasta salva ainda. Use Importar fotos ou salve a edição atual.</div>'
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
 if(!project&&(source?.items!==photos||list.length<photos.length))await preserveDraft(all,name)
 const saved=await storeCopy(name,list,n)
 
 all.unshift(saved);$('gForm').hidden=true;summary();draw();await linkAlbum(saved,true);openFolder(saved)
}
async function storeCopy(name,list,n){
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
 const saved=snapshot(p,copies,n)
 await write(saved,fresh)
 return saved
}
const album=document.createElement('div')
album.id='album';album.hidden=true;dialog.querySelector('.gInside').after(album)
const inside=dialog.querySelector('.gInside'),heading=dialog.querySelector('.gHead strong')
let folder=null,selected=-1,page=0,version=0
function back(){
 if(busy)return
 if(!picker.hidden)return exitPicker()
 if(!$('gForm').hidden)return cancelCopy()
 if(clientPicker&&folder&&spaceView.hidden)return chooseSource(true)
 if(!spaceView.hidden)return spaceBack()
 if(selected>=0)return openFolder(folder,page)
 if(!folder)return dialog.close()
 version++;folder=null;picking=!!destination;filesSelected.clear();$('gSearch').value='';draw();album.hidden=true;album.replaceChildren()
 inside.hidden=false;heading.textContent='Galeria'
 $('gSave').hidden=$('gNew').hidden=false;trail('Editor')
 dialog.scrollTop=0
}
async function fileAt(p,i){
 const a=p.items[i],file=await read('files',a.key)
 if(!file)throw Error()
 return {...a,file}
}
async function preview(p,i,host,max,id){
 try{
  const a=p.items[i].file?p.items[i]:await fileAt(p,i)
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
// The inspector and filmstrip follow a browsed album. Defer index-only
// saves until exit so marking a favorite uses the same gallery revision.
function inlineGallery(){return dialog.open&&!dialog.matches(':modal')}
function holdIndex(){
 clearTimeout(saveTimer);saveTimer=0
}
async function rememberPosition(){
 const old=all.find(p=>p.id===project?.id)
 if(!old||old.index===index)return
 const next={...old,index,updated:Date.now()}
 await commitAlbum(old,next)
 Object.assign(old,next)
}
async function linkAlbum(p,justSaved=false){
 if(!inlineGallery()||picking||project?.id===p.id)return
 const list=await loadFolderFiles(p)
 if(!list.length)throw Error()
 await rememberPosition()
 if(!justSaved)await preserveDraft(all)
 activate(p,list,Math.min(p.index||0,list.length-1))
 holdIndex()
 closeCollection();switchPane(false)
}
async function browse(p){
 if(busy||!p)return
 lock(true)
 try{
  await linkAlbum(p)
  const n=p.id===project?.id?index:p.index||0
  openFolder(p,Math.floor(n/12)*12)
 }catch{
  if(inside.hidden)album.querySelector('.albumBar span').textContent='Não foi possível abrir a pasta.'
  else msg.textContent='Não foi possível abrir a pasta. Verifique o armazenamento.'
 }finally{lock(false)}
}
function openFolder(p,start=0){
 stopThumbs();picker.hidden=true
 if(folder?.id!==p.id){filesSelected.clear();picking=picking||!!destination}
 if(picking)start=0
 msg.textContent=''
 const id=++version;folder=p;selected=-1;page=start
 spaceView.hidden=true;goSpace.hidden=false
 heading.textContent=p.name;inside.hidden=true;album.hidden=false
 $('gSave').hidden=$('gNew').hidden=true;trail('Todas as pastas')
 album.innerHTML='<div class="albumBar"><span></span></div><div class="photoGrid"></div>'
 const bar=album.firstChild,tiles=album.lastChild,end=picking?p.items.length:Math.min(start+12,p.items.length)
 bar.firstChild.textContent=p.items.length+(p.items.length===1?' foto':' fotos')+' · '+new Date(p.updated).toLocaleDateString('pt-BR')
 if(start>0)button(bar,'Anteriores',()=>openFolder(p,start-12))
 if(end<p.items.length)button(bar,'Próximas',()=>openFolder(p,end))
 const actions=document.createElement('div')
 actions.className='albumTools';bar.after(actions)
 const switcher=document.createElement('select')
 switcher.setAttribute('aria-label','Trocar de pasta')
 for(const row of all)switcher.add(new Option(row.name,row.id))
 switcher.value=p.id
 switcher.onchange=()=>browse(all.find(f=>f.id===switcher.value))
 actions.append(switcher)
 if(!picking){
  if(project?.id===p.id)button(actions,'Selecionar e salvar',()=>copyForm(false),true)
  button(actions,'Abrir no editor',async()=>{
   lock(true)
   try{await editFromGallery(p,p.id===project?.id?index:Math.min(p.index||0,p.items.length-1))}
   catch{bar.firstChild.textContent='Não foi possível abrir a pasta.'}finally{lock(false)}
  })
  button(actions,'Selecionar para cliente',()=>{picking=true;openFolder(p,start)},true).id='pickSpace'
 }else{
  bar.firstChild.textContent='Toque nas fotos para selecionar · '+fmt(end)
  button(actions,'Cancelar',()=>{if(clientPicker)return chooseSource(true);destination='';picking=false;filesSelected.clear();openFolder(p,start)})
  button(actions,filesSelected.size===p.items.length?'Desmarcar todas':'Todas',()=>{
   if(filesSelected.size===p.items.length)filesSelected.clear()
   else p.items.forEach((_,i)=>filesSelected.add(i))
   openFolder(p,start)
  })
  const add=button(actions,'',()=>spaceCreate(p,Array.from(filesSelected).sort((a,b)=>a-b)),true)
  add.id='addSpace'
  add.textContent='Adicionar à galeria do cliente ('+filesSelected.size+')';add.disabled=!filesSelected.size
 }
 const jobs=[]
 for(let i=start;i<end;i++){
  const b=button(tiles,'',()=>{
   if(!picking)return showImage(p,i)
   if(filesSelected.has(i))filesSelected.delete(i);else filesSelected.add(i)
   b.setAttribute('aria-pressed',filesSelected.has(i))
   $('addSpace').textContent='Adicionar à galeria do cliente ('+filesSelected.size+')';$('addSpace').disabled=!filesSelected.size
   actions.children[2].textContent=filesSelected.size===p.items.length?'Desmarcar todas':'Todas'
  })
  if(picking)b.setAttribute('aria-pressed',filesSelected.has(i))
  else if(project?.id===p.id&&index===i)b.setAttribute('aria-current','true')
  b.innerHTML='<span>Carregando…</span><small></small>';b.lastChild.textContent=(p.items[i].favorite?'★ ':'')+p.items[i].name
  if(!picking)jobs.push(()=>preview(p,i,b.firstChild,500,id))
 }
 dialog.scrollTop=0
 async function drain(){while(id===version&&jobs.length)await jobs.shift()()}
 if(picking)watchThumbs(tiles,p,0,id)
 else{drain();drain()}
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
async function editFromGallery(p,i){
 if(project?.id!==p.id){
  const list=await loadFolderFiles(p)
  await preserveDraft(all)
  activate(p,list,i)
 }else if(index!==i)openPhoto(i)
 closeCollection();switchPane(false)
 dialog.close()
 if(!desktop.matches)stage.scrollIntoView({block:'nearest'})
}
function showImage(p,i){
 folder=p
 if(inlineGallery()&&project?.id===p.id&&index!==i){
  openPhoto(i);holdIndex()
 }
 const id=++version;selected=i;page=Math.floor(i/12)*12
 trail('Fotos')
 album.innerHTML='<div class="albumBar"><span></span><button id="gPrev" aria-label="Anterior">‹</button><button id="gNext" aria-label="Próxima">›</button></div><div id="gPhoto">Preparando foto…</div><div class="albumBar"><span role="status"></span><button id="gEdit">Editar</button><button id="gDownload">Baixar PNG</button></div>'
 album.firstChild.firstChild.textContent=(i+1)+' / '+p.items.length+' · '+p.items[i].name
 $('gPrev').disabled=!i;$('gNext').disabled=i+1===p.items.length
 $('gPrev').onclick=()=>showImage(p,i-1);$('gNext').onclick=()=>showImage(p,i+1)
 const status=album.lastChild.firstChild,save=$('gDownload')
 $('gEdit').onclick=async()=>{
  lock(true)
  try{await editFromGallery(p,i)}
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
   const name=a.name.replace(/\.[^.]+$/,'')+'-STUU.'+(mode==='png'?'png':'jpg')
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
 if(e.key==='Escape'&&inlineGallery()){e.preventDefault();back();return}
 if(e.target.matches('input,select,textarea'))return
 if(selected<0||busy)return
 if(e.key==='ArrowLeft')$('gPrev').click()
 if(e.key==='ArrowRight')$('gNext').click()
}
dialog.onclose=()=>{
 if(dialog.open)return
 stopThumbs();picker.hidden=true;clientPicker=false;source=null
 form.hidden=true;pickGrid.replaceChildren();pickTools.replaceChildren()
 galleryBtn.setAttribute('aria-expanded','false')
 if(project&&!saveTimer&&all.some(p=>p.id===project.id&&index!==p.index))scheduleSave()
 spaceReset();trail("Editor");filesSelected.clear();picking=false;version++;album.replaceChildren();album.hidden=true;inside.hidden=false;folder=null;selected=-1;heading.textContent='Galeria';$('gSave').hidden=$('gNew').hidden=false}
$('gNew').onclick=()=>{dialog.close();importFiles()}
const form=$('gForm'),pickTools=document.createElement('div'),pickGrid=document.createElement('div')
pickTools.className='albumTools';pickGrid.className='photoGrid'
form.after(pickTools,pickGrid)
const chosen=new Set()
const neutral=[0,64,128,191,255]
function hasCurve(a){
 return Object.values(a.s.curves||{}).some(points=>points?.some((v,i)=>v!==neutral[i]))
}
function changed(a){
 const {curves,...settings}=a.s
 return !!(a.rot||settings.angle||settings.crop||hasCurve(a)||hasEdits(settings))
}
const picker=document.createElement('section')
picker.id='folderPicker';picker.hidden=true
picker.innerHTML='<h2>Escolha a pasta</h2><p></p><input type="search" aria-label="Buscar pasta" placeholder="Buscar pasta"><div></div>'
inside.before(picker)
let clientPicker=false,source=null,thumbObserver=null
function stopThumbs(){
 thumbObserver?.disconnect();thumbObserver=null
}
function watchThumbs(grid,p,start,id){
 stopThumbs()
 const pending=new Set(),indices=new Map()
 let running=0
 function run(){
  while(running<2&&pending.size&&version===id){
   const tile=pending.values().next().value
   pending.delete(tile)
   running++
   preview(p,indices.get(tile),tile.firstChild,440,id).finally(()=>{running--;run()})
  }
 }
 thumbObserver=new IntersectionObserver(entries=>{
  if(version!==id)return
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&!target.querySelector('canvas'))pending.add(target)
   if(!isIntersecting){
    pending.delete(target)
    if(target.querySelector('canvas'))target.firstChild.textContent='Carregando…'
   }
  }
  run()
 },{root:dialog,rootMargin:'450px 0px'})
 Array.from(grid.children).forEach((tile,i)=>{indices.set(tile,start+i);thumbObserver.observe(tile)})
}
function chooseSource(client=false){
 stopThumbs();version++;clientPicker=client;source=null
 filesSelected.clear();chosen.clear();folder=null;selected=-1;picking=client
 form.hidden=inside.hidden=album.hidden=spaceView.hidden=goSpace.hidden=$('gNew').hidden=$('gSave').hidden=true
 pickGrid.replaceChildren();pickTools.replaceChildren();album.replaceChildren()
 picker.hidden=false;dialog.scrollTop=0
 heading.textContent=client?'Fotos para o cliente':'Selecionar e salvar'
 trail(client?'Clientes':'Galeria')
 const search=picker.querySelector('input'),list=picker.lastChild
 picker.querySelector('p').textContent='Toque em uma pasta para ver e selecionar as fotos.'
 const rows=all.slice().sort((a,b)=>Number(b.id===project?.id)-Number(a.id===project?.id)||b.updated-a.updated)
 if(!client&&!rows.some(p=>p.id===project?.id))rows.unshift({name:project?.name||'Fotos do editor',id:project?.id,items:photos})
 search.value='';search.hidden=rows.length<5
 search.oninput=()=>{
  list.replaceChildren()
  for(const p of rows){
   if(!norm(p.name).includes(norm(search.value)))continue
   const active=p.id===project?.id
   const tile=button(list,'',()=>{
    picker.hidden=true
    if(client)openFolder(p)
    else copyForm(false,active?{...p,items:photos}:p)
   })
   tile.innerHTML='<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M2 21V5Q2 2 5 2H12L16 6H27Q30 6 30 9V21Q30 24 27 24H5Q2 24 2 21Z"/><path d="M2 10H30"/></svg><strong></strong><small></small>'
   tile.querySelector('strong').textContent=p.name
   const n=p.items.length
   tile.lastChild.textContent=fmt(n)+(n===1?' foto':' fotos')+(active?' · Atual':'')
   tile.disabled=!n
  }
  if(!list.children.length)list.textContent=rows.length?'Nenhuma pasta encontrada.':'Salve uma pasta na Galeria para selecionar fotos.'
 }
 search.oninput()
}
function exitPicker(){
 picker.hidden=true;picking=false;destination=''
 if(clientPicker){clientPicker=false;return spaceHome()}
 inside.hidden=false;goSpace.hidden=$('gSave').hidden=$('gNew').hidden=false
 heading.textContent='Galeria';trail('Editor');draw()
}
function cancelCopy(){
 stopThumbs();source=null
 form.hidden=true;msg.textContent='';version++;pickGrid.replaceChildren();pickTools.replaceChildren()
 if(folder)return openFolder(folder,page)
 chooseSource()
}
function copyForm(one,p={items:photos,name:project?.name}){
 source=p
 chosen.clear()
 if(one)chosen.add(index)

 inside.hidden=false;album.hidden=goSpace.hidden=$('gNew').hidden=$('gSave').hidden=true
 heading.textContent=p.name||'Fotos do editor';trail(folder?folder.name:'Escolha a pasta')
 form.hidden=false
 $('gName').value=one?(current.name.replace(/\.[^.]+$/,'').slice(0,80)+' · cópia'):p.name?(p.name+' · cópia').slice(0,90):'Minha edição'
 drawSelection()
}
async function selection(){
 const items=source.items.filter((_,i)=>chosen.has(i))
 return items[0]?.file?items:loadFolderFiles({items})

}
function drawSelection(){
 const photos=source.items,id=++version,end=photos.length
 pickTools.replaceChildren();pickGrid.replaceChildren()
 const submit=form.querySelector('button[type=submit]')
 const counter=document.createElement('strong')
 counter.setAttribute('role','status')
 pickTools.append(counter)
 button(pickTools,'Trocar pasta',()=>chooseSource())
 const tip=document.createElement('small')
 tip.textContent='Toque nas fotos para marcar ou use um atalho.'
 pickTools.append(tip)
 function update(){
  form.querySelector('label').textContent='Nome da nova pasta'
  counter.textContent=chosen.size+' de '+photos.length+(chosen.size===1?' selecionada':' selecionadas')
  submit.disabled=downloadBtn.disabled=!chosen.size
  pickGrid.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',chosen.has(i)))
 }
 for(const [label,test] of [['Todas',()=>true],['Editadas',changed],['Com curvas',hasCurve],['Sem edição',a=>!changed(a)],['Limpar',()=>false]]){
  button(pickTools,label,()=>{
   chosen.clear();photos.forEach((a,i)=>{if(test(a))chosen.add(i)})
   update()
  })
 }
 const downloadBtn=button(pickTools,'Exportar seleção',()=>perform(async()=>{
  const list=await selection()
  dialog.close();exportMenu('all',list)
 }))
 for(let i=0;i<end;i++){
  const a=photos[i],tile=button(pickGrid,'',()=>{
   if(chosen.has(i))chosen.delete(i);else chosen.add(i)
   update()
  })
  tile.innerHTML='<span>Carregando…</span><small></small>'
  tile.lastChild.textContent=(hasCurve(a)?'Curvas · ':changed(a)?'Editada · ':'')+a.name
 }
 update();dialog.scrollTop=0;watchThumbs(pickGrid,source,0,id)
}
$('gSave').onclick=()=>chooseSource()
$('gCancel').onclick=cancelCopy
form.onsubmit=e=>{
 e.preventDefault()
 const name=$('gName').value.trim()
 if(name&&chosen.size)perform(async()=>{
  const list=await selection()
  await saveFolder(name,list,Math.max(0,list.indexOf(current)))
  pickGrid.replaceChildren();pickTools.replaceChildren()
 })
}

// Return to the active photo before an editor control handles the event.
function resumeEditor(e){
 if(!inlineGallery()||dialog.contains(e.target)||galleryBtn.contains(e.target)||spaceBtn.contains(e.target))return
 if(!e.target.closest('#tools,#panel,aside,#bar,#help,#touchTools'))return
 if(busy){e.preventDefault();e.stopImmediatePropagation();return}
 dialog.close()
}
for(const type of ['click','input','change'])document.addEventListener(type,resumeEditor,true)
window.addEventListener('keydown',e=>{
 if(!inlineGallery()||dialog.contains(e.target))return
 if(e.key==='Escape'||e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();e.stopImmediatePropagation()
  if(e.key==='Escape')back()
  else if(selected>=0&&!busy)$(e.key==='ArrowLeft'?'gPrev':'gNext').click()
 }
},true)
window.addEventListener('drop',e=>{
 if(!inlineGallery())return
 if(busy){e.stopImmediatePropagation();e.preventDefault()}else dialog.close()
},true)
async function openGallery(toSpace){
 if(busy||dialog.open)return
 if(!toSpace){
  if(main.classList.contains('wide'))wideEdit(false)
  if(focusing()||main.classList.contains('sideMask'))focusMode(false)
  stage.classList.remove('full','zoomed')
  if(modal.open)modal.close()
  if($('rt')?.open)$('rt').finishEditing()
  galleryBtn.setAttribute('aria-expanded','true')
  dialog.show()
  if(!desktop.matches)$('bar').scrollIntoView({block:'start'})
 }else dialog.showModal()
 trail("Editor");dialog.scrollTop=0;grid.replaceChildren();$('gForm').hidden=true;$('gSearch').value='';$('gOrder').value='date'
 await perform(async()=>{
  if(!db||await flush()===false)throw Error()
  all=await read('projects')
  for(const folder of all)for(const a of folder.items)if(a.bytes==null)a.bytes=(await read('files',a.key))?.size||0
  summary();draw();if(toSpace)await spaceHome()
 })
}
window.saveGalleryCopy=async one=>{
 if(busy)return
 modal.close()
 if(!dialog.open)await openGallery(false)
 if(!dialog.open)return
 if(one)copyForm(true)
 else chooseSource()
}
// Space stores rendered proofs separately from editable projects.
let spaceDB,spaceMode='',spaceDoc=null,proofIndex=0,logoBitmap=null,proofBitmap=null,proofRequest=0,dirty=false
function spaceStorage(){
 if(!spaceDB)spaceDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('neo1-client-spaces',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('folders',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>{spaceDB=null;reject(req.error)}
 })
 return spaceDB
}
async function spaceData(method,value){
 const database=await spaceStorage()
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('folders',method==='getAll'||method==='get'?'readonly':'readwrite')
  const table=tx.objectStore('folders'),req=value===undefined?table[method]():table[method](value)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error||Error())
 })
}
function spaceReset(){
 ++proofRequest;proofBitmap?.close?.();logoBitmap?.close?.()
 proofBitmap=logoBitmap=spaceDoc=null;spaceMode=destination='';dirty=false
 spaceView.hidden=true;spaceView.replaceChildren();goSpace.hidden=false
}
function spaceScreen(mode,title,label){
 stopThumbs();picker.hidden=true;form.hidden=true
 if(mode!=='create'){clientPicker=false;picking=false;filesSelected.clear()}
 if(inlineGallery()){
  dialog.close();dialog.showModal()
  galleryBtn.setAttribute('aria-expanded','false')
 }
 version++;spaceMode=mode;selected=-1
 heading.textContent=title;trail(label)
 inside.hidden=album.hidden=goSpace.hidden=$('gSave').hidden=$('gNew').hidden=true
 spaceView.hidden=false;spaceView.replaceChildren();dialog.scrollTop=0
}
function returnToCenter(){
 if(!dialog.matches(':modal')||main.matches('.focused,.wide,.touchStudio')||stage.matches('.full'))return
 dialog.close();dialog.show()
 galleryBtn.setAttribute('aria-expanded','true')
 if(!desktop.matches)$('bar').scrollIntoView({block:'start'})
}
function choosePhotos(id=''){
 returnToCenter()
 spaceReset();destination=id
 chooseSource(true)
}
async function spaceBack(){
 if(spaceMode!=='edit')returnToCenter()
 if(spaceMode==='create'){spaceView.hidden=true;openFolder(folder,page);return}
 if(spaceMode==='edit'){
  if(dirty&&!await saveSpace())return
  return spaceHome()
 }
 spaceReset()
 if(folder)return openFolder(folder,page)
 heading.textContent='Galeria';trail('Editor');inside.hidden=false
 $('gSave').hidden=$('gNew').hidden=false;draw()
}
async function spaceHome(){
 spaceReset();spaceScreen('home','Salvos para clientes','Galeria')
 spaceView.innerHTML='<div class="spaceTop"><div><h2>Pastas de clientes</h2><p>Selecione fotos editadas da Galeria e crie um link de visualização.</p></div><button class="on" id="newSpace">＋ Selecionar fotos</button></div><div id="spaces"></div>'
 $('newSpace').onclick=()=>choosePhotos()
 const host=$('spaces')
 try{
  const spaces=await spaceData('getAll')
  if(!host.isConnected)return
  if(!spaces.length)host.innerHTML='<div class="gEmpty">Escolha fotos de uma pasta da Galeria para montar a primeira apresentação.</div>'
  for(const f of spaces.sort((a,b)=>b.updated-a.updated)){
   const card=button(host,'',()=>editSpace(f))
   card.innerHTML='<span></span><small></small>'
   card.firstChild.textContent=f.name
   card.lastChild.textContent=f.proofs.length+' fotos · '+(f.link?.expires>Date.now()?'Link ativo · ':'')+(f.mark?'Com marca-d’água':'Sem marca-d’água')
  }
 }catch{host.textContent='Não foi possível acessar as pastas deste navegador.'}
}
async function proofBlob(p,i){
 const a=await fileAt(p,i),img=await decode(a.file)
 const c=framed(img,a,1600),pixelsIn=pixels(c);img.close?.()
 const result=grade(pixelsIn,a.s,styles[a.s.preset],meter(pixelsIn.data))
 c.getContext('2d').putImageData(result,0,0)
 return jpegProof(c,.94)
}
function jpegProof(c,q){
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error()),'image/jpeg',q))
}
async function spaceCreate(p,ids){
 if(!ids.length)return
 spaceScreen('create','Adicionar à galeria do cliente','Fotos')
 spaceView.innerHTML='<form id="spaceCreate"><h2></h2><label>Destino<select id="spaceDest"><option value="">Criar nova pasta</option></select></label><label id="spaceNameLabel">Nome da pasta<input id="spaceName" maxlength="90" required></label><button class="on">Continuar</button><p role="status"></p></form>'
 const form=$('spaceCreate'),dest=$('spaceDest'),field=$('spaceName'),status=form.lastChild
 form.firstChild.textContent=ids.length+(ids.length===1?' foto selecionada':' fotos selecionadas')
 field.value=p.name
 const submit=form.querySelector('button');submit.disabled=true
 let list
 try{list=await spaceData('getAll')}catch{status.textContent='Armazenamento indisponível.';return}
 if(!form.isConnected)return
 for(const row of list)dest.add(new Option(row.name,row.id))
 if(destination)dest.value=destination
 dest.onchange=()=>{field.disabled=$('spaceNameLabel').hidden=!!dest.value}
 dest.onchange();submit.disabled=false
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!dest.value&&!field.value.trim())return field.focus()
  if(!dest.value&&list.some(f=>norm(f.name)===norm(field.value))){status.textContent='Esse nome já existe. Escolha a pasta no campo Destino ou use outro nome.';return}
  lock(true)
  try{
   const f=dest.value?await spaceData('get',dest.value):{id:crypto.randomUUID(),name:field.value.trim(),proofs:[],presentation:'editorial',mark:true,count:1,size:95,opacity:45,position:'center'}
   for(let j=0;j<ids.length;j++){
    status.textContent='Preparando '+(j+1)+' de '+ids.length
    const i=ids[j],key=p.id+'/'+p.items[i].key+'/'+i
    const item={key,blob:await proofBlob(p,i)}
    const prior=f.proofs.findIndex(a=>a.key===key)
    if(prior<0)f.proofs.push(item);else f.proofs[prior]=item
   }
   f.updated=Date.now();await spaceData('put',f)
   filesSelected.clear();picking=false;destination=''
   await editSpace(f)
  }catch{status.textContent='Falha ao preparar as fotos. Confira o espaço disponível e tente novamente.'}
  finally{lock(false)}
 }
}
function markedProof(source,f,logo){
 const c=document.createElement('canvas')
 const w=c.width=source.width,h=c.height=source.height,g=c.getContext('2d')
 g.drawImage(source,0,0)
 if(!f.mark)return c
 if(!logo){
  logo=document.createElement('canvas');logo.width=1000;logo.height=240
  const ctx=logo.getContext('2d')
  ctx.font='600 164px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='white';ctx.shadowColor='#000';ctx.shadowBlur=14
  ctx.fillText(f.text?.trim()||'PRÉVIA',500,120,940)
 }
 const n=f.count,ratio=logo.width/logo.height
 // Fit exactly n marks into rows, centering the incomplete final row.
 const cols=Math.min(n,Math.max(1,Math.round(Math.sqrt(n*w/h/Math.max(.35,Math.min(3,ratio))))))
 const rows=Math.ceil(n/cols),cellW=w/cols,cellH=h/rows
 const scale=Math.min(cellW/logo.width,cellH/logo.height)*f.size/100
 const lw=logo.width*scale,lh=logo.height*scale
 const [ax,ay]=({center:[.5,.5],tl:[.04,.04],tr:[.96,.04],bl:[.04,.96],br:[.96,.96]})[f.position]
 const stamp=document.createElement('canvas')
 stamp.width=Math.max(1,Math.ceil(lw));stamp.height=Math.max(1,Math.ceil(lh))
 const ink=stamp.getContext('2d')
 ink.imageSmoothingQuality='high'
 ink.drawImage(logo,0,0,stamp.width,stamp.height)
 g.globalAlpha=f.opacity/100;g.imageSmoothingQuality='high'
 for(let i=0;i<n;i++){
  const row=Math.floor(i/cols),used=Math.min(cols,n-row*cols)
  const x=(i%cols+(cols-used)/2)*cellW+(cellW-lw)*ax
  const y=row*cellH+(cellH-lh)*ay
  g.drawImage(stamp,x,y,lw,lh)
 }
 return c
}
async function saveSpace(){
 const f=spaceDoc
 if(!f)return false
 try{
  f.updated=Date.now();await spaceData('put',f)
  if(spaceDoc===f){dirty=false;$('proofStatus').textContent='Salvo neste navegador.'}
  return true
 }catch{if($('proofStatus'))$('proofStatus').textContent='Não foi possível salvar. Confira o armazenamento.';return false}
}
function showProof(){
 if(!proofBitmap||!spaceDoc)return
 const host=$('proofStage')
 host.dataset.presentation=spaceDoc.presentation==='editorial'?'editorial':'classic'
 const c=markedProof(proofBitmap,spaceDoc,logoBitmap)
 c.setAttribute('aria-label','Prévia do cliente')
 host.replaceChildren(c)
 $('proofNumber').textContent=(proofIndex+1)+' / '+spaceDoc.proofs.length
 $('proofPrev').disabled=proofIndex===0
 $('proofNext').disabled=proofIndex===spaceDoc.proofs.length-1
 $('proofDrop').disabled=spaceDoc.proofs.length===1
}
async function loadProof(i){
 const token=++proofRequest
 const next=await decode(spaceDoc.proofs[i].blob)
 if(token!==proofRequest){next.close?.();return}
 proofBitmap?.close?.();proofBitmap=next;proofIndex=i;showProof()
}
async function clientRequest(data){
 const r=await fetch('/api/provas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok)throw Error(r.status===429?'Limite de publicações atingido. Tente mais tarde.':'Falha ao acessar as prévias. Tente novamente.')
 return r.json()
}
function setupLinks(f,status){
 const create=$('publishProof'),copy=$('copyProof'),remove=$('removeProof'),url=$('linkProof'),hint=$('linkHint')
 function refresh(){
  const active=f.link?.expires>Date.now()
  copy.hidden=remove.hidden=url.hidden=!active
  create.hidden=!!active
  url.value=active?location.origin+'/cliente.html#'+f.link.key:''
  hint.textContent=active?'Válido até '+new Date(f.link.expires).toLocaleString('pt-BR')+'. Para publicar alterações, revogue e crie outro link.':'Qualquer pessoa com o link pode ver as prévias por 7 dias. Sem download dos originais. Prints e cópias da tela ainda são possíveis.'
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(url.value);status.textContent='Link copiado.'}
  catch{url.focus();url.select();status.textContent='Selecione Copiar no dispositivo.'}
 }
 async function revoke(){
  if(!f.link)return
  await clientRequest({op:'remove',owner:f.link.owner})
  delete f.link;refresh();await saveSpace()
 }
 remove.onclick=async()=>{
  if(!confirm('Revogar o acesso deste link agora?'))return
  lock(true)
  try{await revoke();status.textContent='Link revogado.'}catch(e){status.textContent=e.message}finally{lock(false)}
 }
 create.onclick=async()=>{
  if(f.proofs.length>150){status.textContent='Separe as fotos em pastas de até 150 prévias por link.';return}
  if(!f.mark&&!confirm('Publicar sem marca-d’água? As prévias poderão ser copiadas.'))return
  lock(true)
  let link
  try{
   if(!await saveSpace())return
   status.textContent='Criando link…'
   link=await clientRequest({op:'start',title:f.name,count:f.proofs.length,presentation:f.presentation==='editorial'?'editorial':'classic'})
   for(const [index,item] of f.proofs.entries()){
    status.textContent='Publicando '+(index+1)+' de '+f.proofs.length
    const source=await decode(item.blob)
    const c=markedProof(source,f,logoBitmap);source.close?.()
    const out=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(c.width,c.height))
    out.width=Math.max(1,Math.round(c.width*scale));out.height=Math.max(1,Math.round(c.height*scale))
    out.getContext('2d').drawImage(c,0,0,out.width,out.height)
    const photo=out.toDataURL('image/jpeg',.8).split(',')[1]
    await clientRequest({op:'put',owner:link.owner,index,photo})
   }
   f.link=link
   if(!await saveSpace())throw Error('Falha ao salvar o link neste dispositivo.')
   refresh();status.textContent='Link pronto para copiar.'
  }catch(e){
   if(link){delete f.link;await clientRequest({op:'remove',owner:link.owner}).catch(()=>{})}
   status.textContent=e.message
  }finally{lock(false)}
 }
 refresh()
 return revoke
}
async function editSpace(f){
 spaceScreen('edit',f.name,'Clientes')
 spaceDoc=f;proofIndex=0;dirty=false
 spaceView.innerHTML=`<div class="spaceTop"><h2>Prévia do cliente</h2><button id="proofMore">＋ Adicionar fotos</button></div>
 <div id="proofLayout"><div><div id="proofStage"></div><div class="proofNav"><button id="proofPrev" aria-label="Foto anterior">‹</button><span id="proofNumber"></span><button id="proofNext" aria-label="Próxima foto">›</button><button id="proofDrop">Remover da pasta</button></div></div>
 <section id="proofSettings"><label>Apresentação ao cliente<select id="proofPresentation"><option value="editorial">Editorial · grade e apresentação</option><option value="classic">Clássica · fundo escuro</option></select></label><label class="markSwitch"><input type="checkbox" id="proofMark"> Marca-d’água em todas as fotos</label>
 <div class="markModes"><button id="proofGiant">Gigante</button><button id="proofRepeat">Repetida</button></div>
 <label>Texto da marca<input id="markText" maxlength="42" placeholder="PRÉVIA"></label>
 <label class="logoLabel">Ou usar um logo<input id="proofLogo" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <div id="proofSliders"></div>
 <label>Posição<select id="proofPosition"><option value="center">Centro</option><option value="tl">Superior esquerda</option><option value="tr">Superior direita</option><option value="bl">Inferior esquerda</option><option value="br">Inferior direita</option></select></label>
 <p>Com várias marcas, a posição vale dentro de cada célula. O tamanho é proporcional ao espaço disponível.</p>
 <button id="proofSave">Salvar ajustes</button>
 <button class="on" id="publishProof">Criar link para o cliente</button>
 <input id="linkProof" readonly hidden aria-label="Link para o cliente">
 <button class="on" id="copyProof" hidden>Copiar link</button><button id="removeProof" hidden>Revogar link</button>
 <p id="linkHint"></p>
 <button id="proofExport">Exportar prévias em HTML</button>
 <div id="proofStatus" role="status"></div><button id="proofDelete">Excluir pasta de cliente</button></section></div>`
 const status=$('proofStatus'),mark=$('proofMark'),pos=$('proofPosition')
 const token=++proofRequest
 const logo=f.logo?await decode(f.logo):null
 if(token!==proofRequest){logo?.close?.();return}
 logoBitmap=logo
 mark.checked=f.mark;pos.value=f.position
 const presentation=$('proofPresentation');presentation.value=f.presentation==='editorial'?'editorial':'classic'
 presentation.onchange=()=>{f.presentation=presentation.value;changed()}
 function changed(){
  dirty=true;status.textContent='Ajustes não salvos'
  $('proofSliders').inert=!f.mark;pos.disabled=!f.mark;showProof()
 }
 for(const [key,title,min,max] of [['count','Quantidade de marcas',1,500],['size','Tamanho',5,100],['opacity','Opacidade',1,100]]){
  const label=document.createElement('label')
  label.innerHTML='<span>'+title+' <output></output></span><input type="range" aria-label="'+title+'">'
  const input=label.lastChild,out=label.querySelector('output')
  input.min=min;input.max=max;input.value=f[key];input.id='proof_'+key
  const sync=()=>{out.value=f[key]+(key==='count'?'':'%');input.style.setProperty('--p',100*(f[key]-min)/(max-min)+'%')}
  input.oninput=()=>{f[key]=+input.value;sync();changed()}
  $('proofSliders').append(label);sync()
 }
 $('proofSliders').inert=!f.mark;pos.disabled=!f.mark
 mark.onchange=()=>{
  
  f.mark=mark.checked;changed()
 }
 pos.onchange=()=>{f.position=pos.value;changed()}
 $('proofLogo').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
   const next=await decode(file)
   if(spaceDoc!==f){next.close?.();return}
   logoBitmap?.close?.();logoBitmap=next;f.logo=file;f.text=$('markText').value=''
   f.mark=mark.checked=true;changed()
  }catch{status.textContent='Logo inválido. Use um arquivo PNG, JPEG ou WebP.'}
 }
 const revoke=setupLinks(f,status)
 $('markText').value=f.text||''
 $('markText').oninput=e=>{
  f.text=e.target.value;delete f.logo;logoBitmap?.close?.();logoBitmap=null;$('proofLogo').value=''
  f.mark=mark.checked=true;changed()
 }
 for(const [id,count] of [['proofGiant',1],['proofRepeat',12]])$(id).onclick=()=>{
  f.mark=mark.checked=true;pos.value=f.position='center'
  for(const [k,v] of Object.entries({size:95,count,opacity:count===1?45:35})){
   const slider=$('proof_'+k);slider.value=v;slider.oninput()
  }
 }
 $('proofSave').onclick=saveSpace
 $('proofPrev').onclick=()=>loadProof(proofIndex-1)
 $('proofNext').onclick=()=>loadProof(proofIndex+1)
 $('proofDrop').onclick=async()=>{
  if(f.proofs.length<2||!confirm('Remover esta prévia da pasta? A foto da Galeria será mantida.'))return
  f.proofs.splice(proofIndex,1);dirty=true
  await loadProof(Math.min(proofIndex,f.proofs.length-1));await saveSpace()
 }
 $('proofMore').onclick=async()=>{if(await saveSpace())choosePhotos(f.id)}
 $('proofDelete').onclick=async()=>{
  if(!confirm('Excluir a pasta “'+f.name+'” e revogar o link? As fotos da Galeria serão mantidas.'))return
  lock(true);try{await revoke();await spaceData('delete',f.id);await spaceHome()}catch{status.textContent='Não foi possível excluir a pasta.'}finally{lock(false)}
 }
 $('proofExport').onclick=()=>clientFile(f,status)
 await loadProof(0)
}
// Embed only flattened preview JPEGs. No project settings, logo files or source files.
function viewer(){
 const images=JSON.parse(document.getElementById('proofs').textContent)
 const photo=document.querySelector('img'),buttons=document.querySelectorAll('button')
 let index=0,x
 function display(i){
  index=Math.max(0,Math.min(i,images.length-1));photo.src=images[index]
  document.querySelector('output').textContent=(index+1)+' / '+images.length
  buttons[0].disabled=index===0;buttons[1].disabled=index===images.length-1
 }
 buttons[0].onclick=()=>display(index-1);buttons[1].onclick=()=>display(index+1)
 document.oncontextmenu=document.ondragstart=()=>false
 document.onkeydown=e=>{
  if(e.key==='ArrowLeft')display(index-1)
  if(e.key==='ArrowRight')display(index+1)
  if((e.ctrlKey||e.metaKey)&&['p','s'].includes(e.key.toLowerCase()))e.preventDefault()
 }
 photo.ontouchstart=e=>{x=e.touches[0].clientX}
 photo.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>55)display(index-Math.sign(d))}
 display(0)
}
async function clientFile(f,status){
 if(!f.mark&&!confirm('Gerar as prévias sem marca-d’água? O cliente poderá capturar a tela.'))return
 lock(true)
 try{
  if(!await saveSpace())return
  const safe=f.name.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])
  const parts=[`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe}</title>
  <style>*{box-sizing:border-box}body{background:#101011;color:#eee;margin:0;height:100vh;height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr) auto;font:14px system-ui;user-select:none;-webkit-user-select:none}header,footer{padding:14px;display:flex;justify-content:center;align-items:center;gap:18px;background:#19191b}header{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}img{width:100%;height:100%;object-fit:contain;-webkit-touch-callout:none}button{color:white;border:0;border-radius:10px;background:#333338;min-height:42px;padding:0 20px;font:inherit}button:disabled{opacity:.35}@media print{body{display:none}}</style>
  <header>Space · ${safe}</header><img draggable="false" alt="Prévia"><footer><button>Anterior</button><output></output><button>Próxima</button></footer><script type="application/json" id="proofs">[`]
  for(let i=0;i<f.proofs.length;i++){
   status.textContent='Gerando prévia '+(i+1)+' de '+f.proofs.length
   const source=await decode(f.proofs[i].blob)
   const c=markedProof(source,f,logoBitmap);source.close?.()
   const blob=await jpegProof(c,.88);c.width=c.height=1
   const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})
   if(i)parts.push(',')
   parts.push(new Blob([JSON.stringify(url)]))
  }
  parts.push(']</script><script>('+viewer.toString()+')()</script></html>')
  const file=new Blob(parts,{type:'text/html;charset=utf-8'})
  download(file,'Space-'+folderSafe(f.name)+'.html')
  status.textContent='Arquivo gerado · '+bytes(file.size)+'. Envie o HTML ao cliente para abrir no navegador.'
 }catch{status.textContent='Falha ao gerar o arquivo. Verifique o logo e o espaço disponível.'}
 finally{lock(false)}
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
  const labels={save:all?'Selecionar fotos':'Salvar cópia',download:all?'Baixar todas':'Baixar foto',sync:'Aplicar efeito',adjust:'Opções',send:'Enviar foto'}
  b.querySelector('span').textContent=labels[icon]
  b.title=title;b.lastChild.textContent=sub
 }
 tile('save',all?'Selecionar e salvar na Galeria':'Salvar cópia na Galeria','Galeria local',()=>saveGalleryCopy(!all))
 tile('download',all?'Baixar todas em ZIP':'Baixar foto',all?'JPEG · ZIP':'JPEG · Original',()=>batch(all?photos.slice():[current],all?'zip':'one',null,{
  folder:folderSafe(project?.name||'STUU')||'STUU',individualSize:true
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
