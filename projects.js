let project=null,db,saveTimer,revision=0
const statusText=$('state')
function togglePanels(){
 for(const side of ['left','right']){
  const b=$(side),closed=main.classList.contains(side+'Off')
  b.title=(closed?'Mostrar':'Recolher')+' painel '+(side==='left'?'esquerdo':'direito')
  b.setAttribute('aria-label',b.title)
  b.setAttribute('aria-expanded',!closed)
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M8 4v16M16 9l-3 3 3 3"/></svg>'
  b.firstChild.style.transform=side==='right'?'scaleX(-1)':''
  b.onclick=()=>{main.classList.toggle(side+'Off');togglePanels()}
 }
}
togglePanels()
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
