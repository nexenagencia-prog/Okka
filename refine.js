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
 else if(!$('photoInfo').hidden)$('infoEye').click()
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
 studioReturn.hidden=!(secondary||split||focusing()||main.classList.contains('wide')||stage.matches('.full,.zoomed')||!$('photoInfo').hidden)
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
 else requestAnimationFrame(slideToTile)
}
let looksFrame=0
function fillLooks(){
 cancelAnimationFrame(looksFrame)
 if(sideLooks.hidden||!pic)return
 const prev=sideLooks.scrollTop,offset=sideLooks.scrollLeft
 const raw=pixels(surface(baseCanvas,0,128,current.s.angle))
 const keys=[...new Set(['Original',...customNames().reverse(),...Array.from(recipes.keys()).reverse(),'1B','1C',...cinemaInfo.keys(),...lrKeys,...seasonKeys])]
 sideLooks.replaceChildren()
 const pending=[]
 for(const n of keys){
  const b=button(sideLooks,'',()=>{setStyle(n);markActive()})
  b.dataset.key=n
  const c=document.createElement('canvas'),span=document.createElement('span')
  c.width=raw.width;c.height=raw.height;span.textContent=labelFor(n);b.append(c,span);b.title=span.textContent
  pending.push(()=>{
   const s=settingsFor(n,current.s)
   c.getContext('2d').putImageData(grade(new ImageData(raw.data.slice(),raw.width,raw.height),s,styles[n],ev),0,0)
  })
 }
 function draw(){if(sideLooks.hidden)return;for(let j=0;j<3&&pending.length;j++)pending.shift()();if(pending.length)looksFrame=requestAnimationFrame(draw)}
 markActive();sideLooks.scrollTop=prev;sideLooks.scrollLeft=offset;draw()
}
function markActive(){for(const b of sideLooks.children)b.setAttribute('aria-pressed',b.dataset.key===current.s.preset)}
new MutationObserver(()=>{if(!sideLooks.hidden)fillLooks()}).observe(canvas,{attributes:true,attributeFilter:['width']})
new MutationObserver(()=>{if(!sideLooks.hidden)markActive()}).observe($('quick'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']})
switchPane(false)
