;(()=>{
 const supported=typeof window.showDirectoryPicker==='function'
 const panel=document.createElement('dialog')
 panel.id='wireless'
 panel.setAttribute('aria-labelledby','wifiTitle')
 panel.innerHTML=`<header><strong id="wifiTitle">Captura Wi-Fi</strong><button aria-label="Fechar">×</button></header>
 <div class="wifiStatus" role="status"></div>
 <p class="wifiHelp"></p>
 <fieldset>
 <button class="source">Escolher pasta do dispositivo</button>
 <label class="check"><input type="checkbox" id="wifiNested" checked> Incluir subpastas da câmera</label>
 <label class="check"><input type="checkbox" id="wifiEarlier"> Importar também as fotos já existentes</label>
 <label>Destino na Galeria<select id="wifiDest"></select></label>
 <label id="wifiNew">Nome da nova pasta<input maxlength="90" id="wifiName"></label>
 <label>Preset de entrada<select id="wifiStyle"></select></label>
 </fieldset>
 <label class="check"><input type="checkbox" id="wifiFollow" checked> Mostrar última captura no editor</label>
 <label class="check"><input type="checkbox" id="wifiAwake"> Manter a tela ligada durante a captura</label>
 <div class="wifiLog"></div>
 <p class="wifiNote">JPEG, PNG e WebP. HEIC e AVIF dependem do aparelho. Para RAW + JPEG, será usado o JPEG. Os originais permanecem na pasta e as cópias ficam neste navegador.</p>
 <footer><button id="wifiStop">Encerrar</button><button id="wifiStart"></button></footer>
 <input type="file" multiple hidden accept="image/*">`
 document.body.append(panel)
 panel.onkeydown=e=>e.stopPropagation()
 const get=s=>panel.querySelector(s),status=get('.wifiStatus'),log=get('.wifiLog')
 const dest=$('wifiDest'),style=$('wifiStyle'),name=$('wifiName'),source=get('.source'),follow=$('wifiFollow')
 const start=$('wifiStart'),stop=$('wifiStop'),files=get('input[type=file]')
 const icons=[]
 let directory=null,session=null,starting=false,serial=0
 for(const bar of [$('tools'),$('touchTools')]){
  if(!bar)continue
  const b=document.createElement('button')
  b.className='wifiTool';b.setAttribute('aria-label','Captura Wi-Fi');b.title='Captura Wi-Fi'
  b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2 8Q12 0 22 8M5.3 11.6Q12 6.1 18.7 11.6M8.6 15.1Q12 12.3 15.4 15.1"/><circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none"/></svg>'
  // Keep the collapse control last on touch devices.
  bar.insertBefore(b,bar.id==='touchTools'?bar.lastElementChild:null)
  b.onclick=open;icons.push(b)
 }
 get('header button').onclick=()=>panel.close()
 get('.wifiHelp').textContent=supported?'No aplicativo da câmera, configure a transferência automática por Wi-Fi. Escolha aqui a mesma pasta de recebimento. Mantenha esta aba visível durante o ensaio.':'Este navegador não monitora pastas. Use a transferência Wi-Fi da câmera e selecione as fotos recebidas manualmente ou abra a NIVES em um navegador com acesso a pastas.'
 for(const el of [source,$('wifiNested').parentElement,$('wifiEarlier').parentElement])el.hidden=!supported
 dest.onchange=()=>{$('wifiNew').hidden=!!dest.value}
 const awake=$('wifiAwake')
 awake.parentElement.hidden=!supported||!navigator.wakeLock
 let wake=null
 async function updateWake(){
  if(wake){const previous=wake;wake=null;await previous.release().catch(()=>{})}
  if(!awake.checked||!session||session.paused||session.manual||document.hidden)return
  try{
   const lock=await navigator.wakeLock.request('screen')
   if(!session||session.paused||!awake.checked||wake)await lock.release()
   else wake=lock
  }catch{awake.checked=false;notify('O aparelho não permitiu manter a tela ligada.')}
 }
 awake.onchange=updateWake
 function refresh(){
  const s=session,active=s&&!s.paused
  get('fieldset').disabled=!!s||starting
  start.disabled=starting||!!s?.busy&&s.paused||!db
  start.textContent=starting?'Preparando…':!supported?'Selecionar fotos':active?'Pausar':s?'Retomar':'Iniciar captura'
  stop.hidden=!s||starting;stop.disabled=!!s?.stopping
  follow.disabled=starting
  for(const b of icons){
   b.dataset.state=active?'live':s?'paused':'off'
   b.title=s?'Captura Wi-Fi · '+(active?'Ativa':'Pausada')+' · '+s.count:'Captura Wi-Fi'
  }
  if(s){
   status.textContent=(active?'Monitorando':'Pausada')+' · '+s.target.name+' · '+s.count+' recebida(s)'
   log.textContent=(s.warning||s.last||'Aguardando a primeira foto…')+(s.skipped?' · '+s.skipped+' ignorada(s)':'')
  }
 }
 async function open(){
  if(panel.open||starting)return
  if($('rt')?.open)return notify('Conclua o retoque antes de configurar a captura.')
  panel.showModal();refresh()
  if(session)return
  start.disabled=true
  status.textContent=supported?'Pasta monitorada · Configuração':'Importação manual'
  log.textContent=''
  try{
   const rows=await read('projects')
   dest.replaceChildren(new Option('＋ Nova pasta',''))
   for(const p of rows.sort((a,b)=>b.updated-a.updated))dest.add(new Option(p.name,p.id))
   dest.value=project?.id||'';dest.onchange()
   const base='Ensaio '+new Date().toLocaleDateString('pt-BR').replaceAll('/','-')
   name.value=base
   for(let n=2;rows.some(p=>p.name===name.value);n++)name.value=base+' · '+n
   const saved=style.value
   style.replaceChildren(new Option('Original',''))
   const keys=[...new Set([...Object.keys(styles),...recipes.keys()])].filter(k=>!['Original','Off'].includes(k))
   for(const k of keys.sort((a,b)=>labelFor(a).localeCompare(labelFor(b),'pt-BR')))style.add(new Option(labelFor(k),k))
   if(keys.includes(saved))style.value=saved
   refresh()
  }catch{log.textContent='Armazenamento da Galeria indisponível.'}
 }
 source.onclick=async()=>{
  try{
   directory=await window.showDirectoryPicker({id:'neo1-capture',mode:'read'})
   source.textContent='Trocar pasta · '+directory.name
   log.textContent='Origem selecionada. Inicie a captura antes de fotografar.'
  }catch(e){if(e.name!=='AbortError')log.textContent='Pasta indisponível. Escolha uma pasta local com acesso de leitura.'}
 }
 const compatible=f=>/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(f.name)
 const signature=(path,f)=>JSON.stringify([path,f.size,f.lastModified])
 async function scan(s,dir,prefix='',rows=[]){
  for await(const entry of dir.values()){
   if(s.paused||s.token!==serial)break
   const path=prefix+entry.name
   if(entry.kind==='directory'&&s.nested)await scan(s,entry,path+'/',rows)
   else if(entry.kind==='file'&&compatible(entry)){
    try{
     const file=await entry.getFile()
     if(file.size)rows.push({file,path,key:signature(path,file)})
    }catch(e){if(e.name!=='NotFoundError')throw e}
   }
  }
  return rows
 }
 function pause(s,reason=''){
  s.paused=true;clearTimeout(s.timer);s.warning=reason;updateWake()
  if(reason)notify(reason)
  refresh()
 }
 function valid(s){
  return s===session&&!s.paused&&s.token===serial
 }
 function blocked(s){
  return !s.manual&&(document.hidden||!!document.querySelector('dialog[open]:not(#wireless)'))
 }
 async function prepare(row,s){
  // Detach the gallery copy from the file handle before validating or storing it.
  const f=row.file,bytes=await f.arrayBuffer()
  if(/\.jpe?g$/i.test(f.name)){
   const tail=new Uint8Array(bytes,Math.max(0,bytes.byteLength-4096))
   if(!tail.some((v,i)=>v===217&&i>0&&tail[i-1]===255))throw Error('JPEG incompleto')
  }
  const file=new File([bytes],f.name,{type:f.type,lastModified:f.lastModified})
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
  if(s.hashes.has(hash))return null
  const img=await decode(file)
  img.close?.()
  const p=item(file,f.name)
  p.key=crypto.randomUUID();p.captureHash=hash
  if(s.preset)p.s=settingsFor(s.preset,p.s)
  return p
 }
 async function commit(s,batch){
  if(!valid(s)||!batch.length||blocked(s))return false
  if(photos!==s.collection)throw Error('changed')
  const first=s.newFolder
  if(first){
   if(await flush()===false)throw Error('save')
   await window.prepareCaptureDraft(s.target.name)
  }
  if(!valid(s)||blocked(s))return false
  if(photos!==s.collection)throw Error('changed')
  const list=first?batch:photos.concat(batch)
  const n=first||follow.checked?list.length-1:index
  // Serialize editor autosaves with the metadata + original file transaction.
  const saving=write(snapshot(s.target,list,n),batch)
  captureWrite=saving
  try{await saving}finally{captureWrite=null}
  s.count+=batch.length
  for(const a of batch)s.hashes.add(a.captureHash)
  s.last=batch.at(-1).name;s.warning=''
  if(photos!==s.collection)throw Error('changed')
  if(first){
   s.newFolder=false
   activate(s.target,list,n)
  }else{
   photos=list
   if(follow.checked&&!blocked(s)&&!$('rt')?.open)openPhoto(list.length-1)
   else{
    $('pos').textContent=(index+1)+' / '+list.length;$('count').textContent=list.length
    gallery();syncFilm(true);warmSlides()
   }
  }
  s.collection=photos
  if(!s.manual&&!panel.open)notify('Wi-Fi · '+s.count+' · '+s.last)
  refresh()
  return true
 }
 async function consume(s,rows){
  const batch=[],done=[],hashes=new Set()
  for(const row of rows){
   if(!valid(s)||blocked(s))return
   try{
    const a=await prepare(row,s)
    if(a&&!hashes.has(a.captureHash)){batch.push(a);hashes.add(a.captureHash)}
    done.push(row.key)
   }catch(e){
    if(e.name==='NotAllowedError')throw e
    const failures=(s.errors.get(row.key)||0)+1
    s.errors.set(row.key,failures)
    if(failures>=4||s.manual){s.seen.add(row.key);s.skipped++;s.warning='Arquivo ilegível ou incompatível · '+row.file.name}
   }
  }
  if(!batch.length||await commit(s,batch))for(const k of done)s.seen.add(k)
 }
 async function tick(s){
  if(!valid(s)||s.busy)return
  s.busy=true
  try{
   if(s.collection!==photos)return pause(s,'A coleção mudou. Encerre a sessão e escolha o destino novamente.')
   if(blocked(s))return
   const rows=await scan(s,s.dir)
   if(!valid(s))return
   const ready=rows.filter(r=>!s.seen.has(r.key)&&s.previous.has(r.key))
   s.previous=new Set(rows.map(r=>r.key))
   ready.sort((a,b)=>a.file.lastModified-b.file.lastModified||a.path.localeCompare(b.path))
   await consume(s,ready.slice(0,4))
  }catch(e){
   pause(s,e.name==='QuotaExceededError'?'Sem espaço na Galeria. Os originais continuam na pasta.':e.message==='changed'?'A coleção mudou. Inicie outra sessão.':'Falha de leitura ou gravação. Verifique a pasta e o espaço disponível.')
  }finally{
   s.busy=false;refresh()
   if(s.stopping&&s===session)return stop.onclick()
   if(valid(s))s.timer=setTimeout(()=>tick(s),1600)
  }
 }
 stop.onclick=()=>{
  if(!session)return
  if(session.busy){session.stopping=true;pause(session,'Encerrando…');return}
  const total=session.count
  pause(session);session=null;serial++
  panel.close();notify('Captura encerrada · '+total+' foto(s)')
 }
 async function begin(manual){
  if(starting||session)return
  if(!dest.value&&!name.value.trim()){name.focus();return}
  starting=true;refresh();log.textContent='Verificando pastas…'
  try{
   const rows=await read('projects'),target=rows.find(p=>p.id===dest.value)
   if(dest.value&&!target)throw Error('Destino indisponível.')
   if(!target&&rows.some(p=>p.name.trim().toLowerCase()===name.value.trim().toLowerCase()))throw Error('Esse nome já existe. Selecione a pasta ou escolha outro nome.')
   const s={token:++serial,dir:directory,nested:$('wifiNested').checked,manual,preset:style.value,
    target:target||{id:crypto.randomUUID(),name:name.value.trim()},newFolder:!target,
    count:0,skipped:0,seen:new Set(),previous:new Set(),hashes:new Set(),errors:new Map()}
   if(!manual){
    if(directory.queryPermission&&await directory.queryPermission({mode:'read'})!=='granted')throw Error('Escolha novamente a pasta de origem para autorizar a leitura.')
    const initial=await scan(s,directory)
    if(!$('wifiEarlier').checked)for(const r of initial)s.seen.add(r.key)
   }
   if(!panel.open)return
   if(target&&target.id!==project?.id){
    if(await flush()===false)throw Error('Não foi possível salvar a edição atual.')
    await window.prepareCaptureDraft(target.name)
    await restore(target)
   }
   s.collection=photos
   if(target)for(const a of photos)if(a.captureHash)s.hashes.add(a.captureHash)
   session=s
   if(manual){
    try{
     for(let i=0;i<manual.length;i+=4)await consume(s,manual.slice(i,i+4).map(file=>({file,key:signature(file.name,file)})))
     if(s.count)panel.close()
     notify(s.count+' foto(s) importada(s) · '+s.skipped+' incompatível(is)')
     log.textContent=s.count?'':'Nenhuma foto nova e compatível.'
    }finally{session=null}
   }else{
    updateWake();panel.close();notify('Captura ativa · '+s.target.name)
    tick(s)
   }
  }catch(e){log.textContent=e.name==='Error'?e.message:'Não foi possível iniciar. Confira a pasta e a permissão de acesso.'}
  finally{starting=false;refresh()}
 }
 start.onclick=async()=>{
  if(starting)return
  if(session){
   if(!session.paused)return pause(session)
   try{
    if(await directory.requestPermission({mode:'read'})!=='granted')throw Error()
    session.paused=false;session.warning='';updateWake();panel.close();tick(session)
   }catch{log.textContent='Autorize a leitura ou encerre e escolha outra pasta.'}
   return
  }
  if(!supported){files.click();return}
  if(!directory){await source.onclick();if(!directory)return}
  await begin(null)
 }
 files.onchange=()=>{const list=Array.from(files.files).filter(compatible);files.value='';if(list.length)begin(list);else log.textContent='Selecione imagens compatíveis.'}
 document.addEventListener('visibilitychange',()=>{
  updateWake()
  if(!document.hidden&&session&&!session.manual&&!session.busy){clearTimeout(session.timer);tick(session)}
 })
})()
