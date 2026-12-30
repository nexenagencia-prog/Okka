const $=id=>document.getElementById(id),stage=$('stage'),modal=$('modal'),article=modal.querySelector('article'),canvas=$('preview'),ctx=canvas.getContext('2d')
const paths={
adjust:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
skin:'M14.1 4.4A7.3 7.3 0 0 0 2 10c0 5.6 3.6 10.5 7.6 10.5M6 10h.5m5 0h.5M7.3 14.5q1.7 1.5 3.4 0M19 1.7c.4 2.6 1.1 3.3 3.7 3.7C20.1 5.8 19.4 6.5 19 9c-.4-2.5-1.1-3.2-3.7-3.6C17.9 5 18.6 4.3 19 1.7ZM15 16.8l5.8-6a1.2 1.2 0 0 1 1.8 1.6L17 19m-2-2.2c-3.1 0-1.7 3.2-4 4.8 4.1.6 6.2-.4 6-2.6z',
mask:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
plus:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5L5 19',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.2',
reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M19 5l-1.4 1.4',
copy:'M9 9h12v12H9zM5 15H3V3h12v2',save:'M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
compare:'M12 2v20M9 5H5q-2 0-2 2v10q0 2 2 2h4M15 5h4q2 0 2 2v10q0 2-2 2h-4',
expand:'M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6',zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
arrow:'M4 12h16m-6-6 6 6-6 6',photo:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M3 16l5-5 5 5 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',rotate:'M20 8V3m0 5h-5M20 8a9 9 0 1 0 0 9M9 10h6v6H9z',star:'M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'}
function button(parent,name,fn,on=false){let b=document.createElement('button');b.textContent=name;b.onclick=fn;if(on)b.className='on';parent.append(b);return b}
function icons(){document.querySelectorAll('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[b.dataset.i]+'"/></svg>');b.removeAttribute('data-i')})}
function show(title,html=''){
 const inline=['Estúdio','Luz, pele e máscaras','Céu'].includes(title)&&!main.matches('.wide,.focused,.touchStudio,.leftOff')&&!stage.matches('.full')
 if(modal.open&&inline!==modal.classList.contains('sideLab'))modal.close()
 modal.classList.toggle('sideLab',inline)
 modal.dataset.tool=inline?title:''
 if(inline){if(modal.parentElement!==main)main.append(modal)}
 else if(modal.parentElement===main)document.body.append(modal)
 modal.querySelector('h2').textContent=title;article.innerHTML=html
 if(!modal.open){if(inline)modal.show();else modal.showModal()}
 if(inline){modal.scrollTop=0;if(!desktop.matches)modal.scrollIntoView({block:'nearest'})}
}
modal.addEventListener('close',()=>{
 if(!modal.open&&modal.classList.contains('sideLab')){
  modal.classList.remove('sideLab');document.body.append(modal)
 }
})
let timer
function notify(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').style.display='block';timer=setTimeout(()=>$('toast').style.display='none',3300)}
const groups={Luz:{exposure:'Exposição',light:'Luminosidade',contrast:'Contraste',high:'Realces',shadow:'Sombras',whites:'Brancos',blacks:'Pretos'},Cor:{temp:'Temperatura',tint:'Matiz',sat:'Saturação',vib:'Vibração',neutralWhite:'Remover amarelado'},Detalhe:{texture:'Textura',clarity:'Clareza',haze:'Desembaçar',sharp:'Nitidez',vignette:'Vinheta',mix:'Intensidade do preset'}}
function clean(){return {auto:false,preset:'Original',...Object.fromEntries(Object.values(groups).flatMap(g=>Object.keys(g).map(k=>[k,k==='mix'?100:0])))}}
const item=(file,name)=>({file,name,s:clean(),rot:0})
let photos=['Aurora','Brisa','Sol','Sombra','Âmbar'].map((n,i)=>item(i+'.webp',n+' 0'+(i+1)+'.webp')),index=0,current=photos[0],tab='Luz',pic=null,ev=0,before=false,seq=0,frame
try{Object.assign(styles,JSON.parse(localStorage.okka||'{}'))}catch{}
async function decode(file){
 if(typeof file==='string')file=await (await fetch(file)).blob()
 try{return await createImageBitmap(file)}catch{
 let img=new Image(),url=URL.createObjectURL(file);img.src=url
 try{await img.decode();return img}finally{URL.revokeObjectURL(url)}
 }}
function surface(img,rot,max=Infinity,angle=0){
 let c=document.createElement('canvas'),w=img.width,h=img.height,r=Math.min(1,max/Math.max(w,h))
 c.width=Math.max(1,Math.round((rot%2?h:w)*r));c.height=Math.max(1,Math.round((rot%2?w:h)*r))
 let g=c.getContext('2d',{willReadFrequently:true});g.translate(c.width/2,c.height/2);const rad=angle*Math.PI/180
 // Minimum uniform zoom that keeps all four final corners inside the source.
 const scale=Math.cos(rad)+Math.abs(Math.sin(rad))*Math.max(c.width/c.height,c.height/c.width)
 g.scale(scale,scale);g.rotate(rot*Math.PI/2+rad);if(max<1440)g.imageSmoothingQuality="high";g.drawImage(img,-w*r/2,-h*r/2,w*r,h*r);g.resetTransform();img.close?.();return c
}
function pixels(c){return c.getContext('2d').getImageData(0,0,c.width,c.height)}
const names={'1B':'Ember','1C':'Slate'}
const labelFor=n=>Object.hasOwn(names,n)?names[n]:n
let held=null,edited=null,split=false,fraction=.5,dragId=null
const viewport=$('viewport'),divider=$('divider')
function syncComparison(){
 stage.classList.toggle('originalOnly',before)
 $('look').textContent=before?'Antes':labelFor(current.s.preset)
 $('compare').classList.toggle('on',before)
 $('compare').setAttribute('aria-pressed',before)
}
function placeDivider(){
 if(!split||!pic)return
 const w=viewport.clientWidth,h=viewport.clientHeight
 const [iw,ih]=getComputedStyle(canvas).objectFit==='cover'?[w,h]:dimensions()
 const x=(w-iw)/2+fraction*iw
 viewport.style.setProperty('--edge',x+'px')
 divider.style.left=(w-iw)/2+'px'
 divider.style.top=(h-ih)/2+'px'
 divider.style.width=iw+'px'
 divider.style.height=ih+'px'
 divider.style.setProperty('--progress',fraction*100+'%')
 divider.setAttribute('aria-valuenow',Math.round(fraction*100))
 divider.setAttribute('aria-valuetext',Math.round(fraction*100)+'% original')
}
function toggleSplit(on){
 split=on&&!!pic
 dragId=held=null;before=false
 if(split){stage.classList.remove('zoomed');fraction=.5}
 stage.classList.toggle('split',split)
 $('splitBtn').setAttribute('aria-pressed',split)
 $('splitBtn').title=split?'Fechar divisória':'Comparar com divisória'
 divider.hidden=!split
 syncComparison();placeDivider()
}
$('splitBtn').onclick=()=>toggleSplit(!split)
new ResizeObserver(placeDivider).observe(viewport)
function slide(e){
 if(e.pointerId!==dragId)return
 const rect=divider.getBoundingClientRect()
 fraction=clamp((e.clientX-rect.left)/rect.width)
 placeDivider()
}
divider.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault();dragId=e.pointerId;divider.setPointerCapture(dragId);slide(e)
}
divider.onpointermove=slide
divider.onpointerup=e=>{slide(e);if(e.pointerId===dragId)dragId=null}
divider.onpointercancel=divider.onlostpointercapture=e=>{if(e.pointerId===dragId)dragId=null}
divider.onkeydown=e=>{
 const values={ArrowLeft:fraction-.05,ArrowRight:fraction+.05,Home:0,End:1}
 if(!Object.hasOwn(values,e.key))return
 e.preventDefault();e.stopPropagation();fraction=clamp(values[e.key]);placeDivider()
}
function release(e){
 if(held===null||(e?.pointerId!=null&&e.pointerId!==held))return
 held=null;before=false;syncComparison()
}
canvas.title='Toque para alternar antes e depois ou segure para comparar'
canvas.oncontextmenu=divider.oncontextmenu=e=>e.preventDefault()
let photoDrag=null
function expandedView(){
 return stage.classList.contains('full')||main.matches('.wide,.focused,.touchStudio')
}
// Two neighboring frames, keyed by the edits used to render them.
const slideCache=new Map()
let settling=null
function slideIndex(step){return (index+step+photos.length)%photos.length}
async function prepareSlide(p,entry){
 const img=await decode(p.file)
 const format=p.rot%2?img.height+' × '+img.width:img.width+' × '+img.height
 if(slideCache.get(p)!==entry){img.close?.();return}
 const base=cropped(surface(img,p.rot,1440),p.s.crop)
 const data=pixels(p.s.angle?surface(base,0,Infinity,p.s.angle):base)
 const settings=structuredClone(p.s),ref=styles[settings.preset],light=meter(data.data)
 let result,worker
 try{
  worker=new Worker('engine.js')
  result=await new Promise((resolve,reject)=>{
   worker.onmessage=e=>resolve(e.data)
   worker.onerror=reject
   worker.postMessage({pic:data,s:settings,ref,ev:light},[data.data.buffer])
  })
 }catch{
  result=grade(pixels(settings.angle?surface(base,0,Infinity,settings.angle):base),settings,ref,light)
 }finally{worker?.terminate()}
 if(slideCache.get(p)!==entry)return
 const view=document.createElement('canvas')
 view.width=result.width;view.height=result.height
 view.getContext('2d').putImageData(result,0,0)
 view.style.cssText='position:absolute;inset:0;pointer-events:none;transition:none;width:100%;height:100%;object-fit:contain'
 view.setAttribute('aria-hidden','true')
 return entry.ready={view,base,result,format}
}
function neighbor(p){
 let entry=slideCache.get(p)
 const key=snap(p)
 if(!entry||entry.key!==key||entry.file!==p.file){
  entry={key,file:p.file}
  slideCache.set(p,entry)
  entry.promise=prepareSlide(p,entry).catch(()=>{
   if(slideCache.get(p)===entry)slideCache.delete(p)
  })
 }
 return entry
}
function warmSlides(){
 const keep=new Set(expandedView()&&photos.length>1?[photos[slideIndex(1)],photos[slideIndex(-1)]]:[])
 for(const p of slideCache.keys())if(!keep.has(p))slideCache.delete(p)
 for(const p of keep)neighbor(p)
}
function clearSlide(d){
 if(!d)return
 d.motion?.forEach(a=>a.cancel())
 d.incoming?.remove()
 canvas.style.removeProperty('transform')
 canvas.style.removeProperty('transition')
 if(settling===d)settling=null
}
function positionSlide(d){
 if(!d.incoming)return
 const x=clamp(d.dx,-d.width,d.width)
 canvas.style.transition='none'
 canvas.style.transform='translate3d('+x+'px,0,0)'
 d.incoming.style.transform='translate3d('+(x+d.step*d.width)+'px,0,0)'
}
function moveSlide(d,dx){
 d.dx=dx
 const step=dx<0?1:-1
 if(d.step===step){positionSlide(d);return}
 d.incoming?.remove();d.incoming=null
 canvas.style.transform='none'
 d.step=step;d.width=canvas.clientWidth
 d.target=photos[slideIndex(step)]
 const entry=d.entry=neighbor(d.target)
 function mount(prepared){
  if(!prepared||d.step!==step||d.entry!==entry||(photoDrag!==d&&settling!==d))return
  d.incoming=prepared.view
  viewport.append(d.incoming)
  positionSlide(d)
 }
 if(entry.ready)mount(entry.ready)
 else entry.promise.then(mount)
}
async function settleSlide(d,commit){
 settling=d
 if(!d.incoming)d.dx=0
 const ready=d.entry.ready||await d.entry.promise
 if(settling!==d)return
 if(!ready||!d.incoming){clearSlide(d);if(commit)notify('Não foi possível carregar a foto.');return}
 const x=commit?-d.step*d.width:0
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(230,105+125*Math.abs(x-d.dx)/d.width)
 d.motion=[canvas,d.incoming].map((el,i)=>el.animate([
  {transform:el.style.transform},{transform:'translate3d('+(x+i*d.step*d.width)+'px,0,0)'}
 ],{duration,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'}))
 d.finish=()=>{
  if(settling!==d)return
  const n=slideIndex(d.step)
  clearSlide(d)
  if(commit&&d.photo===current&&photos[n]===d.target&&snap(d.target)===d.entry.key)openPhoto(n,ready)
 }
 d.motion[0].onfinish=d.finish
}
function cancelPhotoDrag(){
 clearSlide(photoDrag)
 clearSlide(settling)
 clearTimeout(photoDrag?.timer)
 photoDrag=null
 release()
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary){cancelPhotoDrag();return}
 if(settling)settling.finish?.()
 if(settling||!pic||split||e.button!==0)return
 e.preventDefault()
 canvas.setPointerCapture(e.pointerId)
 const drag=photoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,photo:current,
  swipe:expandedView()&&photos.length>1&&!stage.matches('.zoomed,.drawing'),initial:before}
 drag.timer=setTimeout(()=>{
  if(photoDrag!==drag||current!==drag.photo)return
  held=drag.id;before=true;syncComparison()
 },280)
}
canvas.onpointermove=e=>{
 const d=photoDrag
 if(d?.id!==e.pointerId)return
 const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(Math.hypot(dx,dy)>7){d.moved=true;clearTimeout(d.timer)}
 if(d.swipe&&held===null&&(d.step||Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.3))moveSlide(d,dx)
}
function finishPhotoDrag(e){
 const d=photoDrag
 if(!d){release(e);return}
 if(d.id!==e.pointerId)return
 const dx=e.clientX-d.x,dy=e.clientY-d.y
 const navigate=d.swipe&&e.type==='pointerup'&&held===null&&d.photo===current&&expandedView()
  &&!split&&!stage.matches('.zoomed,.drawing')&&Math.abs(dx)>Math.min(72,canvas.clientWidth*.18)
  &&Math.abs(dx)>Math.abs(dy)*1.6
 clearTimeout(d.timer)
 if(navigate)moveSlide(d,dx)
 const tap=e.type==='pointerup'&&!d.moved&&!d.step&&held===null&&Math.hypot(dx,dy)<=7
 photoDrag=null;release(e)
 if(!split&&d.photo===current&&!d.step){before=tap?!d.initial:d.initial;syncComparison()}
 if(d.step){
  if(!navigate&&!d.incoming)clearSlide(d)
  else settleSlide(d,navigate)
 }
}
for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finishPhotoDrag)
window.addEventListener('blur',cancelPhotoDrag)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPhotoDrag()})
async function openPhoto(n,prepared=null){
 if($('rt')?.open&&$('rt').classList.contains('sideRetouch'))$('rt').finishEditing()
 if(modal.open&&modal.classList.contains('sideLab'))modal.close()
 cancelPhotoDrag()
 toggleSplit(false);edited=null;gesture=guideLine=null
 index=n;current=photos[n];scheduleSave();let p=current,id=++seq;pic=null;before=false
 stage.classList.remove('zoomed');stage.classList.toggle('demo',typeof p.file==='string')
 $('filename').textContent=p.name;$('pos').textContent=(n+1)+' / '+photos.length;$('count').textContent=photos.length.toLocaleString('pt-BR');$('format').textContent='…';if(!prepared)ctx.clearRect(0,0,canvas.width,canvas.height);controls();gallery();syncFilm();refreshFocus();drawGuides()
 warmSlides()
 if(prepared){
  $('format').textContent=prepared.format
  canvas.width=prepared.base.width;canvas.height=prepared.base.height
  setBase(prepared.base);edited=prepared.result
  ctx.drawImage(prepared.view,0,0)
  fitFrame();paint();refreshFocus();return
 }
 try{let img=await decode(p.file);if(seq!==id){img.close?.();return}
 $('format').textContent=(p.rot%2?img.height+' × '+img.width:img.width+' × '+img.height)
 let c=cropped(surface(img,p.rot,1440),p.s.crop);canvas.width=c.width;canvas.height=c.height;fitFrame();setBase(c);paint();refreshFocus()
 }catch{$('format').textContent='Formato incompatível';notify('Tente uma foto JPEG, PNG ou WebP.')}
}
function clipStats({data}){
 const meter=$('clipStats')
 if(!meter)return
 let dark=0,bright=0,total=0
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue
  const v=data[i]+data[i+1]+data[i+2]
  if(v===0)dark++
  if(v===765)bright++
  total++
 }
 const pct=n=>(100*n/Math.max(1,total)).toFixed(1).replace('.',',')+'%'
 meter.innerHTML='<span style="color:'+(dark?'#98bbff':'inherit')+'">Preto puro '+pct(dark)+'</span><span style="color:'+(bright?'#ffad9c':'inherit')+'">Branco puro '+pct(bright)+'</span>'
}
function paint(){
 syncComparison()
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
 if(!pic)return
 let s=current.s
 if(!edited)edited=grade(new ImageData(pic.data.slice(),pic.width,pic.height),s,styles[s.preset],ev)
 const scale=s.upscale?Math.min(2,2880/Math.max(pic.width,pic.height)):1
 if(canvas.width!==Math.round(pic.width*scale)||canvas.height!==Math.round(pic.height*scale)){
 canvas.width=Math.round(pic.width*scale);canvas.height=Math.round(pic.height*scale);fitFrame()}
 if(s.upscale)drawEnhanced(canvas,edited);else ctx.putImageData(edited,0,0);drawHistogram(edited);clipStats(edited);film.live(current,canvas);liveTile();drawGuides()
 })}
