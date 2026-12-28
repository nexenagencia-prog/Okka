(()=>{
const templates=['Teste','Retratos de estúdio','Moda editorial','Casamento','Família','Campanha de verão','Lifestyle','Beleza','Preto e branco']
const sets=[[0,1,2,3,4],[4,0],[1,3,0],[0,1],[2,4],[1,2,3],[3,1],[4,2,0],[0,3]]
const fmt=n=>n.toLocaleString('pt-BR')
function bytes(n){
 const unit=n>=1073741824?3:n>=1048576?2:n>=1024?1:0
 return (n/1024**unit).toLocaleString('pt-BR',{maximumFractionDigits:1})+' '+['B','KB','MB','GB'][unit]
}
const dialog=document.createElement('dialog');dialog.id='gallery';dialog.setAttribute('aria-label','Galeria')
dialog.innerHTML='<div class="gPage"><div class="gHead"><button id="gBack" aria-label="Voltar ao editor">'+returnIcon+'</button><strong>Galeria</strong><button id="gSave">Salvar cópia</button><button id="gNew">＋ Nova pasta</button></div><div class="gInside"><div class="gSummary"><div><small>Originais na galeria</small><div id="gSpace">—</div></div><p id="gTotal"></p></div><div id="gMeter"></div><div id="gLegend"></div><form id="gForm" hidden><label for="gName">Nome da cópia</label><input id="gName" required maxlength="90"><button type="submit">Salvar</button><button type="button" id="gCancel">Cancelar</button></form><div id="gMessage" role="status"></div><div class="gControls"><div id="gViews"></div><input id="gSearch" type="search" placeholder="Buscar pasta" aria-label="Buscar pasta"><select id="gOrder" aria-label="Ordenar pastas"><option value="date">Recentes</option><option value="name">Nome</option><option value="size">Mais fotos</option></select></div><div id="gFolders"></div><p class="gFoot">Fotos e ajustes ficam neste navegador. Exporte as fotos antes de limpar os dados do site.</p></div></div>'
document.body.append(dialog)
let all=[],filter='Todas',busy=false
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
  key.textContent=['JPEG','PNG','WebP','Outros'][i]+'  '+bytes(n);$('gLegend').append(key)
 })
}
function draw(){
 const q=norm($('gSearch').value),sort=$('gOrder').value
 const entries=all.map(p=>({...p,slot:templates.indexOf(p.name)}))
 for(const [i,name] of templates.entries())if(!all.some(p=>norm(p.name)===norm(name)))entries.push({name,slot:i,demo:true,items:sets[i]})
 const rows=entries.filter(p=>norm(p.name).includes(q)&&(filter==='Todas'||(filter==='Exemplos'?p.demo:!p.demo)))
 rows.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt-BR'):sort==='size'?b.items.length-a.items.length:(b.updated||0)-(a.updated||0))
 grid.replaceChildren()
 for(const p of rows){
  const active=project?.id===p.id&&!p.demo
  const card=button(grid,'',()=>openFolder(p))
  card.className='gCard'
  const id=p.slot===-1?Array.from(p.id).reduce((a,c)=>a+c.charCodeAt(0),0)%9:p.slot
  card.dataset.color=id
  card.innerHTML='<span class="gCover"></span><span class="gFront"><span class="gTitle"></span><span class="gMeta"><b></b><small></small><em></em></span></span>'
  card.querySelector('.gTitle').textContent=p.name
  card.querySelector('b').textContent=fmt(p.items.length)
  card.querySelector('small').textContent=p.items.length===1?'foto':'fotos'
  const size=p.items.reduce((n,x)=>n+(x.bytes||0),0)
  card.querySelector('em').textContent=p.demo?'Exemplo':size?bytes(size):'Local'
  if(active){card.setAttribute('aria-current','true');card.querySelector('em').textContent='Em edição'}
  card.title=(p.demo?'Abrir exemplo · ':'Abrir · ')+p.name
 }
 if(!rows.length)grid.textContent=q?'Nenhuma pasta com esse nome.':'Nenhuma pasta nesta seleção.'
 for(const b of $('gViews').children)b.setAttribute('aria-pressed',b.textContent===filter)
}
for(const view of ['Todas','Salvas','Exemplos'])button($('gViews'),view,()=>{filter=view;draw()})
$('gSearch').oninput=$('gOrder').onchange=draw
async function perform(fn){
 if(busy)return
 lock(true);msg.textContent='Carregando…'
 try{await fn();msg.textContent=''}
 catch(err){msg.textContent=err.message==='duplicate'?'Já existe uma pasta com esse nome.':'Não foi possível acessar a pasta. Confira o armazenamento do navegador.'}
 finally{lock(false)}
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
 activate(p,copies,n);dialog.close()
}
function openFolder(p){
 perform(async()=>{
  if(p.demo){
   const list=sets[p.slot].map(i=>item(i+'.webp',templates[p.slot]+' '+(i+1)+'.webp'))
   if(p.slot===8)for(const a of list)a.s.sat=-100
   await saveFolder(p.name,list,0)
  }else{
   if(p.id!==project?.id)await restore(p)
   dialog.close()
  }
 })
}
$('gBack').onclick=()=>dialog.close()
dialog.oncancel=e=>{if(busy)e.preventDefault()}
dialog.onkeydown=e=>e.stopPropagation()
$('gNew').onclick=()=>{dialog.close();importFiles()}
$('gSave').onclick=()=>{
 $('gForm').hidden=false;$('gName').value=project?(project.name+' · cópia').slice(0,90):'Minha edição';$('gName').select()
}
$('gCancel').onclick=()=>{$('gForm').hidden=true;msg.textContent=''}
$('gForm').onsubmit=e=>{e.preventDefault();const name=$('gName').value.trim();if(name)perform(()=>saveFolder(name,photos,index))}
$('projects').onclick=()=>{
 if(busy||dialog.open)return
 dialog.showModal();dialog.scrollTop=0;grid.replaceChildren();$('gForm').hidden=true;filter='Todas';$('gSearch').value='';$('gOrder').value='date'
 perform(async()=>{
  if(!db||await flush()===false)throw Error()
  all=await read('projects')
  for(const folder of all)for(const a of folder.items)if(a.bytes==null)a.bytes=(await read('files',a.key))?.size||0
  summary();draw()
 })
}
})()
