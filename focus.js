let maskKey='gradient',effect='power',brushSize=8,eraser=false
let baseCanvas,originalPixels,mode='tone',gesture=null,guideLine=null,railVersion=0
const main=document.querySelector('main'),guides=$('guides')
const focusing=()=>main.classList.contains('focused')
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
 toggleSplit(false)
 main.classList.remove("leftOff","rightOff");togglePanels()
 stage.classList.remove('full','zoomed')
 main.classList.toggle('focused',on)
 $('rail').hidden=$('dock').hidden=!on
 $('focusBtn').setAttribute('aria-pressed',on)
 mode=next;gesture=guideLine=null;before=false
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
 mode=key;guideLine=null;gesture=null;before=false;stage.classList.remove('zoomed','full')
 options();paint()
}
function refreshFocus(){
 if(!focusing())return
 options()
 const rail=$('looks'),scroll=rail.scrollTop,version=++railVersion
 rail.replaceChildren()
 if(!pic)return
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
 if(!pic)return
 function slider(title,min,max,step,value,suffix,fn){
  let label=document.createElement('label')
  label.innerHTML='<span class="row">'+title+'<output></output></span><input type="range" aria-label="'+title+'">'
  let input=label.lastChild;Object.assign(input,{min,max,step,value})
  function showValue(){
   label.querySelector('output').value=(+input.value).toLocaleString('pt-BR',{maximumFractionDigits:2})+suffix
   input.style.setProperty('--p',(input.value-min)/(max-min)*100+'%')
  }
  input.oninput=()=>{showValue();fn(+input.value)}
  input.onchange=()=>{if(mode!=='tone')refreshFocus()}
  el.append(label);showValue()
 }
 const s=current.s
 function note(t){let p=document.createElement('p');p.textContent=t;el.append(p)}
 if(mode==='tone'){
  if(s.preset==='Original')note('Escolha um preset na lista. Segure a foto para comparar.')
  else slider('Intensidade',0,100,1,s.mix,'%',v=>{s.mix=v;controls();change()})
  button(el,'Salvar novo preset',()=>folderForm())
  button(el,$('resetLabel').textContent,resetPhoto).id='focusReset'
  button(el,'Ajustes',()=>focusMode(false))
 }else if(mode==='grad'){
  const select=document.createElement('select')
  select.setAttribute('aria-label','Tipo de máscara')
  for(const [key,title] of Object.entries({gradient:'Degradê linear',radial:'Radial',brush:'Pincel'}))select.add(new Option(title,key))
  select.value=maskKey;el.append(select)
  select.onchange=()=>{maskKey=select.value;effect=maskKey==='radial'?'blur':'power';gesture=guideLine=null;options();drawGuides()}
  const m=s[maskKey]
  if(maskKey==='brush'){
   slider('Tamanho',1,30,1,brushSize,'%',v=>brushSize=v)
   button(el,eraser?'Voltar ao pincel':'Borracha',()=>{eraser=!eraser;options()},eraser)
  }
  if(!m)note(({gradient:'Arraste do céu até o horizonte.',radial:'Arraste do centro para fora. O fundo será desfocado.',brush:'Pinte a região que deseja ajustar.'})[maskKey])
  else{
   const effects={power:'Exposição',light:'Luz',shadow:'Sombras',high:'Realces',contrast:'Contraste',temp:'Temperatura',sat:'Saturação',blur:'Desfoque'}
   if(maskKey==='radial')effects.soft='Suavidade'
   const tool=document.createElement('select')
   tool.setAttribute('aria-label','Ajuste local')
   for(const [key,title] of Object.entries(effects))tool.add(new Option(title,key))
   el.append(tool);tool.value=effect
   tool.onchange=()=>{effect=tool.value;options()}
   const ev=effect==='power'
   slider(effects[effect],ev?-3:effect==='blur'?0:effect==='soft'?1:-100,ev?3:100,ev ? .05 : 1,m[effect]||0,ev?' EV':'',v=>{m[effect]=v;change()})
   button(el,'Inverter',()=>{m.inverse=!m.inverse;change();refreshFocus()},m.inverse)
   button(el,'Remover',()=>{delete s[maskKey];change();refreshFocus()})
  }
 }else{
  slider('Ângulo',-45,45,.1,s.angle||0,'°',v=>{s.angle=v;reframe();change()})
  button(el,'90°',rotate)
  button(el,'Zerar',()=>{s.angle=0;current.rot=0;openPhoto(index)})
  note('Trace uma linha no horizonte para nivelar. As bordas são recortadas automaticamente.')
 }
}
function dimensions(){
 const w=$('viewport').clientWidth,h=$('viewport').clientHeight,r=Math.min(w/canvas.width,h/canvas.height)
 return [canvas.width*r,canvas.height*r]
}
function drawGuides(){
 const active=focusing()&&mode!=='tone'&&!!pic
 stage.classList.toggle('drawing',active)
 guides.style.display=active?'block':'none'
 if(!active)return
 let [w,h]=dimensions()
 guides.style.width=w+'px';guides.style.height=h+'px'
 if(before){guides.replaceChildren();return}
 const line=(a,b,c,d,opacity=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" opacity="'+opacity+'"/>'
 let result=''
 if(mode==='angle'){
  for(let j=1;j<6;j++)result+=line(w*j/6,0,w*j/6,h,.55)+line(0,h*j/6,w,h*j/6,.55)
 }
 const g=guideLine||(mode==='grad'&&current.s[maskKey])
 if(mode==='grad'&&maskKey==='brush'){
  guides.replaceChildren()
  if(gesture){
   const pt=gesture.stroke.points.at(-1)
   guides.innerHTML='<circle fill="none" cx="'+pt[0]*w+'" cy="'+pt[1]*h+'" r="'+brushSize*Math.min(w,h)/100+'"/>'
  }
  return
 }
 if(g){
  const a=g.x1*w,b=g.y1*h,c=g.x2*w,d=g.y2*h
  if(mode==='grad'&&maskKey==='radial'){
   guides.innerHTML='<ellipse cx="'+a+'" cy="'+b+'" rx="'+Math.abs(c-a)+'" ry="'+Math.abs(d-b)+'" fill="none"/><circle cx="'+a+'" cy="'+b+'" r="7" fill="#ff7939"/><circle cx="'+c+'" cy="'+d+'" r="7" fill="#222"/>'
   return
  }
  if(mode==='grad'){
   const k=(w+h)/Math.max(1,Math.hypot(c-a,d-b)),u=(d-b)*k,v=(a-c)*k
   for(let t of [0,.5,1]){
    let x=a+t*(c-a),y=b+t*(d-b)
    result+=line(x-u,y-v,x+u,y+v,t===.5?.95:.55)
   }
  }
  result+=line(a,b,c,d)+'<circle cx="'+a+'" cy="'+b+'" r="7" fill="#ff7939"/><circle cx="'+c+'" cy="'+d+'" r="6" fill="#222"/>'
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
 const [x,y]=point(e),[w,h]=dimensions(),g=mode==='grad'?current.s[maskKey]:null
 if(mode==='grad'&&maskKey==='brush'){
  const stroke={points:[[x,y]],radius:brushSize/100,erase:eraser}
  gesture={id:e.pointerId,stroke,g}
  current.s.brush={power:.6,...g,strokes:[...(g?.strokes||[]),stroke]}
  change();return
 }
 let kind='new'
 if(g){
  const hit=(a,b)=>Math.hypot((x-a)*w,(y-b)*h)<18
  if(hit(g.x1,g.y1))kind=maskKey==='radial'?'move':'start'
  else if(hit(g.x2,g.y2))kind='end'
  else if(hit((g.x1+g.x2)/2,(g.y1+g.y2)/2))kind='move'
 }
 gesture={id:e.pointerId,x,y,kind,g};before=false;paint()
}
guides.onpointermove=e=>{
 if(gesture?.id!==e.pointerId)return
 const [u,v]=point(e),{x,y,kind,g}=gesture
 if(gesture.stroke){
  const points=gesture.stroke.points,last=points.at(-1)
  if(Math.hypot(u-last[0],v-last[1])>.002){points.push([u,v]);change()}
  return
 }
 let next={...(maskKey==='radial'?{radial:true,blur:55,soft:45,inverse:true}:{power:-1}),...g,x1:x,y1:y,x2:u,y2:v}
 if(kind==='start')next={...g,x1:u,y1:v}
 if(kind==='end')next={...g,x2:u,y2:v}
 if(kind==='move'){
  const dx=clamp(u-x,-Math.min(g.x1,g.x2),1-Math.max(g.x1,g.x2))
  const dy=clamp(v-y,-Math.min(g.y1,g.y2),1-Math.max(g.y1,g.y2))
  next={...g,x1:g.x1+dx,x2:g.x2+dx,y1:g.y1+dy,y2:g.y2+dy}
 }
 const [w,h]=dimensions()
 if(mode==='grad'&&maskKey==='radial'&&(Math.abs(next.x2-next.x1)*w<4||Math.abs(next.y2-next.y1)*h<4))return
 if(Math.hypot((next.x2-next.x1)*w,(next.y2-next.y1)*h)<8)return
 guideLine=next
 if(mode==='grad'){current.s[maskKey]=next;change()}else drawGuides()
}
function finishGesture(e){
 if(gesture?.id!==e.pointerId)return
 if(e.type==='pointerup')guides.onpointermove(e)
 if(e.type!=='pointerup'&&mode==='grad')current.s[maskKey]=gesture.g
 if(mode==='angle'&&guideLine&&e.type==='pointerup'){
  const {x1,x2,y1,y2}=guideLine,[w,h]=dimensions()
  const tilt=(Math.atan2((y2-y1)*h,(x2-x1)*w)*180/Math.PI+225)%90-45
  current.s.angle=clamp(Math.round(((current.s.angle||0)-tilt)*10)/10,-45,45)
  reframe()
 }
 gesture=guideLine=null;change();refreshFocus()
}
guides.onpointerup=guides.onpointercancel=guides.onlostpointercapture=finishGesture
