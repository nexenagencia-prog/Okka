let project=null,db,saveTimer,revision=0
const statusText=$('state')
const desktop=matchMedia('(min-width:821px)')
const mat=$('mat'),wideBtn=$('wideBtn')
const workspaceShades=[
 ['Branco','#ffffff'],['Cinza claro','#bfbfbf'],['Cinza médio','#808080'],
 ['Cinza escuro','#404040'],['Cinza mais escuro','#202020'],['Okka','#111112'],['Preto','#000000']
]
let workspaceIndex=-1
function setWorkspace(i){
 const [name,color]=workspaceShades[i]
 workspaceIndex=i
 document.documentElement.style.setProperty('--paper',color)
 document.documentElement.classList.toggle('lightUI',i<=2)
 document.querySelector('meta[name="theme-color"]').content=color
 try{localStorage.setItem('okka.background',name)}catch{}
}
try{
 const savedShade=localStorage.getItem('okka.background')
 const savedIndex=workspaceShades.findIndex(([name])=>name===savedShade)
 if(savedIndex>=0)setWorkspace(savedIndex)
}catch{}
$('bgToggle').onclick=()=>setWorkspace((workspaceIndex+1)%workspaceShades.length)
function fitFrame(){
 if(!desktop.matches)return
 const filmH=stage.classList.contains('hasFilm')&&!main.classList.contains('wide')?68:0
 const height=Math.max(1,mat.clientHeight-filmH)
 const ratio=canvas.width/Math.max(1,canvas.height)
 const width=Math.min(mat.clientWidth,height*ratio)
 stage.style.setProperty('--frameW',width+'px')
 stage.style.setProperty('--frameH',(width/ratio+filmH)+'px')
 stage.classList.toggle('compactFrame',width<420)
 stage.classList.toggle('tinyFrame',width<290)
}
new ResizeObserver(fitFrame).observe(mat)
let layoutBefore=[],returnToFull=false
function wideEdit(on){
 if(on===main.classList.contains('wide'))return
 if(on){
  returnToFull=stage.classList.contains('full')
  layoutBefore=['leftOff','rightOff'].filter(k=>main.classList.contains(k))
  if(focusing())focusMode(false)
 }
 stage.classList.remove('full','zoomed')
 main.classList.remove('leftOff','rightOff')
 main.classList.toggle('wide',on)
 if(!on){main.classList.add(...layoutBefore);stage.classList.toggle('full',returnToFull)}
 wideBtn.setAttribute('aria-pressed',on)
 wideBtn.title=on?'Voltar ao estúdio':'Editar em tela grande com Ajustes e Presets'
 wideBtn.setAttribute('aria-label',wideBtn.title)
 wideBtn.lastElementChild.textContent=on?'Voltar':'Editar'
 togglePanels();fitFrame()
}
const cropShortcut=button(wideBtn.parentElement,'',()=>$('cropper').click())
cropShortcut.id='cropShortcut'
cropShortcut.title='Recortar'
cropShortcut.setAttribute('aria-label','Recortar')
cropShortcut.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3v13a2 2 0 0 0 2 2h13M3 6h1m5 0h7a2 2 0 0 1 2 2v7m0 5v1"/></svg>'
wideBtn.before(cropShortcut)
wideBtn.firstElementChild.innerHTML='<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H9Zm0 0v16m4-9 5-4m-4 0h4v4"/>'
wideBtn.onclick=()=>wideEdit(!main.classList.contains('wide'))
function togglePanels(){
 for(const side of ['left','right']){
  const b=$(side),closed=main.classList.contains(side+'Off')
  b.title=(closed?'Mostrar':'Recolher')+' painel '+(side==='left'?'esquerdo':'direito')
  b.setAttribute('aria-label',b.title)
  b.setAttribute('aria-expanded',!closed)
  if(!b.firstChild)b.innerHTML='<svg viewBox="0 0 16 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 6-6 6 6 6"/></svg>'
  b.firstChild.style.transform=(side==='right')!==closed?'scaleX(-1)':''
  b.onclick=()=>{main.classList.toggle(side+'Off');togglePanels()}
 }
}
function positionArrows(){

 if(desktop.matches)mat.append($('left'),$('right'))
 else{$('bar').prepend($('left'));$('bar').append($('right'))}
 togglePanels();fitFrame()
}
desktop.addEventListener('change',positionArrows)
positionArrows()
$('importTop').onclick=importFiles
function read(store,key){
 return new Promise((resolve,reject)=>{
  const table=db.transaction(store).objectStore(store)
  const q=key===undefined?table.getAll():table.get(key)
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 })
}
function write(meta,files=[],progress){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['projects','files'],'readwrite')
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
  tx.objectStore('projects').put(meta,meta.id)
  progress?.start(tx)
  try{
   files.forEach((p,i)=>{
    const request=tx.objectStore('files').put(p.file,p.key)
    if(progress)request.onsuccess=()=>progress.saved(i)
   })
  }catch(error){tx.abort();reject(error)}
 })
}
function snapshot(p,list,n){
 return {...p,updated:Date.now(),index:n,items:list.map(({file,...rest})=>({...rest,bytes:file?.size??rest.bytes??0}))}
}
function scheduleSave(){
 if(!project||!db)return
 clearTimeout(saveTimer);statusText.textContent=''
 saveTimer=setTimeout(flush,200)
}
function flush(){
 clearTimeout(saveTimer);saveTimer=0
 if(!project||!db)return
 const rev=++revision
 return write(snapshot(project,photos,index)).then(()=>{
  if(rev===revision&&!saveTimer)statusText.textContent=''
 },()=>{statusText.textContent='Falha ao salvar';notify('Não foi possível salvar. Exporte as fotos antes de sair.');return false})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)flush()})