function change(){if(resetHistory.delete(current.s))updateReset();scheduleSave();edited=null;before=held!==null;paint()}
function setStyle(n){current.s={...settingsFor(n,current.s),crop:current.s.crop,upscale:current.s.upscale};if(pic)reframe();controls();change();refreshFocus()}
function skinControls(s){
 const box=document.createElement('div'),title=document.createElement('strong'),row=document.createElement('div')
 box.id='skinPanel';title.textContent='Tratamento de pele';row.className='row'
 const control=document.createElement('label')
 control.innerHTML='<span class="row">Intensidade <output></output></span><input type="range" aria-label="Intensidade da pele" min="0" max="100">'
 const input=control.lastChild
 function sync(){
  const level=s.skin?.level||'off'
  for(const b of row.children)b.setAttribute('aria-pressed',b.dataset.level===level)
  control.hidden=level==='off'
  input.value=s.skin?.[level]??0
  input.style.setProperty('--p',input.value+'%')
  control.querySelector('output').value=input.value+'%'
 }
 for(const [level,name,value] of [['off','Off',0],['easy','Easy',28],['medium','Médio',55],['hard','Hard',82]]){
  const b=button(row,name,()=>{
   s.skin??={}
   s.skin.level=level
   s.skin[level]??=value
   sync();change()
  })
  b.dataset.level=level
 }
 input.oninput=()=>{s.skin[s.skin.level]=Number(input.value);sync();change()}
 box.append(title,row,control)
 const actions=document.createElement('div')
 actions.className='row'
 button(actions,'Remover manchas',()=>focusMode(true,'heal'))
 button(actions,'Concluir',()=>focusMode(false),true).id='finishSkin'
 box.append(actions)
 $('options').append(box);sync()
}
function controls(){
 if(!$('selectSky'))button($('lightTools'),'Selecionar céu',openSky).id='selectSky'
 $('selectSky').textContent=current.s.skyMask?(current.s.skyMask.geometry===skyGeometry(current.s)?'Editar céu':'Selecionar céu novamente'):'Selecionar céu'
 $('lightTools').hidden=tab!=='Luz'
 updateReset();renderPresets()
 $('glare').setAttribute('aria-checked',!!current.s.glare)
 $('auto').setAttribute('role','switch');$('auto').setAttribute('aria-checked',current.s.auto)
 $('tabs').replaceChildren();Object.keys(groups).forEach(n=>button($('tabs'),n,()=>{tab=n;controls()},tab===n))
 $('sliders').replaceChildren()
 for(let [k,title] of Object.entries(groups[tab])){
 let l=document.createElement('label');l.innerHTML='<span class="row">'+title+'<output></output></span><input type="range" aria-label="'+title+'">'
 let input=l.lastChild;input.min=['mix','sharp','vignette','neutralWhite'].includes(k)?0:-100;input.max=100;input.value=current.s[k]??0
 function update(){let v=+input.value;l.querySelector('output').value=k==='exposure'?(v/50).toFixed(2)+' EV':v+(k==='mix'?'%':'');input.style.setProperty('--p',(v-input.min)/(100-input.min)*100+'%')}
 input.oninput=()=>{current.s[k]=+input.value;update();change()};input.ondblclick=()=>{input.value=clean()[k];input.oninput()};update();$('sliders').append(l)
 }
 if(tab==='Luz'){
  const meter=document.createElement('div')
  meter.id='clipStats';meter.setAttribute('aria-label','Recorte de tons na prévia')
  meter.style.cssText='display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#b6b6bc;font-variant-numeric:tabular-nums;padding:6px 0'
  meter.title='Porcentagem de pixels em preto puro e branco puro na prévia'
  $('sliders').append(meter)
  if(edited)clipStats(edited)
 }
 if(tab==='Detalhe'){
  const actions=document.createElement('div')
  actions.id='detailRetouch'
  button(actions,'Retouch Pro',openRetouch)
  button(actions,'Remover manchas',()=>focusMode(true,'heal')).id='healTool'
  $('sliders').append(actions)
 }
 if(tab==='Cor'||tab==='Luz')advancedColor()
}
let cache=new Map(),queue=[],active=0
async function run(){
 if(active>=3||!queue.length)return
 let [p,img]=queue.shift();active++
 try{if(!img.isConnected)return
 if(!cache.has(p)){
 let c=surface(await decode(p.file),0,320)
 cache.set(p,c.toDataURL('image/jpeg',.83))
 if(cache.size>60)cache.delete(cache.keys().next().value)}
 img.src=cache.get(p)
 }catch{img.alt='Indisponível'}finally{active--;queueMicrotask(run)}
}
function thumb(p,img){img.alt=p.name;if(typeof p.file==='string')img.src=p.file;else{queue.push([p,img]);queueMicrotask(run)}}
function tile(parent,n){let p=photos[n],b=button(parent,'',()=>{modal.close();openPhoto(n)});b.className='tile'+(n===index?' on':'');b.title=p.name;let img=new Image();b.append(img);thumb(p,img)}
const sideList=$('tiles'),nearby=new Set()
let sidePhotos,sideSelected,dragTiles,skipTileClick=false
sideList.setAttribute('role','group')
sideList.setAttribute('aria-label','Fotos da coleção')
function slideToTile(){
 if(!sideSelected||!sideList.clientWidth)return
 const b=sideSelected
 if(desktop.matches){
  const delta=b.offsetTop+b.offsetHeight-sideList.clientHeight-sideList.scrollTop
  if(b.offsetTop<sideList.scrollTop)sideList.scrollTop=b.offsetTop
  else if(delta>0)sideList.scrollTop+=delta
 }else{
  const delta=b.offsetLeft+b.offsetWidth-sideList.clientWidth-sideList.scrollLeft
  if(b.offsetLeft<sideList.scrollLeft)sideList.scrollLeft=b.offsetLeft
  else if(delta>0)sideList.scrollLeft+=delta
 }
}
new ResizeObserver(slideToTile).observe(sideList)
function tileLimit(b){
 return Math.ceil(Math.max(b.clientWidth,b.clientHeight)*Math.max(3,devicePixelRatio))
}
function liveTile(){
 const b=sideSelected
 if(!b||!nearby.has(b)||!edited||!b.clientWidth)return
 const c=b.querySelector('canvas')||document.createElement('canvas')
 const scale=Math.min(1,tileLimit(b)/Math.max(canvas.width,canvas.height))
 c.width=Math.max(1,Math.round(canvas.width*scale));c.height=Math.max(1,Math.round(canvas.height*scale))
 const g=c.getContext('2d');g.imageSmoothingQuality='high'
 g.drawImage(canvas,0,0,c.width,c.height)
 if(!c.parentNode)b.replaceChildren(c)
}
const tileJobs=new Set()
let tileBusy=false
function loadTile(b){
 if(b===sideSelected){liveTile();return}
 tileJobs.add(b);runTile()
}
async function runTile(){
 if(tileBusy)return
 tileBusy=true
 try{
  for(const b of tileJobs){
   tileJobs.delete(b)
   if(!nearby.has(b)||b===sideSelected||!b.clientWidth)continue
   const p=b.photo
   try{
    const img=await decode(p.file)
    if(!nearby.has(b)||b===sideSelected){img.close?.();continue}
    const [,,w,h]=bounds(p.rot%2?img.height:img.width,p.rot%2?img.width:img.height,p.s.crop)
    const factor=Math.max(img.width,img.height)/Math.max(w,h)
    const c=framed(img,p,Math.min(1440,Math.ceil(tileLimit(b)*factor)))
    const data=pixels(c)
    c.getContext('2d').putImageData(grade(data,p.s,styles[p.s.preset],meter(data.data)),0,0)
    b.replaceChildren(c)
   }catch{b.textContent='Indisponível'}
   await new Promise(requestAnimationFrame)
  }
 }finally{tileBusy=false}
}
const tileResize=new ResizeObserver(entries=>{
 for(const {target} of entries)if(nearby.has(target))loadTile(target)
})
const visibleTiles=new IntersectionObserver(items=>{
 for(const item of items){
  const b=item.target
  if(!b.isConnected)continue
  if(item.isIntersecting){nearby.add(b);tileResize.observe(b)}
  else{nearby.delete(b);tileResize.unobserve(b);tileJobs.delete(b);b.replaceChildren()}
 }
},{root:sideList,rootMargin:'180px'})
sideList.onpointerdown=e=>{
 skipTileClick=false
 if(e.pointerType==='mouse'&&e.button===0&&e.target.closest('button')){
  dragTiles={id:e.pointerId,start:desktop.matches?e.clientY:e.clientX,scroll:desktop.matches?sideList.scrollTop:sideList.scrollLeft}
 }
}
sideList.onpointermove=e=>{
 if(dragTiles?.id!==e.pointerId||!(e.buttons&1))return
 const delta=dragTiles.start-(desktop.matches?e.clientY:e.clientX)
 if(!skipTileClick&&Math.abs(delta)<5)return
 skipTileClick=true
 sideList.setPointerCapture(e.pointerId)
 sideList[desktop.matches?'scrollTop':'scrollLeft']=dragTiles.scroll+delta
}
sideList.onpointerup=sideList.onpointercancel=sideList.onlostpointercapture=()=>{dragTiles=null}
sideList.addEventListener('click',e=>{if(skipTileClick&&e.detail){e.stopPropagation();skipTileClick=false}},true)
function gallery(){
 if(sidePhotos!==photos||sideList.childElementCount!==photos.length+1){
  sidePhotos=photos;visibleTiles.disconnect();tileResize.disconnect();tileJobs.clear();nearby.clear();queue=[]
  sideList.replaceChildren()
  const frag=document.createDocumentFragment()
  photos.forEach((p,n)=>{
   const b=button(frag,'',()=>{if(n!==index)openPhoto(n)})
   b.photo=p;b.className='tile';b.title=p.name
   b.setAttribute('aria-label',(n+1)+' · '+p.name)
   visibleTiles.observe(b)
  })
  sideList.append(frag)
  const more=button(sideList,'',importFiles)
  more.dataset.i='plus';more.title='Importar foto';more.setAttribute('aria-label',more.title)
  icons()
 }
 sideSelected?.removeAttribute('aria-current')
 filterCollection()
 sideSelected=sideList.children[index]
 sideSelected.setAttribute('aria-current','true')
 slideToTile()
 document.querySelectorAll('#stack img').forEach((im,j)=>thumb(photos[(j+[3,1,4][j])%photos.length],im))
}
// Search the existing photo strip so selection, live edits and order stay in sync.
function filterCollection(){
 const field=$('collectionSearch')
 if(!field)return
 const query=field.value.trim().toLocaleLowerCase('pt-BR')
 let count=0
 for(const tile of sideList.children){
  if(!tile.photo)continue
  tile.hidden=!tile.photo.name.toLocaleLowerCase('pt-BR').includes(query)
  if(!tile.hidden)count++
 }
 $('collectionTotal').textContent=query?count+' de '+photos.length:photos.length+' fotos'
}
function closeCollection(){
 const tools=$('collectionTools')
 if(!tools)return
 tools.controller.abort();tools.remove();rightPane.classList.remove('browsing')
 $('collection').setAttribute('aria-expanded','false')
 for(const tile of sideList.children)tile.hidden=false
 requestAnimationFrame(slideToTile)
}
function collection(){
 if($('collectionTools'))return closeCollection()
 main.classList.remove('rightOff');togglePanels();switchPane(false)
 const tools=document.createElement('div')
 tools.id='collectionTools'
 tools.innerHTML='<div class="row"><strong>Coleção</strong><button aria-label="Fechar coleção">×</button></div><input type="search" id="collectionSearch" aria-label="Buscar por nome" placeholder="Buscar por nome"><div class="row"><span id="collectionTotal" role="status"></span><button id="collectionImport">＋ Importar</button></div>'
 rightPane.insertBefore(tools,sideList)
 rightPane.classList.add('browsing')
 $('collection').setAttribute('aria-expanded','true')
 tools.querySelector('button').onclick=closeCollection
 $('collectionImport').onclick=importFiles
 $('collectionSearch').oninput=()=>{filterCollection();sideList.scrollTo(0,0)}
 tools.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeCollection()}}
 tools.controller=new AbortController()
 showPhotos.addEventListener('click',closeCollection,{once:true,signal:tools.controller.signal})
 showLooks.addEventListener('click',closeCollection,{once:true,signal:tools.controller.signal})
 filterCollection()
 if(desktop.matches)$('collectionSearch').focus({preventScroll:true})
 else tools.scrollIntoView({block:'nearest'})
}
function customNames(){return Object.keys(styles).filter(n=>!recipes.has(n)&&!cinemaInfo.has(n)&&!['1B','1C'].includes(n))}
function chooseReference(){
 if(modal.open)modal.append($('ref'))
 else document.body.append($('ref'))
 $('ref').click()
}
$('sendRef').onclick=chooseReference
const presetBox=$('choose').parentElement
$('choose').setAttribute('aria-controls','quick')
$('choose').setAttribute('aria-expanded','false')
let catalog={folders:[],entries:[]}
try{catalog=JSON.parse(localStorage.getItem('okka.recipes.v1'))||catalog}catch{}
const recipes=new Map()
function registerRecipe(entry){
 recipes.set(entry.id,entry)
 names[entry.id]=entry.name
 styles[entry.id]=styles[entry.settings.basePreset]||null
}
function commitCatalog(next){
 try{localStorage.setItem('okka.recipes.v1',JSON.stringify(next))}
 catch{$('saveError').textContent='Sem espaço disponível para salvar neste navegador.';return false}
 catalog=next
 return true
}
function settingsFor(n,previous){
 const recipe=recipes.get(n)
 if(recipe)return {...structuredClone(recipe.settings),crop:previous.crop,angle:previous.angle,spots:previous.spots,retouch:previous.retouch,skyMask:previous.skyMask}
 const next={...previous,preset:n,mix:100}
 delete next.basePreset
 return next
}
let activeFolder='*'
const folderStrip=$('folderStrip')
function folderPages(){
 const max=folderStrip.scrollWidth-folderStrip.clientWidth
 $('prevFolder').disabled=folderStrip.scrollLeft<=1
 $('nextFolder').disabled=folderStrip.scrollLeft>=max-1
}
function highlightFolder(){
 for(const b of folderStrip.children)b.setAttribute('aria-pressed',b.dataset.folder===activeFolder)
 const selected=folderStrip.querySelector('[aria-pressed=true]')
 if(selected&&folderStrip.clientWidth){
  const left=selected.offsetLeft,right=left+selected.offsetWidth
  if(left<folderStrip.scrollLeft)folderStrip.scrollLeft=left
  else if(right>folderStrip.scrollLeft+folderStrip.clientWidth)folderStrip.scrollLeft=right-folderStrip.clientWidth
 }
 folderPages()
}
function openCollection(key){
 activeFolder=key
 presets()
 $('quick').scrollTop=0
}
function buildFolderStrip(){
 folderStrip.replaceChildren()
 for(const {name,id} of [{name:'Todos',id:'*'},{name:'CAM',id:'cam'},{name:'PRO ONE',id:'proOne'},{name:'Neo',id:'neo'},{name:'Black Piano',id:'blackPiano'},{name:'Lifestyle',id:'lifestyle'},{name:'Cinema 08',id:'neo08'},{name:'Cinema F',id:'filmF'},{name:'Cinema 2026',id:'season'},{name:'Meus presets',id:''},...catalog.folders]){
  const b=button(folderStrip,name,()=>openCollection(id))
  b.dataset.folder=id
  b.title=id==='*'?'Todos os presets':name
  if(id==='season')b.id='season'
 }
 highlightFolder()
}
folderStrip.onscroll=folderPages
new ResizeObserver(highlightFolder).observe(folderStrip)
for(const [id,direction] of [['prevFolder',-1],['nextFolder',1]]){
 $(id).onclick=()=>folderStrip.scrollBy({left:direction*folderStrip.clientWidth*.8,behavior:'smooth'})
}
folderStrip.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.stopPropagation();e.preventDefault()
 const next=e.key==='ArrowLeft'?e.target.previousElementSibling:e.target.nextElementSibling
 if(next){next.focus({preventScroll:true});next.click()}
}
function presetFolder(key){
 const recipe=recipes.get(key)
 if(recipe)return recipe.folder
 if(catalog.moves && Object.hasOwn(catalog.moves,key))return catalog.moves[key]
 if(seasonKeys.includes(key))return lookCollection(key)
 if(filmFKeys.includes(key))return 'filmF'
 if(cinema08.some(row=>row[0]===key))return 'neo08'
 return cinemaInfo.has(key)||['1B','1C'].includes(key)?'*':''
}
function presetKeys(folder){
 const keys=new Set(['Original','1B','1C',...lrKeys.slice().reverse(),...seasonKeys,...cinemaInfo.keys(),...customNames().reverse(),...catalog.entries.map(e=>e.id).reverse()])
 return [...keys].filter(k=>folder==='*'?!['cam','proOne','neo','blackPiano','lifestyle'].includes(presetFolder(k)):k!=='Original'&&presetFolder(k)===folder)
}
function folderForm(only=false,moving=null){
 let target
 if(moving){
  show('Mover para','<div id="moveName"></div><div id="moveList"></div><div id="moveNew"><input hidden aria-label="Nome da pasta" placeholder="Nome da pasta" id="presetFolderName" maxlength="60" autocomplete="off"></div><p id="saveError" role="alert"></p>')
  $('moveName').textContent=labelFor(moving)
 }else{
  show(only?'Nova pasta':'Salvar novo preset',
   (only?'':'<label for="recipeName">Nome do preset</label><input id="recipeName" maxlength="60" autocomplete="off"><label for="destination">Pasta</label><select id="destination"></select>')+
   '<div id="folderField"><label for="presetFolderName">Nome da pasta</label><input id="presetFolderName" maxlength="60" autocomplete="off"></div><p id="saveError" role="alert"></p><small>Salvo neste navegador.</small>')
 }
 const dest=$('destination'),field=$('presetFolderName')
 if(dest){
  dest.add(new Option('Meus presets',''))
  for(const f of catalog.folders)dest.add(new Option(f.name,f.id))
  dest.value=catalog.folders.some(f=>f.id===activeFolder)?activeFolder:''
  dest.add(new Option('＋ Nova pasta','+'))
  dest.onchange=()=>{$('folderField').hidden=dest.value!=='+';if(dest.value==='+')field.focus()}
  dest.onchange()
 }
 const submit=button(moving?$('moveNew'):article,moving?'Mover':only?'Criar pasta':'Salvar preset',()=>{
  const next=structuredClone(catalog)
  let folder=moving?target.dataset.folder:dest?.value
  const fail=t=>$('saveError').textContent=t
  if(only||folder==='+'){
   const name=field.value.trim().normalize('NFC')
   if(!name)return fail('Digite o nome da pasta.')
   if(next.folders.some(f=>f.name.toLowerCase()===name.toLowerCase())||['todos','todos os presets','meus presets','cam','pro one','neo','black piano','lifestyle','cinema 08','cinema f','cinema 2026'].includes(name.toLowerCase()))return fail('Já existe uma pasta com esse nome.')
   folder=crypto.randomUUID();next.folders.push({id:folder,name})
  }
  let entry
  if(moving){
   const saved=next.entries.find(e=>e.id===moving)
   if(saved)saved.folder=folder
   else next.moves={...next.moves,[moving]:folder}
  }else if(!only){
   const name=$('recipeName').value.trim().normalize('NFC')
   if(!name)return fail('Digite o nome do preset.')
   if(['Original','Off',...Object.values(names),...customNames()].some(k=>k.toLowerCase()===name.toLowerCase()))return fail('Esse nome já está em uso.')
   const id='recipe-'+crypto.randomUUID()
   const settings=structuredClone(current.s)
   delete settings.crop;delete settings.angle
   delete settings.spots
   delete settings.skyMask;delete settings.retouch;delete settings.upscale
   settings.basePreset=settings.basePreset||settings.preset
   settings.preset=id
   entry={name,id,settings,folder}
   next.entries.push(entry)
  }
  if(!commitCatalog(next))return
  if(moving){
   const saved=catalog.entries.find(e=>e.id===moving)
   if(saved)registerRecipe(saved)
   const targetName=catalog.folders.find(f=>f.id===folder)?.name||target.textContent
   modal.close()
   buildFolderStrip()
   renderPresets()
   notify(labelFor(moving)+' movido para '+targetName+'.')
   return
  }
  if(entry)registerRecipe(entry)
  activeFolder=folder;buildFolderStrip()
  modal.close()
  if(entry)setStyle(entry.id)
  if(!focusing())presets()
  notify(only?'Pasta criada.':'Preset salvo.')
 },true)
 article.onkeydown=null
 for(const input of article.querySelectorAll('input'))input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit.click()}
 if(!moving){
  ;(only?field:$('recipeName')).focus()
  return
 }
 submit.hidden=true
 const list=$('moveList')
 const folders=[...folderStrip.children].slice(1)
 const split=folders.length-catalog.folders.length
 for(const item of [...folders.slice(split),...folders.slice(0,split)]){
  if(item.dataset.folder===presetFolder(moving))continue
  const row=button(list,item.textContent,()=>{target=item;submit.click()})
  row.title=item.textContent
  row.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>')
 }
 const add=button($('moveNew'),'Nova pasta',()=>{
  target=add
  add.hidden=true
  field.hidden=submit.hidden=false
  field.focus()
 })
 add.dataset.folder='+'
 add.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>')
}
$('saveRecipe').onclick=()=>folderForm()
$('addFolder').onclick=()=>folderForm(true)
function initRecipes(){
 installLooks()
 for(const entry of catalog.entries)registerRecipe(entry)
 buildFolderStrip()
}
function renderPresets(){
 const host=$('quick'),expanded=presetBox.classList.contains('expanded')
 const folder=activeFolder
 const keys=expanded?presetKeys(folder):['Original','1B','1C']
 const signature=JSON.stringify([expanded,folder,keys])
 if(host.dataset.items!==signature){
  host.dataset.items=signature
  host.replaceChildren()
  if(!keys.length)host.textContent='Pasta vazia. Use ⋯ em um preset para movê-lo para cá.'
  for(const n of keys){
   const row=document.createElement('div')
   row.className='presetRow'
   if(expanded)host.append(row)
   const b=button(expanded?row:host,n==='Original'?(expanded?'Original':'Off'):labelFor(n),()=>{setStyle(n);if(expanded&&matchMedia('(max-width:820px)').matches&&!expandedView())stage.scrollIntoView({block:'start'})})
   if(expanded&&n!=='Original'){
    const move=button(row,'⋯',()=>folderForm(false,n))
    move.className='movePreset'
    move.title='Mover '+labelFor(n)+' para outra pasta'
    move.setAttribute('aria-label',move.title)
    move.setAttribute('aria-haspopup','dialog')
   }
   if(cinemaInfo.has(n))b.title=cinemaInfo.get(n)
  }
 }
 keys.forEach((n,i)=>{
  const active=current.s.preset===n,b=expanded?host.children[i].firstElementChild:host.children[i]
  b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)
 })
}
function presets(e){
 const expanded=e?.currentTarget!==$('choose')||!presetBox.classList.contains('expanded')
 presetBox.classList.toggle('expanded',expanded)
 $('edit').querySelector('h1').textContent=expanded?'Presets':'Ajustes'
 for(const b of document.querySelectorAll('#tools .panelMode')){
  const active=(b.dataset.tool==='layers')===expanded
  b.classList.toggle('on',active)
  b.setAttribute('aria-pressed',active)
 }
 $('edit').scrollTop=0
 $('switchEditor').textContent=expanded?'Ajustes':'Presets'
 $('choose').setAttribute('aria-expanded',expanded)
 renderPresets()
 if(expanded){
  highlightFolder()
  $('edit').scrollTop=0
  const host=$('quick'),selected=host.querySelector('.on')
  host.scrollTop=selected?selected.offsetTop-host.clientHeight/3:0
  if(matchMedia('(max-width:820px)').matches&&!expandedView())stage.scrollIntoView({block:'start'})
 }
}
let refStrip=null
modal.addEventListener('close',()=>{refStrip?.destroy();refStrip=null})
$('ref').onchange=e=>{
 const choices=Array.from(e.target.files,f=>item(f,f.name));e.target.value=''
 if(choices.length)previewReference(choices,0)
}
async function previewReference(choices,n){
 const file=choices[n].file
 refStrip?.destroy();refStrip=null
 show('Nova referência','<p id="reading">Analisando as cores no dispositivo…</p>')
 const reading=$('reading')
 try{
  const image=surface(await decode(file),0,640)
  if(!modal.open||!reading.isConnected)return
  let bands=colorProfile(pixels(image).data)
  show('Nova referência','<div class="samples"><figure id="source"><figcaption>Referência</figcaption></figure><figure id="result"><figcaption>Prévia na foto</figcaption></figure></div><button id="replaceRef">Trocar referência</button><label for="presetName">Nome do preset</label><input id="presetName" maxlength="24" autocomplete="off" placeholder="Ex. Sunset"><p id="warning" role="alert"></p><p class="note">Apenas o nome e os ajustes de cor ficam salvos neste navegador.</p>')
  if(choices.length>1){
   const panel=document.createElement('div')
   panel.id='refFilm';panel.setAttribute('aria-label','Referências')
   article.querySelector('.samples').after(panel)
   refStrip=filmstrip(panel,i=>previewReference(choices,i))
   refStrip.select(choices,n)
  }
  $('source').prepend(image)
  if(choices.length>1)button(article,'Combinar referências ('+Math.min(choices.length,5)+')',async e=>{
   const btn=e.currentTarget;btn.disabled=true
   try{
    const list=[]
    for(const entry of choices.slice(0,5))list.push(colorProfile(pixels(surface(await decode(entry.file),0,480)).data).curves)
    if(!btn.isConnected)return
    bands.curves=list[0].map((row,i)=>row.map((_,j)=>list.reduce((a,x)=>a+x[i][j],0)/list.length))
    const out=$('result').querySelector('canvas')
    if(out&&pic)out.getContext('2d').putImageData(grade(new ImageData(pic.data.slice(),pic.width,pic.height),{...current.s,mix:100},bands,ev),0,0)
    btn.textContent='Referências combinadas em partes iguais'
   }catch{btn.disabled=false;btn.textContent='Falha na leitura. Tentar novamente'}
  })
  if(pic){
   const preview=document.createElement('canvas')
   preview.width=pic.width;preview.height=pic.height
   const snapshot=new ImageData(pic.data.slice(),pic.width,pic.height)
   preview.getContext('2d').putImageData(grade(snapshot,{...current.s,preset:'',mix:100},bands,ev),0,0)
   $('result').prepend(preview)
  }else $('result').textContent='Importe uma foto para testar o preset depois.'
  $('replaceRef').onclick=chooseReference
  const field=$('presetName');field.value=choices[n].draft||'';field.oninput=()=>choices[n].draft=field.value
  function save(){
   const n=field.value.trim().normalize('NFC')
   if(!n||Object.values(names).includes(n)||n in styles||['Original','Ember','Slate','Off',...Object.keys(styles)].some(key=>key.toLowerCase()===n.toLowerCase())){
    $('warning').textContent=n?'Esse nome já está em uso. Escolha outro.':'Dê um nome ao preset.'
    field.focus();return
   }
   styles[n]=bands;activeFolder='*';highlightFolder()
   let message='Preset salvo e aplicado. Acesse no fim da lista de Presets.'
   try{localStorage.setItem('okka',JSON.stringify(Object.fromEntries(customNames().map(k=>[k,styles[k]]))))}
   catch{message='Preset aplicado. O navegador só permitiu salvar nesta sessão.'}
   setStyle(n);modal.close();notify(message)
  }
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()}
  button(article,'Adicionar como preset',save,true)
  modal.scrollTop=0
 }catch{show('Referência inválida','<p>Escolha uma fotografia JPEG, PNG ou WebP.</p>');button(article,'Escolher outra foto',chooseReference)}
}
function importFiles(){$('files').click()}
function loadFiles(files){
 let a=Array.from(files).filter(f=>/^image\//.test(f.type)||/\.(jpg|jpeg|png|webp|avif|heic)$/i.test(f.name)).map(f=>item(f,f.name))
 if(!a.length)return notify('Selecione fotos compatíveis.')
 projectImport(a)
}
$('files').onchange=e=>{loadFiles(e.target.files);e.target.value=''}
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();if(!modal.open)loadFiles(e.dataTransfer.files)}
function help(){show('NIVES','<p>Importe fotos ou arraste um lote para a tela. Os originais ficam no dispositivo. Projetos e ajustes ficam neste navegador. Limpar os dados do site pode apagá-los. Guarde os originais e exporte suas edições.</p><p>Use as setas para navegar e mantenha a foto pressionada para comparar com o original. Toque no botão ao lado de Antes e arraste a linha para a direita para revelar a original, ou para a esquerda para ver a edição. Toque novamente para fechar. Em Foco, escolha presets na lista vertical. Use Máscaras para aplicar desfoque, luz e cor com degradê, elipse ou pincel ou Ângulo para nivelar o horizonte. Volte a Presets para esconder as guias. Remover reflexos atenua brilhos localizados automaticamente. Áreas totalmente brancas não contêm detalhes recuperáveis. A exposição automática é calculada por foto. Aplicar em todas as fotografias adapta a luz e a cor à foto atual. Use a seta de desfazer para reverter o lote.</p><p>JPEG, PNG e WebP. Outros formatos dependem do navegador. Para salvar milhares de fotos, prefira Chrome no computador e escolha uma pasta vazia.</p>')}
function rotate(turns=1){
 if(typeof turns!=='number')turns=1
 resetHistory.delete(current.s)
 for(let i=0;i<turns;i++)for(const layer of Object.values(current.s.retouch||{}))for(const stroke of layer.strokes)for(const pt of stroke.points)[pt[0],pt[1]]=[1-pt[1],pt[0]]
 for(let i=0;i<turns;i++)for(const pt of current.s.spots||[])[pt.x,pt.y]=[1-pt.y,pt.x]
 for(let i=0;i<turns;i++){
 const c=current.s.crop
 const finish=current.s.retouch?.finish
 const rotateFace=finish?.geometry&&finish.geometry===skyGeometry(current.s)
 const m=current.s.skyMask
 const turnMask=m&&m.geometry===skyGeometry(current.s)
 if(c){[c.x,c.y]=[1-c.y,c.x];if(c.r)c.r=1/c.r;[c.flip,c.vertical]=[c.vertical,c.flip];[c.pitch,c.yaw]=[c.yaw,-c.pitch]}
 if(rotateFace){
  for(const f of finish.faces)for(const poly of [f.oval,...f.protect,...f.eyes])for(const pt of poly)[pt[0],pt[1]]=[1-pt[1],pt[0]]
  for(const p of finish.patches){[p.x,p.y]=[1-p.y,p.x];[p.dx,p.dy]=[-p.dy,p.dx]}
  finish.geometry=skyGeometry(current.s)
 }
 if(turnMask){
  const src=readSky(m),dest=new Uint8Array(src.length)
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)dest[x*m.h+m.h-y-1]=src[y*m.w+x]
  m.runs=skyRuns(dest);[m.w,m.h]=[m.h,m.w];m.geometry=skyGeometry(current.s)
 }
 for(const z of current.s.zones||[])[z.x,z.y,z.rx,z.ry]=[1-z.y,z.x,z.ry,z.rx]
 }
 current.rot=(current.rot+turns)%4
 openPhoto(index)
}
function openAdjustments(section='Luz'){
 if(presetBox.classList.contains('expanded'))$('choose').click()
 tab=section
 controls()
 $('edit').scrollTop=0
 if(section==='Detalhe')$('sliders').scrollIntoView({block:'nearest'})
}
const switchEditor=button($('edit').firstElementChild,'Presets',()=>presetBox.classList.contains('expanded')?openAdjustments():presets())
switchEditor.id='switchEditor'

