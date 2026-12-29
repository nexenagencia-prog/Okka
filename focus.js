let spotSize=1.6,spotHover=null
let pendingMask={},pendingOwner=null,pendingKind='',pendingEdited=false
let maskKey='gradient',effect='power',brushSize=8,eraser=false
let baseCanvas,originalPixels,mode='tone',gesture=null,guideLine=null,railVersion=0
const main=document.querySelector('main'),guides=$('guides')
const focusing=()=>main.classList.contains('focused')
// Keep selection outside the saved adjustments. Older photos store a single mask.
const maskSelections=new WeakMap()
function maskList(s,key){
 const value=s[key]
 return Array.isArray(value)?value:value?[value]:[]
}
function maskIndex(s,key){
 const count=maskList(s,key).length
 const index=maskSelections.get(s)?.[key]
 return index===-1&&key!=='brush'?-1:index>=0&&index<count?index:count-1
}
function activeMask(s){
 return maskList(s,maskKey)[maskIndex(s,maskKey)]
}
function selectMask(s,key,index){
 maskSelections.set(s,{...maskSelections.get(s),[key]:index})
}
function storeMasks(s,key,list){
 if(!list.length)delete s[key]
 else s[key]=list.length===1?list[0]:list
}
function maskControls(el,s,select){
 const kind={radial:'Radial',gradient:'Degradê'}
 const row=document.createElement('div')
 row.className='maskTypeRow'
 row.append(select);el.append(row)
 function choose(key,index){
  maskKey=key
  selectMask(s,key,index)
  const layer=activeMask(s)
  if(layer)effect=['power','light','blur','color','sat','temp','tint','shadow','high','contrast'].find(k=>layer[k])||effect
  gesture=guideLine=pendingOwner=null
  options();drawGuides()
 }
 if(maskKey!=='brush'&&activeMask(s)){
  const add=button(row,'＋ Novo',()=>choose(maskKey,-1))
  add.setAttribute('aria-label',maskKey==='radial'?'Novo radial':'Novo degradê')
 }
 const picker=document.createElement('select')
 picker.setAttribute('aria-label','Máscara em edição')
 picker.className='maskPicker'
 for(const [key,label] of Object.entries(kind)){
  maskList(s,key).forEach((layer,i)=>picker.add(new Option(label+' '+(i+1),key+':'+i)))
 }
 if(!picker.length)return
 const index=maskIndex(s,maskKey)
 if(maskKey==='brush'||index<0)picker.add(new Option(maskKey==='brush'?'Pincel':'Novo · '+kind[maskKey],'pending'))
 picker.value=maskKey==='brush'||index<0?'pending':maskKey+':'+index
 picker.onchange=()=>{
  if(picker.value==='pending')return
  const [key,i]=picker.value.split(':')
  choose(key,Number(i))
 }
 el.append(picker)
}
function setBase(c){
 baseCanvas?.remove()
 c.id='sourceFrame';c.setAttribute('aria-hidden','true')
 canvas.after(c)
 baseCanvas=c;originalPixels=pixels(c);reframe()
}
function reframe(){
 pic=current.s.angle?pixels(surface(baseCanvas,0,Infinity,current.s.angle)):originalPixels
 ev=meter(pic.data);edited=null
}
function focusMode(on,next='tone'){
 const local=on&&['grad','skin','heal'].includes(next)&&!main.matches('.wide,.focused,.touchStudio')&&!stage.matches('.full')
 if(local||main.classList.contains('sideMask')){
  toggleSplit(false);stage.classList.remove('zoomed')
  main.classList.remove('leftOff');togglePanels()
  main.classList.toggle('sideMask',local)
  $('dock').hidden=!local
  mode=next;gesture=guideLine=spotHover=pendingOwner=null;before=eraser=false
  if(local){
   options();$('dock').scrollTop=0
   if(!desktop.matches)stage.scrollIntoView({block:'start'})
  }
  drawGuides();paint()
  if(local||!on)return
 }
 toggleSplit(false)
 main.classList.remove("leftOff","rightOff");togglePanels()
 stage.classList.remove('zoomed')
 main.classList.toggle('focused',on)
 main.classList.toggle('maskEditing',on&&(next==='grad'||next==='heal'||next==='skin'))
 $('rail').hidden=$('dock').hidden=!on
 $('focusBtn').setAttribute('aria-pressed',on)
 mode=next;spotHover=null;gesture=guideLine=null;before=false;pendingOwner=null;eraser=false
 if(on){refreshFocus();window.scrollTo(0,0)}
 else{railVersion++;$('looks').replaceChildren()}
 drawGuides();paint()
}
$('focusBtn').onclick=()=>focusMode(!focusing())
$('backEdit').onclick=()=>focusMode(false)
$('newLook').onclick=chooseReference
$('focusSave').onclick=exportMenu
for(const key of ['grad','angle','tone'])$(key+'Tool').onclick=()=>{
 toggleSplit(false)
 mode=key;guideLine=null;gesture=null;before=false;stage.classList.remove('zoomed')
 main.classList.toggle('maskEditing',mode==='grad')
 refreshFocus();paint()
}
function refreshFocus(){
 if(main.classList.contains("sideMask")){options();return}
 if(!focusing())return
 options()
 const rail=$('looks'),scroll=rail.scrollTop,version=++railVersion
 rail.replaceChildren()
 if(!pic||mode==='grad'||mode==='heal'||mode==='skin')return
 const mini=pixels(surface(baseCanvas,0,140,current.s.angle)),snap={...current.s},light=ev
 const pending=[]
 for(const n of ['Original','1B','1C',...cinemaInfo.keys(),...customNames().reverse(),...Array.from(recipes.keys()).reverse()]){
  const b=button(rail,'',()=>setStyle(n),current.s.preset===n)
  b.setAttribute('aria-pressed',current.s.preset===n)
  const c=document.createElement('canvas');c.width=mini.width;c.height=mini.height
  const label=document.createElement('span');label.textContent=labelFor(n);b.append(c,label)
  pending.push(()=>{
   const settings=settingsFor(n,snap)
   const copy=recipes.has(n)?pixels(surface(baseCanvas,0,140,settings.angle)):new ImageData(mini.data.slice(),mini.width,mini.height)
   c.width=copy.width;c.height=copy.height
   c.getContext('2d').putImageData(grade(copy,settings,styles[n],light),0,0)
  })
 }
 rail.scrollTop=scroll
 function drawNext(){
  if(version!==railVersion)return
  for(let i=0;i<5&&pending.length;i++)pending.shift()()
  if(pending.length)requestAnimationFrame(drawNext)
 }
 drawNext()
}
function options(){
 for(const key of ['grad','angle','tone'])$(key+'Tool').classList.toggle('on',mode===key)
 const el=$('options');el.replaceChildren()
 if(main.classList.contains('sideMask')){
  const head=document.createElement('div');head.className='row toolHead'
  makeReturn(head,()=>focusMode(false))
  const name=document.createElement('strong')
  name.textContent=({grad:'Máscaras',skin:'Pele',heal:'Remover manchas'})[mode]
  head.append(name);el.append(head)
 }
 if(!pic){
  button(el,'Voltar aos ajustes',()=>focusMode(false),true)
  return
 }
 function slider(title,min,max,step,value,suffix,fn){
  let label=document.createElement('label')
  label.innerHTML='<span class="row">'+title+'<output></output></span><input type="range" aria-label="'+title+'">'
  let input=label.lastChild;Object.assign(input,{min,max,step,value})
  function showValue(){
   label.querySelector('output').value=(+input.value).toLocaleString('pt-BR',{maximumFractionDigits:2})+suffix
   input.style.setProperty('--p',(input.value-min)/(max-min)*100+'%')
  }
  input.oninput=()=>{showValue();fn(+input.value)}
  input.onchange=()=>{if(mode==='angle')refreshFocus()}
  el.append(label);showValue()
 }
 const s=current.s
 function note(t){let p=document.createElement('p');p.textContent=t;el.append(p)}
 if(mode==='skin'){skinControls(s);return}
 if(mode==='tone'){
  if(s.preset==='Original')note('Escolha um preset na lista. Segure a foto para comparar.')
  else slider('Intensidade',0,100,1,s.mix,'%',v=>{s.mix=v;controls();change()})
  button(el,'Salvar novo preset',()=>folderForm())
  button(el,$('resetLabel').textContent,resetPhoto).id='focusReset'
  button(el,'Redefinir todas',confirmResetAll)
  button(el,'Voltar aos ajustes',()=>focusMode(false))
 }else if(mode==='heal'){
  slider('Raio do retoque',.3,6,.1,spotSize,'%',v=>{spotSize=v})
  if(s.spots?.length)button(el,'Desfazer ponto',()=>{s.spots.pop();if(!s.spots.length)delete s.spots;change();options()})
  button(el,'Concluir',()=>focusMode(false),true).id='finishSpot'
  note('Toque na mancha ou arraste o círculo e solte para corrigir.')
 }else if(mode==='grad'){
  button(el,'Selecionar céu',openSky)
  const select=document.createElement('select')
  select.setAttribute('aria-label','Tipo de máscara')
  for(const [key,title] of Object.entries({radial:'Radial',gradient:'Degradê linear',brush:'Pincel'}))select.add(new Option(title,key))
  select.value=maskKey;maskControls(el,s,select)
  select.onchange=()=>{
   maskKey=select.value
   if(maskKey==='brush')eraser=false
   gesture=guideLine=null;options();drawGuides()
  }
  const effects={blur:'Desfoque',brighten:'Clarear',darken:'Escurecer',power:'Exposição',light:'Iluminação',color:'Cor',sat:'Saturação',temp:'Temperatura',tint:'Matiz',shadow:'Sombras',high:'Realces',contrast:'Contraste'}
  if(!Object.hasOwn(effects,effect))effect='blur'
  const tool=document.createElement('select')
  tool.setAttribute('aria-label','Ajuste local')
  for(const [key,title] of Object.entries(effects))tool.add(new Option(title,key))
  tool.value=effect;el.append(tool)
  const direction=k=>k==='brighten'?1:k==='darken'?-1:0
  tool.onchange=()=>{
   effect=tool.value
   const sign=direction(effect)
   if(sign&&(existing||pendingEdited)){
    m.light=sign*(Math.abs(m.light)||25)
    update()
   }
   options()
  }
  const existing=activeMask(s)
  const defaults={blur:50,power:.5,light:25,color:35,sat:30,temp:25,tint:20,shadow:25,high:20,contrast:20}
  if(existing||pendingOwner!==s||pendingKind!==maskKey||!pendingEdited){
   pendingOwner=existing?null:s;pendingKind=maskKey;pendingEdited=false
   pendingMask={soft:{radial:65,brush:65,gradient:85}[maskKey]}
   if(maskKey==='radial')Object.assign(pendingMask,{radial:true,circle:true,inverse:true,outerFeather:true})
   if(direction(effect))pendingMask.light=direction(effect)*25
   else pendingMask[effect]=defaults[effect]
  }
  const m=existing||pendingMask
  const update=()=>{if(existing)change();else pendingEdited=true}
  if(effect==='color'){
   const picker=document.createElement('input')
   picker.type='color';picker.value=m.hueColor||'#ff9944'
   picker.setAttribute('aria-label','Cor da máscara')
   picker.oninput=()=>{
    m.hueColor=picker.value
    if(!m.color){
     const strength=el.querySelector('input[type=range]')
     strength.value=defaults.color;strength.oninput()
    }else update()
   }
   el.append(picker)
  }
  const sign=direction(effect),ev=effect==='power',positive=['blur','color'].includes(effect)
  if(sign){
   slider(effects[effect],0,100,1,Math.max(0,sign*(m.light||0)),'%',v=>{m.light=sign*v;update()})
  }else{
   slider(effects[effect],ev?-3:positive?0:-100,ev?3:100,ev ? .05 : 1,m[effect]??0,ev?' EV':'%',v=>{m[effect]=v;update()})
  }
  slider('Suavidade da borda',0,100,1,m.soft??{radial:45,brush:36,gradient:100}[maskKey],'%',v=>{
   m.soft=v
   if(existing){drawGuides();change()}else pendingEdited=true
  })
  if(maskKey==='brush'){
   slider('Tamanho',1,30,1,brushSize,'%',v=>brushSize=v)
   if(!existing)eraser=false
   if(existing)button(el,eraser?'Voltar ao pincel':'Borracha',()=>{eraser=!eraser;options()},eraser)
  }
  if(existing){
   if(maskKey==='radial')note(m.inverse?'Efeito fora do círculo':'Efeito dentro do círculo')
   const invert=button(el,'Inverter',()=>{m.inverse=!m.inverse;change();drawGuides();options()},!!m.inverse)
   invert.setAttribute('aria-pressed',!!m.inverse)
   button(el,'Remover',()=>{
    const index=maskIndex(s,maskKey),layers=maskList(s,maskKey).slice()
    layers.splice(index,1)
    storeMasks(s,maskKey,layers)
    selectMask(s,maskKey,Math.min(index,layers.length-1))
    eraser=false;pendingOwner=null;change();options();drawGuides()
   })
  }
  button(el,'Concluir',()=>focusMode(false),true).id='finishMask'
  if(!existing)note(({gradient:'Arraste do efeito máximo até onde ele deve terminar.',radial:'Arraste do centro até a borda. O efeito começa fora do círculo.',brush:'Pinte a região que deseja ajustar.'})[maskKey])
 }else{
  slider('Ângulo',-45,45,.1,s.angle||0,'°',v=>{s.angle=v;reframe();change()})
  button(el,'90°',rotate)
  button(el,'Zerar',()=>{s.angle=0;rotate((4-current.rot)%4)})
  note('Trace uma linha no horizonte para nivelar. As bordas são recortadas automaticamente.')
 }
}
function dimensions(){
 const w=$('viewport').clientWidth,h=$('viewport').clientHeight,r=Math.min(w/canvas.width,h/canvas.height)
 return [canvas.width*r,canvas.height*r]
}
function drawGuides(){
 const [iw,ih]=dimensions()
 viewport.style.setProperty('--clipX',Math.max(0,(viewport.clientWidth-iw)/2)+'px')
 viewport.style.setProperty('--clipY',Math.max(0,(viewport.clientHeight-ih)/2)+'px')
 const active=(focusing()||main.classList.contains('sideMask'))&&mode!=='tone'&&mode!=='skin'&&!!pic
 stage.classList.toggle('drawing',active)
 guides.style.display=active?'block':'none'
 if(!active)return
 let [w,h]=dimensions()
 guides.style.width=w+'px';guides.style.height=h+'px'
 if(before){guides.replaceChildren();return}
 const line=(a,b,c,d,opacity=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" opacity="'+opacity+'"/>'
 if(mode==='heal'){
  const spot=gesture||spotHover
  guides.innerHTML=spot?'<circle cx="'+spot.x*w+'" cy="'+spot.y*h+'" r="'+spotSize*Math.min(w,h)/100+'" fill="none"/>':''
  return
 }
 let result=''
 if(mode==='angle'){
  for(let j=1;j<6;j++)result+=line(w*j/6,0,w*j/6,h,.55)+line(0,h*j/6,w,h*j/6,.55)
 }
 const g=guideLine||(mode==='grad'&&activeMask(current.s))
 if(mode==='grad'&&maskKey==='brush'){
  guides.replaceChildren()
  if(gesture){
   const pt=gesture.stroke.points.at(-1)
   const radius=gesture.stroke.radius*Math.min(w,h)
   const ring=(r,dash)=>'<circle fill="none" cx="'+pt[0]*w+'" cy="'+pt[1]*h+'" r="'+r+'" stroke-dasharray="'+dash+'"/>'
   guides.innerHTML=ring(radius,'none')+ring(radius*(1-(g.soft??36)/100),'4 5')
  }
  return
 }
 if(g){
  const a=g.x1*w,b=g.y1*h,c=g.x2*w,d=g.y2*h
  if(mode==='grad'&&maskKey==='radial'){
   const radius=Math.hypot(c-a,d-b),rx=g.circle?radius:Math.abs(c-a),ry=g.circle?radius:Math.abs(d-b)
   const inner=1+(g.outerFeather&&g.inverse?1:-1)*(g.soft??45)/100
   guides.innerHTML='<ellipse cx="'+a+'" cy="'+b+'" rx="'+rx+'" ry="'+ry+'" fill="none"/>'+
    '<ellipse cx="'+a+'" cy="'+b+'" rx="'+rx*inner+'" ry="'+ry*inner+'" fill="none" stroke-dasharray="4 5" opacity=".65"/>'+
    '<circle cx="'+a+'" cy="'+b+'" r="7" fill="#555"/><circle cx="'+c+'" cy="'+d+'" r="7" fill="#222"/>'
   return
  }
  if(mode==='grad'){
   const k=(w+h)/Math.max(1,Math.hypot(c-a,d-b)),u=(d-b)*k,v=(a-c)*k
   const half=(g.soft??100)/200
   for(let t of [.5-half,.5,.5+half]){
    let x=a+t*(c-a),y=b+t*(d-b)
    result+=line(x-u,y-v,x+u,y+v,t===.5?.95:.55)
   }
  }
  result+=line(a,b,c,d)+'<circle cx="'+a+'" cy="'+b+'" r="7" fill="#555"/><circle cx="'+c+'" cy="'+d+'" r="6" fill="#222"/>'
  if(mode==='grad')result+='<circle cx="'+(a+c)/2+'" cy="'+(b+d)/2+'" r="5" fill="white"/>'
 }
 guides.innerHTML=result
}
new ResizeObserver(drawGuides).observe($('viewport'))
function point(e){
 const r=guides.getBoundingClientRect()
 return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
}
guides.onpointerdown=e=>{
 if(!pic||!e.isPrimary||e.button!==0)return
 e.preventDefault();guides.setPointerCapture(e.pointerId)
 const [x,y]=point(e),[w,h]=dimensions(),g=mode==='grad'?activeMask(current.s):null
 if(mode==='heal'){spotHover=null;gesture={id:e.pointerId,x,y};drawGuides();return}
 if(mode==='grad'&&maskKey==='brush'){
  const stroke={points:[[x,y]],radius:brushSize/100,erase:eraser}
  gesture={id:e.pointerId,stroke,g}
  current.s.brush={...(g||pendingMask),strokes:[...(g?.strokes||[]),stroke]}
  change();return
 }
 let kind='new'
 if(g){
  const hit=(a,b)=>Math.hypot((x-a)*w,(y-b)*h)<18
  if(hit(g.x1,g.y1))kind=maskKey==='radial'?'move':'start'
  else if(hit(g.x2,g.y2))kind='end'
  else if(g.circle&&Math.abs(Math.hypot((x-g.x1)*w,(y-g.y1)*h)-Math.hypot((g.x2-g.x1)*w,(g.y2-g.y1)*h))<12)kind='end'
  else if(maskKey!=='radial'&&hit((g.x1+g.x2)/2,(g.y1+g.y2)/2))kind='move'
 }
 gesture={id:e.pointerId,x,y,kind,g}
 if(mode==='grad'){
  const layers=maskList(current.s,maskKey)
  const index=maskIndex(current.s,maskKey)
  Object.assign(gesture,{layers,index,target:kind==='new'?layers.length:index})
 }
 before=false;paint()
}
guides.onpointerleave=()=>{if(mode==='heal'){spotHover=null;drawGuides()}}
guides.onpointermove=e=>{
 if(mode==='heal'&&!gesture&&e.pointerType==='mouse'){
  const [x,y]=point(e);spotHover={x,y};drawGuides();return
 }
 if(gesture?.id!==e.pointerId)return
 const [u,v]=point(e),{x,y,kind,g}=gesture
 if(mode==='heal'){gesture.x=u;gesture.y=v;drawGuides();return}
 if(gesture.stroke){
  const points=gesture.stroke.points,last=points.at(-1)
  if(Math.hypot(u-last[0],v-last[1])>.002){points.push([u,v]);change()}
  return
 }
 let next={...(g||pendingMask),x1:x,y1:y,x2:u,y2:v}
 if(kind==='start')next={...g,x1:u,y1:v}
 if(kind==='end')next={...g,x2:u,y2:v}
 if(kind==='move'){
  const dx=clamp(u-x,-Math.min(g.x1,g.x2),1-Math.max(g.x1,g.x2))
  const dy=clamp(v-y,-Math.min(g.y1,g.y2),1-Math.max(g.y1,g.y2))
  next={...g,x1:g.x1+dx,x2:g.x2+dx,y1:g.y1+dy,y2:g.y2+dy}
 }
 const [w,h]=dimensions()
 if(mode==='grad'&&maskKey==='radial'&&!next.circle&&(Math.abs(next.x2-next.x1)*w<4||Math.abs(next.y2-next.y1)*h<4))return
 if(Math.hypot((next.x2-next.x1)*w,(next.y2-next.y1)*h)<8)return
 guideLine=next
 if(mode==='grad'){
  const layers=gesture.layers.slice()
  layers[gesture.target]=next
  storeMasks(current.s,maskKey,layers)
  selectMask(current.s,maskKey,gesture.target)
  change()
 }
 drawGuides()
}
function finishGesture(e){
 if(gesture?.id!==e.pointerId)return
 if(e.type==='pointerup')guides.onpointermove(e)
 if(mode==='heal'&&e.type==='pointerup'){
  current.s.spots??=[]
  current.s.spots.push({x:gesture.x,y:gesture.y,r:spotSize/100})
 }
 if(e.type!=='pointerup'&&mode==='grad'){
  if(gesture.stroke)current.s.brush=gesture.g
  else{
   storeMasks(current.s,maskKey,gesture.layers)
   selectMask(current.s,maskKey,gesture.index)
  }
 }
 if(mode==='angle'&&guideLine&&e.type==='pointerup'){
  const {x1,x2,y1,y2}=guideLine,[w,h]=dimensions()
  const tilt=(Math.atan2((y2-y1)*h,(x2-x1)*w)*180/Math.PI+225)%90-45
  current.s.angle=clamp(Math.round(((current.s.angle||0)-tilt)*10)/10,-45,45)
  reframe()
 }
 gesture=guideLine=null;change();refreshFocus()
}
guides.onpointerup=guides.onpointercancel=guides.onlostpointercapture=finishGesture
