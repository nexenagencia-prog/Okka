let project=null,db,saveTimer,revision=0
const statusText=$('state')
const desktop=matchMedia('(min-width:821px)')
const mat=$('mat'),wideBtn=$('wideBtn')
const backgrounds=[
 ['Okka','#111112'],['Preto','#000000'],['Cinza mais escuro','#202020'],
 ['Cinza escuro','#404040'],['Cinza médio','#808080'],['Cinza claro','#bfbfbf'],['Branco','#ffffff']
]
const palette=$('palette')
function background(i){
 const [title,color]=backgrounds[i]
 document.documentElement.style.setProperty('--paper',color)
 document.documentElement.classList.toggle('lightUI',i>=4)
 document.querySelector('meta[name="theme-color"]').content=color
 Array.from(palette.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 $('bgToggle').title='Fundo · '+title
 try{localStorage.setItem('okka.background',title)}catch{}
}
function showPalette(open){
 palette.hidden=!open
 $('bgToggle').setAttribute('aria-expanded',open)
}
backgrounds.forEach(([title,c],i)=>{
 const swatch=button(palette,title,()=>{background(i);showPalette(false);$('bgToggle').focus()})
 swatch.style.setProperty('--swatch',c)
})
let initialShade=0
try{initialShade=Math.max(0,backgrounds.findIndex(([title])=>title===localStorage.getItem('okka.background')))}catch{}
background(initialShade)
$('bgToggle').onclick=()=>showPalette(palette.hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#backgrounds'))showPalette(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('#backgrounds'))showPalette(false)})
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
let layoutBefore=[]
function wideEdit(on){
 if(on===main.classList.contains('wide'))return
 if(on){
  layoutBefore=['leftOff','rightOff'].filter(k=>main.classList.contains(k))
  if(focusing())focusMode(false)
 }
 stage.classList.remove('full','zoomed')
 main.classList.remove('leftOff','rightOff')
 main.classList.toggle('wide',on)
 if(!on)main.classList.add(...layoutBefore)
 wideBtn.setAttribute('aria-pressed',on)
 wideBtn.title=on?'Voltar ao estúdio':'Editar em tela grande com Ajustes e Presets'
 wideBtn.setAttribute('aria-label',wideBtn.title)
 wideBtn.lastElementChild.textContent=on?'Voltar':'Editar'
 togglePanels();fitFrame()
}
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
 if(!desktop.matches)wideEdit(false)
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
function write(meta,files=[]){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['projects','files'],'readwrite')
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
  tx.objectStore('projects').put(meta,meta.id)
  for(const p of files)tx.objectStore('files').put(p.file,p.key)
 })
}
function snapshot(p,list,n){
 return {...p,updated:Date.now(),index:n,items:list.map(({file,...rest})=>rest)}
}
function scheduleSave(){
 if(!project||!db)return
 clearTimeout(saveTimer);statusText.textContent='Salvando…'
 saveTimer=setTimeout(flush,200)
}
function flush(){
 clearTimeout(saveTimer);saveTimer=0
 if(!project||!db)return
 const rev=++revision
 return write(snapshot(project,photos,index)).then(()=>{
  if(rev===revision&&!saveTimer)statusText.textContent='Salvo neste navegador'
 },()=>{statusText.textContent='Falha ao salvar';notify('Não foi possível salvar. Exporte as fotos antes de sair.');return false})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)flush()})
window.addEventListener('pagehide',()=>{if(saveTimer)flush()})
function activate(p,list,n){
 if(typeof resetStudio==="function")resetStudio()
 project={id:p.id,name:p.name};photos=list
 $('projects').textContent=p.name;$('projects').title=p.name+' · Projetos'
 try{localStorage.okkaLast=p.id}catch{}
 cache.clear();openPhoto(n)
}
async function restore(p){
 const list=await Promise.all(p.items.map(async entry=>{
  const file=await read('files',entry.key)
  if(!file)throw Error()
  return {...entry,file}
 }))
 activate(p,list,p.index)
}
function projectImport(batch){
 if(!db){
  show('Armazenamento indisponível','<p>O navegador não permitiu salvar projetos. Você pode editar e exportar apenas nesta sessão.</p>')
  button(article,'Continuar sem salvar',()=>{modal.close();photos=batch;openPhoto(0)})
  return
 }
 show('Novo projeto','<label for="projectName">Nome do projeto</label><input id="projectName" maxlength="90" autocomplete="off"><p id="summary"></p><p class="note">As fotos e os ajustes ficam neste navegador e podem ser perdidos se você limpar os dados do site.</p><div id="problem" role="alert"></div>')
 const field=$('projectName')
 field.value=batch[0].name.replace(/\.[^.]+$/,'').slice(0,90)
 $('summary').textContent=batch.length===1?'1 foto selecionada':batch.length+' fotos selecionadas'
 for(const p of batch)p.key=crypto.randomUUID()
 async function saveBatch(append){
  if(!append&&!field.value.trim()){field.focus();return}
  const p=append?project:{id:crypto.randomUUID(),name:field.value.trim()}
  const list=append?photos.concat(batch):batch,n=append?photos.length:0
  article.querySelectorAll('button').forEach(b=>b.disabled=true)
  $('problem').textContent='Salvando fotos…'
  try{
   if(project&&await flush()===false)throw Error()
   await write(snapshot(p,list,n),batch)
   activate(p,list,n);modal.close()
  }catch{
   if(field.isConnected){
    $('problem').textContent='Não foi possível salvar. Confira o espaço disponível ou importe menos fotos.'
    article.querySelectorAll('button').forEach(b=>b.disabled=false)
   }
  }
 }
 const create=button(article,'Criar projeto e importar',()=>saveBatch(false),true)
 if(project)button(article,'Adicionar a '+project.name,()=>saveBatch(true))
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)create.click()}
 field.select()
}
$('projects').onclick=async()=>{
 show('Projetos','<p class="note">Salvos neste navegador</p>')
 button(article,'＋ Importar fotos',()=>{modal.close();importFiles()},true)
 if(!db)return
 try{
  if(project&&await flush()===false)return
  const all=await read('projects')
  for(const p of all.sort((a,b)=>b.updated-a.updated)){
   button(article,p.name+' · '+p.items.length+(p.items.length===1?' foto':' fotos')+' · '+new Date(p.updated).toLocaleString('pt-BR'),async()=>{
    try{await restore(p);modal.close()}catch{notify('Não foi possível abrir o projeto.')}
   },project?.id===p.id)
  }
 }catch{notify('Não foi possível consultar os projetos.')}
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
 }catch{notify(db?'Abra seu trabalho em Projetos.':'Armazenamento local indisponível.')}
 openPhoto(0)
}
initProjects()
