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
  b.innerHTML='<span>Carregando…</span><small></small>';b.lastChild.textContent=p.items[i].name
  jobs.push(()=>preview(p,i,b.firstChild,500,id))
 }
 dialog.scrollTop=0
 async function drain(){while(id===version&&jobs.length)await jobs.shift()()}
 drain();drain()
}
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
 save.onclick=async()=>{
  let worker;save.disabled=true;status.textContent='Preparando PNG…'
  try{
   const a=await fileAt(p,i);worker=new Worker('engine.js')
   const blob=await render(a,worker,{kind:a.s.upscale?'enlarge':'extreme',png:true})
   if(version===id){download(blob,a.name.replace(/\.[^.]+$/,'')+'-NEO1.png');status.textContent='Download solicitado'}
  }catch{status.textContent='Falha ao preparar o arquivo.'}
  finally{worker?.terminate();save.disabled=false}
 }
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
 show(all?'Lote · '+photos.length+' fotos':'Foto atual','<p></p>')
 article.firstChild.textContent=all?'Use a foto aberta como referência ou salve cada foto com seus ajustes atuais.':current.name
 if(all)button(article,'Aplicar efeito em todas',()=>$('apply').click(),true)
 button(article,all?'Salvar todas na Galeria':'Salvar cópia na Galeria',()=>saveGalleryCopy(!all))
 button(article,all?'Baixar todas em ZIP':'Baixar foto',()=>batch(all?photos.slice():[current],all?'zip':'one',null,{
  folder:folderSafe(project?.name||'NEO1')||'NEO1',individualSize:true
 }),!all)
 button(article,'Formato, qualidade e destino',()=>exportMenu(all?'all':'one'))
 const hint=document.createElement('small')
 hint.textContent='A Galeria guarda cópias editáveis neste navegador. O download gera arquivos JPEG no dispositivo.'
 article.append(hint)
}
for(const [label,all] of [['Salvar',false],['Lote',true]]){
 const b=button($('photoBottom'),label,()=>actions(all))
 b.className='photoAction'
 b.title=all?'Aplicar efeito, salvar ou baixar todas':'Salvar cópia ou baixar foto'
 $('rotatePhoto').before(b)
}
})()
