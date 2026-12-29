const returnIcon='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
function makeReturn(host,fn,title='Voltar'){
 const b=button(host,'',fn)
 b.className='returnArrow';b.innerHTML=returnIcon;b.title=title;b.setAttribute('aria-label',title);host.prepend(b);return b
}
const modalReturn=makeReturn(modal.firstElementChild,()=>{
 const title=modal.querySelector('h2').textContent
 if(title==='Luz, pele e máscaras'||title==='Seleção de fotos')$('pro').click()
 else modal.close()
})
$('backEdit').innerHTML=returnIcon
const studioReturn=makeReturn(stage,()=>{
 if(split)toggleSplit(false)
 else if(stage.matches('.full,.zoomed'))stage.classList.remove('full','zoomed')
 else if(focusing())focusMode(false)
 else if(main.classList.contains('wide'))wideEdit(false)
 else leavePanel()
})
function leavePanel(){
 const details=$('sliders').querySelector('details[open]')
 if(details)details.open=false
 else if(presetBox.classList.contains('expanded'))$('choose').click()
 else{tab='Luz';controls()}
 $('edit').scrollTop=0;updateReturns()
}
const panelReturn=makeReturn($('edit').firstElementChild,leavePanel)
function updateReturns(){
 const secondary=tab!=='Luz'||presetBox.classList.contains('expanded')||!!$('sliders').querySelector('details[open]')
 panelReturn.hidden=!secondary
 studioReturn.hidden=!(secondary||split||focusing()||main.classList.contains('wide')||stage.matches('.full,.zoomed'))
}
const watchNav=new MutationObserver(updateReturns)
for(const el of [main,stage,presetBox,$('photoInfo'),$('divider')])watchNav.observe(el,{attributes:true,attributeFilter:['class','hidden']})
watchNav.observe($('sliders'),{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
updateReturns()
const rightPane=sideList.parentElement
const paneSwitch=document.createElement('div')
paneSwitch.id='paneSwitch'
const sideLooks=document.createElement('div')
sideLooks.id='sideLooks';sideLooks.hidden=true
rightPane.prepend(paneSwitch);sideList.after(sideLooks)
const showPhotos=button(paneSwitch,'Fotos',()=>switchPane(false))
const showLooks=button(paneSwitch,'Presets',()=>switchPane(true))
function switchPane(looks){
 rightPane.classList.toggle('showLooks',looks)
 sideList.hidden=looks;sideLooks.hidden=!looks
 showPhotos.setAttribute('aria-pressed',!looks);showLooks.setAttribute('aria-pressed',looks)
 if(looks)fillLooks()
 else {stopLooks();requestAnimationFrame(slideToTile)}
}
let looksFrame=0,lookObserver,lookSize
function stopLooks(){
 cancelAnimationFrame(looksFrame)
 lookObserver?.disconnect()
 lookSize?.disconnect()
 lookObserver=lookSize=null
}
function fillLooks(){
 stopLooks()
 looksFrame=0
 if(sideLooks.hidden||!pic||!baseCanvas)return
 const source=baseCanvas,photo=current,angle=current.s.angle
 const cam=activeFolder==='cam'
 const keys=cam?seasonKeys.filter(isCam):[...new Set(['Original',...customNames().reverse(),...Array.from(recipes.keys()).reverse(),'1B','1C',...cinemaInfo.keys(),...lrKeys,...seasonKeys])].filter(key=>!isCam(key))
 if(sideLooks.dataset.cam!==String(cam)){sideLooks.scrollTop=sideLooks.scrollLeft=0;sideLooks.dataset.cam=String(cam)}
 const prev=sideLooks.scrollTop,offset=sideLooks.scrollLeft
 sideLooks.replaceChildren()
 const pending=new Set()
 for(const n of keys){
  const b=button(sideLooks,'',()=>{setStyle(n);markActive()})
  b.dataset.key=n
  const c=document.createElement('canvas'),span=document.createElement('span')
  c.width=c.height=1
  span.textContent=labelFor(n);b.append(c,span);b.title=span.textContent
 }
 markActive();sideLooks.scrollTop=prev;sideLooks.scrollLeft=offset
 const sample=sideLooks.querySelector('canvas')
 let raw,scale
 function draw(){
  looksFrame=0
  if(!pending.size||sideLooks.hidden||source!==baseCanvas||photo!==current||!pic)return
  const c=pending.values().next().value
  pending.delete(c)
  const n=c.parentElement.dataset.key
  const s=settingsFor(n,current.s)
  const copy=new ImageData(raw.data.slice(),raw.width,raw.height)
  c.width=raw.width;c.height=raw.height
  c.getContext('2d').putImageData(grade(copy,s,styles[n],ev),0,0)
  if(pending.size)looksFrame=requestAnimationFrame(draw)
 }
 function resize(){
  if(!sample.isConnected||sideLooks.hidden||source!==baseCanvas||!sample.clientWidth)return
  // object-fit: cover needs both axes at physical display resolution.
  const next=Math.min(1,Math.max(2,devicePixelRatio)*Math.max(
   sample.clientWidth/source.width,sample.clientHeight/source.height))
  if(scale===next)return
  scale=next
  const frame=angle?surface(source,0,Infinity,angle):source
  const mini=document.createElement('canvas')
  mini.width=Math.ceil(source.width*scale);mini.height=Math.ceil(source.height*scale)
  const g=mini.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(frame,0,0,mini.width,mini.height)
  raw=pixels(mini)
  pending.clear()
  lookObserver?.disconnect()
  lookObserver=new IntersectionObserver((entries,observer)=>{
   if(observer!==lookObserver)return
   for(const {target,isIntersecting} of entries){
    if(isIntersecting)pending.add(target)
    else{
     pending.delete(target)
     // Release offscreen buffers for large preset libraries.
     if(target.width>1)target.width=target.height=1
    }
   }
   if(pending.size&&!looksFrame)looksFrame=requestAnimationFrame(draw)
  },{root:sideLooks,rootMargin:'140px 72px'})
  for(const c of sideLooks.querySelectorAll('canvas'))lookObserver.observe(c)
 }
 lookSize=new ResizeObserver(resize)
 lookSize.observe(sample)
 resize()
}
function markActive(){for(const b of sideLooks.children)b.setAttribute('aria-pressed',b.dataset.key===current.s.preset)}
new MutationObserver(()=>{if(!sideLooks.hidden)fillLooks()}).observe(canvas,{attributes:true,attributeFilter:['width']})
new MutationObserver(()=>{if(!sideLooks.hidden)markActive()}).observe($('quick'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']})
new MutationObserver(()=>{
 if(!sideLooks.hidden&&sideLooks.dataset.cam!==String(activeFolder==='cam'))fillLooks()
}).observe($('quick'),{attributes:true,attributeFilter:['data-items']})
switchPane(false)