for(let [i,t,fn] of [['layers','Presets',presets],['adjust','Ajustes',()=>openAdjustments()],['grid','Coleção',collection],['mask','Máscaras',()=>{maskKey='radial';effect='blur';focusMode(true,'grad')}],['skin','Retouch Pro · Tratamento de pele',()=>openRetouch()],['star','Detalhes',()=>openAdjustments('Detalhe')]]){
 let b=button($('tools'),'',fn,i==='adjust');b.dataset.i=i;b.dataset.tool=i;b.title=t;b.setAttribute('aria-label',t)
 if(i==='adjust'||i==='layers'){
  b.classList.add('panelMode')
  b.setAttribute('aria-controls','edit')
  b.setAttribute('aria-pressed',i==='adjust')
  b.innerHTML='<span>'+t+'</span>'
  b.addEventListener('click',()=>{
   if(matchMedia('(max-width:820px)').matches&&!expandedView()){
    const target=i==='adjust'?$('tabs'):$('folders')
    target.scrollIntoView({block:'center'})
   }
  })
 }
}
$('glare').onclick=()=>{
 if(current.s.glare)delete current.s.glare
 else current.s.glare=true
 $('glare').setAttribute('aria-checked',!!current.s.glare)
 change()
}
$('auto').onclick=()=>{current.s.auto=!current.s.auto;controls();change()}
// Only pristine settings created by a reset can undo it. Never persist history.
const resetHistory=new WeakMap()
function updateReset(){
 const undo=resetHistory.has(current.s)
 const label=undo?'Desfazer':'Redefinir foto'
 $('resetLabel').textContent=label
 $('reset').title=undo?'Recuperar a edição anterior':'Restaurar apenas a foto atual'
 const focusReset=$('focusReset')
 if(focusReset)focusReset.textContent=label
}
function withoutEdits(s){
 const next=clean()
 if(s.crop)next.crop=s.crop
 if(s.angle)next.angle=s.angle
 return next
}
function hasEdits(s){
 const initial=clean()
 return Object.keys(s).some(k=>k!=='angle'&&k!=='crop'&&s[k]!==initial[k])
}
function resetPhoto(){
 const previous=resetHistory.get(current.s)
 if(previous){
  current.s={...previous,crop:current.s.crop,angle:current.s.angle}
 }else{
  if(!hasEdits(current.s))return notify('Esta foto já está sem ajustes.')
  const original=withoutEdits(current.s)
  resetHistory.set(original,structuredClone(current.s))
  current.s=original
 }
 openPhoto(index)
 if(matchMedia('(max-width:820px)').matches&&!focusing()&&!expandedView())stage.scrollIntoView({block:'start'})
}
function confirmResetAll(){
 const list=photos
 const dialog=document.createElement('dialog')
 dialog.id='resetAllDialog'
 dialog.setAttribute('aria-labelledby','resetQuestion')
 dialog.setAttribute('aria-describedby','resetScope')
 dialog.innerHTML='<strong id="resetQuestion">Tem certeza que deseja redefinir todas?</strong><p id="resetScope"></p><div></div>'
 dialog.querySelector('p').textContent='Fotos na pasta atual: '+list.length+'. Os recortes serão mantidos.'
 const actions=dialog.querySelector('div')
 button(actions,'Não',()=>dialog.close()).autofocus=true
 button(actions,'Sim',()=>{
  dialog.close()
  if(photos!==list)return
  const changed=list.filter(p=>hasEdits(p.s))
  if(!changed.length)return notify('Todas as fotos já estão sem ajustes.')
  remember(changed.map(p=>[p,snap(p)]))
  for(const p of changed)p.s=withoutEdits(p.s)
  slideCache.clear()
  redraw()
  notify('Ajustes redefinidos. Use a seta Desfazer para recuperar o lote.')
 })
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog)
 dialog.showModal()
}
button($('reset').parentElement,'Redefinir todas',confirmResetAll).id='resetAll'
$('reset').onclick=resetPhoto
$('compare').onclick=()=>{if(split)toggleSplit(false);before=!before;syncComparison()}
$('expand').onclick=()=>stage.classList.toggle('full')
$('rotatePhoto').onclick=rotate
// Zoom da prévia. Posições em pixels CSS, relativas ao centro da foto.
;(()=>{
 const lens=$('zoom'),bar=document.createElement('div'),points=new Map()
 bar.id='photoMagnification'
 bar.setAttribute('role','group')
 bar.setAttribute('aria-label','Ampliação da foto')
 bar.innerHTML='<button aria-label="Diminuir zoom">−</button><button title="Ajustar à tela" aria-label="Ajustar à tela"></button><button aria-label="Aumentar zoom">+</button>'
 viewport.append(bar)
 const [minus,fit,plus]=bar.children
 let scale=1,x=0,y=0,moving=false,tap=null
 const title=canvas.title
 function render(){
  const on=scale>1
  if(on){
   const [w,h]=dimensions()
   const limit=(offset,size,extent)=>{
    const edge=Math.max(0,(size*scale-extent)/2)
    return Math.max(-edge,Math.min(edge,offset))
   }
   x=limit(x,w,viewport.clientWidth);y=limit(y,h,viewport.clientHeight)
   viewport.style.setProperty('--photo-transform','translate3d('+x+'px,'+y+'px,0) scale('+scale+')')
  }else{x=y=0;viewport.style.removeProperty('--photo-transform')}
  stage.classList.toggle('zoomed',on)
  lens.setAttribute('aria-pressed',on)
  lens.title=on?'Ajustar à tela':'Ampliar foto'
  canvas.title=on?'Toque para comparar. Arraste para mover. Use a roda ou dois dedos para ampliar.':title
  fit.textContent=Number(scale.toFixed(2)).toLocaleString('pt-BR')+'×'
  plus.disabled=scale>=64
 }
 function zoom(value,ax=0,ay=0,dx=0,dy=0){
  if(!pic||settling)return
  if(split)toggleSplit(false)
  const next=value<1.001?1:Math.min(64,value),ratio=next/scale
  x=ax+(x-ax)*ratio+dx;y=ay+(y-ay)*ratio+dy
  scale=next;render()
 }
 lens.onclick=()=>zoom(scale>1?1:2)
 minus.onclick=()=>zoom(scale/Math.SQRT2)
 plus.onclick=()=>zoom(scale*Math.SQRT2)
 fit.onclick=()=>zoom(1)
 function center(){
  const r=viewport.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
 }
 canvas.addEventListener('wheel',e=>{
  if(!pic||!e.deltaY||split||settling||points.size)return
  e.preventDefault()
  const [cx,cy]=center(),delta=e.deltaY*(e.deltaMode?16:1)
  zoom(scale*Math.exp(-Math.max(-.6,Math.min(.6,delta*.0025))),e.clientX-cx,e.clientY-cy)
 },{passive:false})
 function geometry(){
  const [a,b=a]=points.values()
  return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))]
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!pic||split||settling||e.button!==0)return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(scale===1&&points.size===1)return
  moving=true;cancelPhotoDrag()
  tap=points.size===1?{x:e.clientX,y:e.clientY,photo:current}:null
  e.preventDefault();e.stopImmediatePropagation()
  canvas.setPointerCapture(e.pointerId)
  canvas.classList.add('panning')
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return
  if(tap){
   if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=7)return
   tap=null
  }
  const [a,b,d]=geometry()
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(!moving)return
  e.stopImmediatePropagation()
  const [u,v,length]=geometry(),[cx,cy]=center()
  zoom(scale*length/d,a-cx,b-cy,u-a,v-b)
 },true)
 function stop(){points.clear();tap=null;moving=false;canvas.classList.remove('panning')}
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(event,e=>{
   if(!points.delete(e.pointerId)||!moving)return
   e.stopImmediatePropagation()
   if(event==='pointerup'&&tap&&tap.photo===current&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=7){
    before=!before;syncComparison()
   }
   tap=null
   if(!points.size)stop()
  },true)
 }
 window.addEventListener('blur',stop)
 new MutationObserver(()=>{
  if(scale>1&&!stage.matches('.zoomed')){stop();scale=1;render()}
 }).observe(stage,{attributes:true,attributeFilter:['class']})
 new ResizeObserver(()=>{if(scale>1)render()}).observe(viewport)
 render()
})()