window.addEventListener('pagehide',()=>{if(saveTimer)flush()})
function activate(p,list,n){
 if(typeof resetStudio==="function")resetStudio()
 project={id:p.id,name:p.name};photos=list
 $('folderName').textContent=p.name;$('folderName').title=p.name;$('projects').title='Galeria · '+p.name
 try{localStorage.okkaLast=p.id}catch{}
 cache.clear();openPhoto(n)
}
async function loadFolderFiles(p){
 const list=await Promise.all(p.items.map(async entry=>{
  const file=await read('files',entry.key)
  if(!file)throw Error()
  return {...entry,file}
 }))
 return list
}
async function restore(p){
 activate(p,await loadFolderFiles(p),p.index)
}
function projectImport(batch){
 if(!db){
  show('Armazenamento indisponível','<p>O navegador não permitiu salvar projetos. Você pode editar e exportar apenas nesta sessão.</p>')
  button(article,'Continuar sem salvar',()=>{modal.close();photos=batch;openPhoto(0)})
  return
 }
 show('Salvar na Galeria','<label for="destFolder">Pasta de destino</label><select id="destFolder"><option value="">Nova pasta</option></select><label for="projectName">Nome da pasta</label><input id="projectName" maxlength="90" autocomplete="off"><p id="summary"></p><p class="note">As fotos e os ajustes ficam neste navegador e podem ser perdidos se você limpar os dados do site.</p><div id="problem" role="alert"></div>')
 const field=$('projectName'),dest=$('destFolder')
 field.value=batch[0].name.replace(/\.[^.]+$/,'').slice(0,90)
 $('summary').textContent=batch.length===1?'1 foto selecionada':batch.length+' fotos selecionadas'
 for(const p of batch)p.key=crypto.randomUUID()
 async function saveBatch(append){
  if(!field.isConnected)return
  if(!append&&!field.value.trim()){field.focus();return}
  const destId=dest.value
  let p={id:crypto.randomUUID(),name:field.value.trim()}
  let list=batch,n=0,transaction=null,stopped=false
  function stop(){
   stopped=true
   try{transaction?.abort()}catch{}
  }
  const ui=transferCard('Importando',batch,stop)
  ui.file(0)
  try{
   await new Promise(resolve=>setTimeout(resolve,100))
   if(stopped||!ui.active())return
   if(project&&await flush()===false)throw Error()
   if(append){
    p=await read('projects',destId)
    if(!p)throw Error()
    const earlier=await loadFolderFiles(p)
    n=earlier.length;list=earlier.concat(batch)
   }
   if(stopped||!ui.active())return
   await write(snapshot({id:p.id,name:p.name},list,n),batch,{
    start(tx){transaction=tx},
    saved(i){ui.file(i);ui.advance(i+1)}
   })
   transaction=null
   if(stopped||!ui.active())return
   ui.complete()
   activate(p,list,n)
   await ui.finish()
  }catch{
   if(!stopped&&ui.active()){
    show('Importação interrompida','<p>Confira o espaço disponível e tente novamente.</p>')
    button(article,'Tentar novamente',()=>projectImport(batch),true)
   }
  }finally{ui.dispose()}
 }
 const create=button(article,'Criar pasta e importar',()=>saveBatch(!!dest.value),true)
 dest.onchange=()=>{
  field.hidden=!!dest.value
  field.previousElementSibling.hidden=false
  field.style.display=dest.value?'none':''
  field.previousElementSibling.style.display=dest.value?'none':''
  create.textContent=dest.value?'Adicionar à pasta':'Criar pasta e importar'
 }
 if(project)dest.add(new Option(project.name+' · atual',project.id))
 read('projects').then(list=>{for(const f of list)if(f.id!==project?.id)dest.add(new Option(f.name,f.id))}).catch(()=>{})
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)create.click()}
 exportChoices(article)
 field.select()
}
async function initProjects(){
 try{
  db=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('okka-studio',1)
   q.onupgradeneeded=()=>{for(const name of ['projects','files'])q.result.createObjectStore(name)}
   q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
  })
  const id=localStorage.okkaLast
  if(id){const p=await read('projects',id);if(p)return await restore(p)}
 }catch{notify(db?'Abra seu trabalho na Galeria.':'Armazenamento local indisponível.')}
 openPhoto(0)
}
initProjects()

const sideEdit=button($('edit').firstElementChild,'Ao lado',()=>{
 const lateral=main.classList.toggle('sideEdit')
 sideEdit.textContent=lateral?'Abaixo':'Ao lado'
 sideEdit.setAttribute('aria-pressed',lateral)
})
sideEdit.id='sideEdit'
sideEdit.title='Mudar posição dos ajustes'