$('help').onclick=help;$('add').onclick=importFiles;$('close').onclick=()=>modal.close();$('choose').onclick=presets;$('collection').onclick=collection;$('save').onclick=exportMenu
window.onkeydown=e=>{
 if(e.key==='Escape'&&modal.open&&modal.classList.contains('sideLab')){modal.close();return}
 if(modal.open||$('rt'))return
 if(e.target.matches('input,select')&&e.key!=='Escape')return
 if(e.key==='Escape'){if(split){toggleSplit(false);return}if(stage.matches('.full,.zoomed'))stage.classList.remove('full','zoomed');else if(main.classList.contains('wide'))wideEdit(false);else focusMode(false)};if(['ArrowLeft','ArrowRight'].includes(e.key))openPhoto((index+(e.key==='ArrowLeft'?-1:1)+photos.length)%photos.length)}
icons()

function setPhotoControls(visible){
 const eye=$('infoEye')
 stage.classList.toggle('cleanView',!visible)
 $('photoInfo').hidden=!visible
 eye.setAttribute('aria-expanded',String(visible))
 eye.title=visible?'Ocultar controles e informações':'Mostrar controles e informações'
 eye.setAttribute('aria-label',eye.title)
 eye.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(visible?'':'<path d="M3 3L21 21"/>')+'</svg>'
}
$('infoEye').onclick=()=>setPhotoControls(stage.classList.contains('cleanView'))
setPhotoControls(true)
function advancedColor(){
 const curves=tab==='Luz',s=current.s
 const box=document.createElement('details'),title=document.createElement('summary')
 title.textContent=curves?'Curva de tons':'Misturador HSL'
 const list=document.createElement('select'),body=document.createElement('div')
 box.className='advanced';list.setAttribute('aria-label',curves?'Canal da curva':'Faixa de cor')
 const choices=curves?['RGB','Vermelho','Verde','Azul']:['Vermelho','Laranja','Amarelo','Verde','Aqua','Azul','Roxo','Magenta']
 choices.forEach((t,i)=>list.add(new Option(t,i)))
 box.append(title,list,body);$('sliders').append(box)
 function draw(){
  body.replaceChildren()
  const key=list.value
  if(curves){
   const graph=document.createElement('canvas')
   graph.width=graph.height=300
   const values=s.curves?.[key]?.slice()||[0,64,128,191,255]
   const g=graph.getContext('2d')
   function plot(){
    g.clearRect(0,0,300,300)
    g.lineWidth=1;g.strokeStyle='#444'
    for(let i=0;i<=4;i++){g.strokeRect(10,10,i*70,280);g.strokeRect(10,10,280,i*70)}
    g.strokeStyle=g.fillStyle=['#fff','#ff886d','#7ee0a8','#83c7ff'][key];g.lineWidth=3
    g.beginPath()
    values.forEach((v,i)=>g.lineTo(10+70*i,290-v*280/255));g.stroke()
    values.forEach((v,i)=>{g.beginPath();g.arc(10+70*i,290-v*280/255,7,0,Math.PI*2);g.fill()})
   }
   let active
   graph.onpointerdown=e=>{
    graph.setPointerCapture(e.pointerId)
    active=clamp(Math.round((e.offsetX*300/graph.clientWidth-10)/70),0,4)
    graph.onpointermove(e)
   }
   graph.onpointermove=e=>{
    if(!graph.hasPointerCapture(e.pointerId))return
    values[active]=Math.round(255*clamp((290-e.offsetY*300/graph.clientHeight)/280))
    s.curves={...s.curves,[key]:values}
    plot();change()
   }
   body.append(graph);plot()
  }else{
   const values=s.mixer?.[key]?.slice()||[0,0,0]
   ;['Matiz','Saturação','Luminosidade'].forEach((t,i)=>{
    const label=document.createElement('label')
    label.innerHTML='<span class="row">'+t+'<output></output></span><input type="range" aria-label="HSL '+t+'">'
    const input=label.lastChild,max=i?100:45
    Object.assign(input,{min:-max,max,value:values[i]})
    function sync(){
     label.querySelector('output').value=input.value
     input.style.setProperty('--p',50+input.value*50/max+'%')
    }
    input.oninput=()=>{values[i]=Number(input.value);s.mixer={...s.mixer,[key]:values};sync();change()}
    body.append(label);sync()
   })
  }
  button(body,curves?'Zerar canal':'Zerar cor',()=>{
   const group=curves?s.curves:s.mixer
   if(group)delete group[key]
   draw();change()
  })
 }
 list.onchange=draw;draw()
}

const expansionObserver=new MutationObserver(warmSlides)
for(const el of [stage,document.querySelector('main')])expansionObserver.observe(el,{attributes:true,attributeFilter:['class']})

// Classify connected regions in the ungraded photo. A sky can be split
// into many regions by wires, foliage, roofs or a person in the foreground.
function detectSky({data:d,width:w,height:h}){
 const n=w*h,mask=new Uint8Array(n),kind=new Uint8Array(n)
 const labels=new Int32Array(n),queue=new Int32Array(n)
 const smooth=new Uint8Array(n),lum=new Uint8Array(n)
 for(let j=0;j<n;j++){
  const i=j*4,r=d[i],g=d[i+1],b=d[i+2],l=(r+2*g+b)/4
  lum[j]=l
  if(d[i+3]<128)continue
  const range=Math.max(r,g,b)-Math.min(r,g,b)
  if(b>r+10&&b>=g-4&&g>r-12&&b>63&&g>32&&b-g<126)kind[j]=1
  else if(range<29&&l>83&&g<=b+10&&g<=r+14)kind[j]=2
  else if(r>162&&g>116&&r>g+9&&g>b+3&&r-g<108&&b>52)kind[j]=3
  else if(b>105&&r>106&&b>=g&&r>=g&&Math.abs(b-r)<68&&g>84)kind[j]=4
 }
 // Compare both sides of each pixel to distinguish smooth sky from texture.
 for(let y=1;y<h-1;y++)for(let j=y*w+1;j<(y+1)*w-1;j++){
  const l=lum[j]
  smooth[j]=Math.abs(lum[j-1]+lum[j+1]-2*l)+Math.abs(lum[j-w]+lum[j+w]-2*l)<13
 }
 let id=0,tail=0
 const regions=[],accepted=new Uint8Array(n+1)
 function join(a,j){
  if(!kind[j]||labels[j])return
  const i=a*4,k=j*4
  const delta=Math.max(Math.abs(d[i]-d[k]),Math.abs(d[i+1]-d[k+1]),Math.abs(d[i+2]-d[k+2]))
  if(delta>39&&!(delta<100&&kind[a]+kind[j]===3&&(kind[a]===1||kind[j]===1)&&Math.max(lum[a],lum[j])>175))return
  labels[j]=id;queue[tail++]=j
 }
 for(let start=0;start<n;start++){
  if(!kind[start]||labels[start])continue
  labels[start]=++id;queue[0]=start;tail=1
  let blue=0,neutral=0,warm=0,flat=0,bright=0,top=0,side=0,bottom=0,minX=w,maxX=0,sumY=0
  for(let head=0;head<tail;head++){
   const j=queue[head],x=j%w,y=(j/w)|0
   blue+=kind[j]===1;neutral+=kind[j]===2;warm+=kind[j]===3
   flat+=smooth[j];bright+=lum[j];sumY+=y
   if(y<h*.08)top++
   if((x===0||x===w-1)&&y<h*.5)side++
   if(y>=h*.94)bottom++
   minX=Math.min(minX,x);maxX=Math.max(maxX,x)
   if(x)join(j,j-1)
   if(x+1<w)join(j,j+1)
   if(y)join(j,j-w)
   if(y+1<h)join(j,j+w)
  }
  if(tail<Math.max(3,n*.000006))continue
  const area=tail/n,width=(maxX-minX+1)/w,cy=sumY/tail/h
  const y0=Math.floor(start/w)/h,light=bright/tail,texture=flat/tail
  const edge=top>tail*.008||side>h*.015
  const cool=blue>tail*.12,cloud=neutral>tail*.68
  const plausible=cool||light>150||(cloud&&light>101&&width>.35&&texture>.7)
  // No fixed horizontal cutoff. Keep overcast and frame-filling blue skies.
  if(edge&&area>.0015&&width>.035&&cy<.58&&texture>.32&&plausible&&
    !(area>.96&&!cool)&&!(bottom>tail*.14&&width<.3)&&
    !(warm>tail*.55&&width<.13)&&!(width<.08&&cy>.32)){
   accepted[id]=1
  }
  regions.push({id,start,area,width,cy,y0,light,texture,cool,cloud})
 }
 // Learn a coarse colour palette and horizon from confident upper regions.
 const palette=new Uint8Array(4096)
 let total=0
 function bin(i){return (d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4)}
 for(let j=0;j<n;j++)if(accepted[labels[j]]){
  total++;palette[bin(4*j)]=1
 }
 if(total<n*.003){
  // A roof or tree canopy may cover the top edge entirely.
  const candidates=regions.filter(r=>r.y0<.38&&r.cy<.5&&r.width>.35&&r.area>.045&&r.texture>.6&&(r.cool||r.cloud&&r.light>166))
  candidates.sort((a,b)=>a.y0-b.y0)
  if(!candidates.length)return mask
  accepted[candidates[0].id]=1
  for(let j=0;j<n;j++)if(accepted[labels[j]]){palette[bin(4*j)]=1}
 }
 // Continue across thin obstructions, but do not jump a strip of land
 // to a similarly coloured body of water or an isolated blue object.
 const gap=Math.max(3,Math.round(Math.min(w,h)*.026))
 const local=new Int32Array(w)
 local.fill(-2*gap)
 for(let j=0;j<n;j++){
  const id=labels[j]
  if(!id)continue
  const x=j%w,y=Math.floor(j/w)
  if(!accepted[id]&&y<h*.75&&y-local[x]<=gap&&
    (kind[j]===1||kind[j]===2)&&palette[bin(4*j)])accepted[id]=1
  if(accepted[id])local[x]=y
 }
 for(let j=0;j<n;j++)mask[j]=accepted[labels[j]]
 // Include enclosed bright clouds and recover small sky gaps between leaves.
 const touches=new Uint32Array(id+1),edges=new Uint32Array(id+1)
 for(let j=w+1;j<n-w-1;j++){
  const k=labels[j]
  if(!k||mask[j]||j%w===0||j%w===w-1)continue
  if(labels[j-w]!==k){edges[k]++;touches[k]+=mask[j-w]}
  if(labels[j+w]!==k){edges[k]++;touches[k]+=mask[j+w]}
  if(labels[j-1]!==k){edges[k]++;touches[k]+=mask[j-1]}
  if(labels[j+1]!==k){edges[k]++;touches[k]+=mask[j+1]}
 }
 for(const r of regions){
  if(accepted[r.id]||r.cy>.68||!edges[r.id])continue
  const contact=touches[r.id]/edges[r.id]
  if(contact>.5&&r.cloud&&r.light>175&&r.area<.2||
     contact>.14&&r.area<.015&&palette[bin(r.start*4)]&&r.light>142)
    accepted[r.id]=1
 }
 for(let j=0;j<n;j++)mask[j]=accepted[labels[j]]
 // Close tiny gaps only in sky-coloured pixels, preserving dark branches.
 for(let y=1;y<h-1;y++)for(let j=y*w+1;j<(y+1)*w-1;j++){
  if(mask[j]||!kind[j])continue
  if(mask[j-1]+mask[j+1]+mask[j-w]+mask[j+w]>=3)mask[j]=1
 }
 return mask
}
function openSky(){
 if(!pic)return notify('Aguarde a foto carregar.')
 const photo=current,s=photo.s,geometry=skyGeometry(s)
 const old=s.skyMask?.geometry===geometry?s.skyMask:null
 const frame=surface(baseCanvas,0,old?Math.max(old.w,old.h):1000,s.angle)
 const raw=pixels(frame),w=raw.width,h=raw.height
 const m={...old,w,h,geometry}
 const base=grade(new ImageData(raw.data.slice(),w,h),{...s,skyMask:null},styles[s.preset],ev)
 const restore=old&&old.w===w&&old.h===h
 let automatic=!restore||!!old.automatic
 let mask=restore?readSky(old):detectSky(raw)
 show('Céu',`<div id="skyLab">
 <div class="skyStage"><canvas id="skyImage" aria-label="Prévia da seleção do céu"></canvas></div>
 <div class="skyControls">
 <div class="skyRow"><button id="skyView">Máscara</button><button id="skyAdd">Adicionar</button><button id="skyErase">Apagar</button></div>
 <div class="skyRow"><button id="skyAuto">Automático</button><button id="skyClear" title="Começar uma seleção manual do zero">Manual</button><button id="skyBack">Desfazer</button></div>
 <small id="skyHint" role="status"></small>
 <div id="skyRanges"></div></div>
 <div class="skyRow skyEnd"><button id="skyDelete">Remover ajuste</button><button id="skyCancel">Cancelar</button><button id="skyApply">Aplicar</button></div></div>`)
 const c=$('skyImage'),g=c.getContext('2d'),history=[]
 c.width=w;c.height=h
 let overlay=true,tool=0,radius=3,last=null,request=0
 function paintSky(){
  request=0
  if(!c.isConnected)return
  const view=new ImageData(base.data.slice(),w,h)
  applySky(view,m,mask,overlay);g.putImageData(view,0,0)
  $('skyView').setAttribute('aria-pressed',overlay)
  $('skyAdd').setAttribute('aria-pressed',tool===1)
  $('skyErase').setAttribute('aria-pressed',tool===-1)
  $('skyBack').disabled=!history.length
  const empty=!mask.includes(1)
  $('skyClear').setAttribute('aria-pressed',tool!==0)
  $('skyAuto').setAttribute('aria-pressed',automatic&&!empty&&!tool)
  $('skyApply').disabled=empty
  $('skyHint').textContent=empty?(tool?'Pinte o céu na foto para selecionar.':'Céu não identificado. Toque em Manual e pinte o céu.'):
   tool?'Pinte para ajustar a área vermelha.':overlay?(automatic?'Céu selecionado automaticamente.':'Seleção do céu em vermelho.')+' Use Adicionar ou Apagar para ajustar.':'Céu selecionado. Use Máscara para conferir a área.'
 }
 function refresh(){if(!request)request=requestAnimationFrame(paintSky)}
 function saveMask(){history.push({mask:mask.slice(),automatic});if(history.length>8)history.shift()}
 function brush(n){tool=tool===n?0:n;overlay=true;refresh()}
 $('skyView').onclick=()=>{overlay=!overlay;tool=0;refresh()}
 $('skyAdd').onclick=()=>brush(1);$('skyErase').onclick=()=>brush(-1)
 $('skyAuto').onclick=()=>{const next=detectSky(raw);if(!next.includes(1)&&mask.includes(1)){notify("Céu não identificado. Seleção anterior mantida.");return}saveMask();mask=next;automatic=true;tool=0;overlay=true;refresh()}
 $('skyClear').onclick=()=>{saveMask();automatic=false;mask.fill(0);tool=1;overlay=true;refresh()}
 $('skyBack').onclick=()=>{if(history.length)({mask,automatic}=history.pop());tool=0;overlay=true;refresh()}
 function stroke(e){
  const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height
  const r=Math.max(1,Math.min(w,h)*radius/100),[px,py]=last||[x,y]
  const steps=Math.max(1,Math.ceil(Math.hypot(x-px,y-py)/(r*.5)))
  for(let step=1;step<=steps;step++){
   const cx=px+(x-px)*step/steps,cy=py+(y-py)*step/steps
   for(let row=Math.max(0,Math.ceil(cy-r));row<=Math.min(h-1,cy+r);row++){
    const dx=Math.sqrt(Math.max(0,r*r-(row-cy)**2))
    const left=Math.max(0,Math.ceil(cx-dx)),right=Math.min(w,Math.floor(cx+dx)+1)
    if(right>left)mask.fill(tool===1?1:0,row*w+left,row*w+right)
   }
  }
  last=[x,y];refresh()
 }
 c.onpointerdown=e=>{if(!tool||!e.isPrimary)return;c.setPointerCapture(e.pointerId);saveMask();automatic=false;last=null;stroke(e)}
 c.onpointermove=e=>{if(tool&&c.hasPointerCapture(e.pointerId))stroke(e)}
 c.onlostpointercapture=()=>{last=null}
 for(const [key,title] of Object.entries({radius:'Pincel',...groups.Luz,...groups.Cor})){
  if(key==='neutralWhite')continue
  const l=document.createElement('label')
  l.innerHTML='<span>'+title+'</span><output></output><input type="range" aria-label="'+title+' do céu">'
  const input=l.lastChild,out=l.querySelector('output')
  input.min=key==='radius'?1:-100;input.max=key==='radius'?15:100
  input.value=key==='radius'?radius:m[key]||0
  function sync(){
   const v=+input.value
   out.value=key==='exposure'?(v/50).toFixed(2)+' EV':v+(key==='radius'?'%':'')
   input.style.setProperty('--p',100*(v-input.min)/(input.max-input.min)+'%')
  }
  input.oninput=()=>{sync();if(key==='radius')radius=+input.value;else{m[key]=+input.value;overlay=false;tool=0}refresh()}
  input.ondblclick=()=>{input.value=key==='radius'?3:0;input.oninput()}
  sync();$('skyRanges').append(l)
 }
 function finish(remove){
  if(photo!==current||s!==current.s)return modal.close()
  mark()
  if(remove)delete s.skyMask
  else s.skyMask={...m,automatic,runs:skyRuns(mask)}
  record();modal.close();controls();change();refreshFocus();if(!sideLooks.hidden)fillLooks()
 }
 $('skyDelete').disabled=!s.skyMask
 $('skyDelete').onclick=()=>finish(true)
 $('skyCancel').onclick=()=>modal.close()
 $('skyApply').onclick=()=>finish(false)
 paintSky()
}

// Keep left-hand tools mutually exclusive while the photo strip stays available.
document.addEventListener('click',e=>{
 const target=e.target.closest('button')
 if(!target||target.closest('#rt,#modal'))return
 if(target.closest('#tools')&&target.dataset.tool!=='grid'){
  if(target.dataset.tool==='skin'&&$('rt')?.open){e.stopPropagation();$('rt').finishEditing();return}
  if(main.classList.contains('sideMask'))focusMode(false)
  if($('rt')?.open)$('rt').finishEditing()
 }
 if(modal.open&&modal.classList.contains('sideLab')&&target.closest('#tools,#bar,#mat,#panel'))modal.close()
 if(main.classList.contains('sideMask')&&target.matches('#wideBtn,#left,#expand,#focusBtn'))focusMode(false)
},true)
