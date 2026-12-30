// Store normalized contours only. All pixel processing stays in the browser.
let portraitDetector
async function portraitContours(canvas){
 const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 portraitDetector??=(async()=>{
  const {FaceLandmarker,FilesetResolver}=await import(cdn+'/vision_bundle.mjs')
  return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(cdn+'/wasm'),{
   baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},
   runningMode:'IMAGE',numFaces:5,minFaceDetectionConfidence:.55
  })
 })().catch(e=>{portraitDetector=null;throw e})
 const detector=await portraitDetector
 const faces=detector.detect(canvas).faceLandmarks
 return faces.map(points=>{
  const poly=ids=>ids.map(i=>[points[i].x,points[i].y])
  return {
   irises:points.length>=478?[poly([468,469,470,471,472]),poly([473,474,475,476,477])]:null,
   oval:poly([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]),
   protect:[
    poly([33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7]),
    poly([362,398,384,385,386,387,388,466,263,249,390,373,374,380,381,382]),
    poly([70,63,105,66,107,55,65,52,53,46]),poly([336,296,334,293,300,276,283,282,295,285]),
    poly([61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]),
    poly([98,97,2,326,327,294,278,4,48,64])
   ],
   eyes:[poly([33,7,163,144,145,153,154,155,133]),poly([362,382,381,380,374,373,390,249,263])]
  }
 })
}

let cpuPortrait
async function cpuContours(canvas){
 const url='https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15'
 cpuPortrait??=(async()=>{
  const api=await import(url+'/dist/face-api.esm.js')
  await api.tf.setBackend('cpu')
  await api.tf.ready()
  await Promise.all([api.nets.tinyFaceDetector,api.nets.faceLandmark68Net].map(net=>net.loadFromUri(url+'/model')))
  return api
 })().catch(e=>{cpuPortrait=null;throw e})
 const api=await cpuPortrait
 const detections=await api.detectAllFaces(canvas,new api.TinyFaceDetectorOptions({inputSize:416,scoreThreshold:.48})).withFaceLandmarks()
 return detections.slice(0,5).map(result=>{
  const pts=result.landmarks.positions.map(p=>[p.x/canvas.width,p.y/canvas.height])
  const line=(...idx)=>idx.map(k=>pts[k])
  const brow=idx=>{
   const top=pts.slice(idx,idx+5),height=Math.abs(pts[8][1]-pts[27][1])*.045
   return top.map(([x,y])=>[x,y-height]).concat(top.reverse().map(([x,y])=>[x,y+height]))
  }
  const forehead=[26,24,22,21,19,17].map(k=>[pts[k][0]+(pts[27][0]-pts[8][0])*.35,pts[k][1]-(pts[8][1]-pts[27][1])*.36])
  return {oval:pts.slice(0,17).concat(forehead),
   protect:[line(36,37,38,39,40,41),line(42,43,44,45,46,47),brow(17),brow(22),pts.slice(48,60),line(30,31,32,33,34,35)],
   eyes:[line(36,41,40,39),line(42,47,46,45)]}
 })
}
async function detectPortrait(canvas){
 const probe=document.createElement('canvas').getContext('webgl2')
 if(probe){
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  try{
   const faces=await portraitContours(canvas)
   if(faces.length)return faces
  }catch{ /* The CPU detector does not require WebGL. */ }
 }
 return cpuContours(canvas)
}

function openRetouch(){
 if(!pic)return notify('Aguarde a foto carregar.')
 const photo=current,dialog=document.createElement('dialog')
 dialog.id='rt';dialog.setAttribute('aria-label','Retouch Pro')
 dialog.innerHTML='<header><button data-id="return" class="returnArrow" aria-label="Voltar ao editor"></button><strong>Retouch PRO</strong><button data-id="undo" aria-label="Desfazer retoque">↶</button><button data-id="redo" aria-label="Refazer retoque">↷</button><button data-id="compare">Antes</button><button data-id="split" aria-label="Antes e depois com divisória">Antes / Depois</button><button data-id="minus" aria-label="Reduzir zoom">−</button><button data-id="fit">1×</button><button data-id="plus" aria-label="Ampliar">+</button></header><div class="body"><div class="work"><canvas></canvas><div class="rtDivider" role="slider" tabindex="0" aria-label="Divisória antes e depois" aria-valuemin="0" aria-valuemax="100" hidden></div><div class="ring" hidden></div><small>Pinte sobre a foto para retocar</small></div><div class="settings"><div class="rtMode"><button data-id="pan">Comparar</button><button data-id="paint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 19 3a2 2 0 0 1 3 3L11 16M9 14c-7-1-3 6-7 7 8 1 11-3 7-7Z"/></svg>Pincel</button></div><details class="rtMenu"><summary>Aplicar retoque</summary><div class="rtStyles"></div></details><div class="rtActive" role="status"></div><div class="ranges"></div><details class="rtManual"><summary>Pincéis e máscara</summary><div class="type"></div><div class="rtbar"><button data-id="erase">Borracha</button><button data-id="mask">Máscara</button></div><div class="brushRanges"></div></details><details class="rtCheck"><summary>Ver detalhes</summary><div class="inspect"><button data-id="detail">Ver textura</button><button data-id="tone">Ver tons</button><button data-id="pixel">Prévia 1:1</button></div></details><details class="rtExtra"><summary>Outros estilos</summary><div class="beauty"><button data-id="crisp">Crisp &amp; Shine</button><button data-id="natural">Pele natural</button></div><div class="proChoices"><button data-id="glass">Glass Skin</button><button data-id="matte">Editorial Matte</button></div></details><div class="proTools"><button data-id="upscale">Upscale 2×</button></div><small class="proStatus"></small><small class="hint"></small><div class="rtbar"><button data-id="clear">Limpar área</button><button data-id="reset">Zerar retoque</button></div></div></div><footer><button data-id="spotsPanel">Aplicar e tratar manchas</button><button data-id="cancel">Cancelar</button><button class="primary" data-id="apply">Concluir</button></footer>'
 const inline=!main.matches('.focused,.wide,.touchStudio,.leftOff')&&!stage.matches('.full')
 if(inline){dialog.classList.add('sideRetouch');main.append(dialog)}
 else document.body.append(dialog)
 const q=sel=>dialog.querySelector(sel),btn=id=>q('[data-id="'+id+'"]'),area=q('.work'),view=q('canvas'),ring=q('.ring'),g=view.getContext('2d')
 const base=grade(new ImageData(pic.data.slice(),pic.width,pic.height),{...photo.s,retouch:null},styles[photo.s.preset],ev)
 const w=view.width=base.width,h=view.height=base.height
 const tools={finish:['Acabamento',65,'Seleção por tom de pele. Confira em Máscara e apague o efeito do fundo com a borracha.'],heal:['Manchas',88,'Use um pincel pequeno para substituir a textura da mancha por uma amostra próxima.'],skin:['Pele',50,'Pinte a pele. Em 100% a textura fina é mantida. Acima disso, o pincel realça o detalhe existente.'],micro:['Micro D&B',48,'Equilibre pequenas sombras e pontos claros sem uniformizar a luz do rosto inteiro.'],red:['Vermelhidão',65,'Aproxime o tom das áreas avermelhadas ao da pele ao redor.'],even:['Tom uniforme',60,'Reduza variações locais de cor na pele.'],under:['Olheiras',42,'Pinte apenas sobre a sombra abaixo dos olhos.'],shine:['Oleosidade',48,'Atenue pontos de brilho na testa, no nariz e nas bochechas.'],eyes:['Olhos',42,'Realce detalhes da íris e dos cílios.'],white:['Branco dos olhos',28,'Pinte a parte branca dos olhos, evitando a íris.'],brows:['Sobrancelhas',45,'Realce fios e contornos sem escurecer a pele ao redor.'],lips:['Lábios',42,'Realce a cor e os detalhes dos lábios.'],hair:['Fios soltos',85,'Passe um pincel fino sobre os fios isolados, longe dos contornos.'],glow:['Iluminador',40,'Pinte os pontos de luz nas maçãs do rosto e no nariz.'],teeth:['Dentes',36,'Pinte o esmalte para reduzir o amarelado e clarear.'],dodge:['Clarear',30,'Dodge · ilumine pontos do rosto.'],burn:['Escurecer',30,'Burn · aprofunde as sombras para definir o volume.']}
 const cache={}
 let detail=false,tone=false
 const history=[],again=[],controls={}
 let data=structuredClone(photo.s.retouch||{}),key=data.finish?.style?'finish':'skin',action='pan',radius=4,mask=false,compare=false,zoom=1,x=0,y=0,drag=null,frame=0
 const original=document.createElement('canvas'),bar=q('.rtDivider')
 original.className='rtOriginal';original.width=w;original.height=h
 original.getContext('2d').putImageData(base,0,0)
 view.after(original)
 let request=0,detected,modelError=false
 const geometry=skyGeometry(photo.s)
 if(data.finish?.geometry&&data.finish.geometry!==geometry)delete data.finish
 const detection=document.createElement('small')
 detection.setAttribute('role','status')
 detection.style.cssText='display:block;line-height:1.4;margin:6px 8px;color:#bdbdc3'
 q('.rtActive').after(detection)
 function status(){
  const f=data.finish
  detection.textContent=f?.professional?(f.faces.length?f.faces.length+' rosto(s) · '+f.patches.length+' ponto(s) de correção':(modelError?'Detector indisponível · seleção por tom de pele':'Rosto não localizado · seleção por tom de pele')):''
 }
 let dividing=false,position=.5,sliding=null,holding=null
 function align(){
  alignEyes()
  bar.hidden=!dividing
  original.hidden=!dividing&&!compare
  if(!dividing){
   if(compare){original.style.cssText=view.style.cssText;original.style.clipPath='none'}
   return
  }
  const r=view.getBoundingClientRect(),a=area.getBoundingClientRect()
  const left=Math.max(a.left,r.left),width=Math.min(r.right,a.right)-left
  const top=Math.max(a.top,r.top),height=Math.min(r.bottom,a.bottom)-top
  const cut=left+width*position
  original.style.cssText=view.style.cssText
  original.style.clipPath=holding===null?'inset(0 '+Math.max(0,r.right-cut)+'px 0 0)':'none'
  Object.assign(bar.style,{left:cut-a.left+'px',top:top-a.top+'px',height:height+'px',visibility:holding===null?'visible':'hidden'})
  bar.setAttribute('aria-valuenow',Math.round(position*100))
  q('.work small').textContent=holding===null?'Antes  ·  Arraste a divisória  ·  Depois':'Antes do retoque'
 }
 function divide(on){
  if(drag)return
  dividing=on;action='pan';compare=false;sliding=holding=null
  if(on)position=.5
  sync()
 }
 btn('split').onclick=()=>divide(!dividing)
 bar.onpointerdown=e=>{
  if(!dividing||e.button!==0||!e.isPrimary)return
  e.preventDefault();sliding=e.pointerId;bar.setPointerCapture(sliding)
 }
 bar.onpointermove=e=>{
  if(e.pointerId!==sliding)return
  const r=view.getBoundingClientRect(),a=area.getBoundingClientRect(),left=Math.max(a.left,r.left)
  position=clamp((e.clientX-left)/Math.max(1,Math.min(a.right,r.right)-left))
  align()
 }
 bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=e=>{if(sliding===e.pointerId)sliding=null}
 bar.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  position=e.key==='Home'?0:e.key==='End'?1:clamp(position+(e.key==='ArrowLeft'?-.02:.02))
  align()
 }
 q('.settings').addEventListener('click',e=>{
  if(!e.target.closest('.rtStyles')&&e.target.closest('button,input')){
   request++;btn('apply').disabled=false
  }
  if(dividing&&e.target.closest('.rtMode button,.type button,.rtbar button,.inspect button:not([data-id="pixel"])'))divide(false)
 },true)
 const layer=()=>data[key]??=key==="iris"?{iris:true,amount:100,strokes:[],light:24,sharp:20,pupil:32,colorMix:0,tint:[91,146,153]}:{amount:tools[key][1],soft:70,strokes:[]}
 function save(){history.push(JSON.stringify(data));if(history.length>35)history.shift();again.length=0}
 function travel(a,b){if(!a.length)return;b.push(JSON.stringify(data));data=JSON.parse(a.pop());sync()}
 let lastRender=''
 function renderRetouch(){
  frame=0
  // The original sits above the processed canvas so comparing doesn't rebuild pixels.
  if(compare&&!detail&&!tone)return
  const signature=JSON.stringify([data,upscale,dividing,detail,tone,mask,mask?key:null,compare])
  if(signature===lastRender)return
  lastRender=signature
  const enlarged=upscale&&!compare&&(dividing||(!detail&&!tone&&!mask))
  const scale=enlarged?Math.min(uw/ow,2880/Math.max(w,h)):1
  if(view.width!==Math.round(w*scale)||view.height!==Math.round(h*scale)){view.width=Math.round(w*scale);view.height=Math.round(h*scale)}
  const result=retouchPortrait(new ImageData(base.data.slice(),w,h),compare?{}:data,cache)
  if(!dividing&&tone)result.data.set(blurRGB(result.data,w,h,Math.max(2,Math.round(Math.min(w,h)*.012))))
  if(!dividing&&detail){
   const d=result.data,low=blurRGB(d,w,h,Math.max(1,Math.round(Math.min(w,h)*.002)))
   for(let i=0;i<d.length;i+=4){
    const v=128+4*(.25*(d[i]-low[i])+.65*(d[i+1]-low[i+1])+.1*(d[i+2]-low[i+2]))
    d[i]=d[i+1]=d[i+2]=v
   }
  }
  if(!dividing&&mask&&!compare){
   const m=portraitMap(layer(),cache.detail||base.data,w,h),d=result.data
   for(let i=0;i<m.length;i++)if(m[i]){const a=m[i]/400;d[i*4]+=a*(190-d[i*4]);d[i*4+1]*=1-a;d[i*4+2]+=a*(255-d[i*4+2])}
  }
  if(enlarged)drawEnhanced(view,result)
  else g.putImageData(result,0,0)
 }
 function paintSoon(){if(!frame)frame=requestAnimationFrame(renderRetouch)}
 function fit(){
  const W=area.clientWidth,H=area.clientHeight,k=Math.min(W/w,H/h)*zoom
  x=clamp(x,-Math.max(0,w*k-W)/2,Math.max(0,w*k-W)/2)
  y=clamp(y,-Math.max(0,h*k-H)/2,Math.max(0,h*k-H)/2)
  Object.assign(view.style,{width:w*k+'px',height:h*k+'px',left:(W-w*k)/2+x+'px',top:(H-h*k)/2+y+'px'})
  btn('fit').textContent=Number(zoom.toFixed(2))+'×';ring.hidden=true;align()
 }
 function sync(){
  const l=layer()
  status()
  for(const k of ['cleanSpots','circles','evenTone']){
   const enabled=key==='finish'&&l.professional&&(k!=='circles'||l.faces?.length)
   controls[k].parentElement.style.display=enabled?'grid':'none'
  }
  const active=data.finish?.auto?data.finish.style:null
  for(const id of Object.keys(profiles))btn('profile-'+id).setAttribute('aria-pressed',active===id)
  const name=profiles[active]?.[0]||btn(active)?.textContent
  q('.rtActive').textContent=active&&name?(key==='finish'?name:name+' · '+tools[key][0]):tools[key][0]
  q('.hint').hidden=!active&&!q('.rtManual').open
  q('.ranges').hidden=!active&&!q('.rtManual').open&&!l.strokes.length
  btn('detail').setAttribute('aria-pressed',detail)
  btn('tone').setAttribute('aria-pressed',tone)
  for(const id of ['crisp','natural','glass','matte'])btn(id).setAttribute('aria-pressed',data.finish?.style===id&&data.finish.auto)
  const special=key==='finish'&&['glass','matte'].includes(l.style)
  for(const k of ['glow','depth','warmth','grain'])controls[k].parentElement.style.display=special?'grid':'none'
  controls.pores.parentElement.hidden=!['skin','finish'].includes(key)
  controls.pores.parentElement.style.display=['skin','finish'].includes(key)?'grid':'none' 
  for(const id of Object.keys(tools)){
   btn(id).setAttribute('aria-pressed',key===id);btn(id).dataset.used=!!data[id]?.strokes.length
  }
  for(const id of ['paint','erase','pan','mask','compare'])btn(id).setAttribute('aria-pressed',id==='mask'?mask:id==='compare'?compare:action===id)
  btn('compare').textContent=compare?'Depois':'Antes'
  btn('undo').disabled=!history.length;btn('redo').disabled=!again.length
  btn('clear').disabled=!l.strokes.length
  for(const [id,input] of Object.entries(controls)){
   input.value=id==='radius'?radius:(l[id]??100);input.previousSibling.value=input.value+'%'
   input.style.setProperty('--p',100*(+input.value-input.min)/(input.max-input.min)+'%')
  }
  q('.hint').textContent=special?'O estilo altera a foto inteira. A máscara e o pincel refinam o tratamento da pele.':tools[key][2]
  q('.work small').textContent=compare?'Antes · Toque para voltar':action==='pan'?'Depois · Toque para comparar':(action==='erase'?'Borracha':'Pincel')+' · '+tools[key][0]
  btn('paint').setAttribute('aria-label',action==='paint'?'Desativar pincel':'Pincel')
  btn('pan').title='Toque para comparar ou arraste para mover'
  btn('split').setAttribute('aria-pressed',dividing)
  syncEyes(l)
  align()
  view.style.cursor=dividing?'pointer':action==='pan'?'grab':'crosshair';ring.hidden=true;paintSoon()
 }
 let eye=0
 const irisPanel=document.createElement('div')
 q('.rtMode').style.gridTemplateColumns='1fr 1fr .8fr'
 q('.rtMode').after(irisPanel)
 const irisButton=button(q('.rtMode'),'Íris',()=>openEye(eye))
 const eyeRow=document.createElement('div')
 eyeRow.className='rtbar'
 irisPanel.append(eyeRow)
 const tabs=[0,1].map(n=>button(eyeRow,'Olho '+(n+1),()=>openEye(n)))
 const findEyes=button(eyeRow,'Detectar íris',async()=>{
  const ticket=request
  findEyes.textContent='Buscando…'
  try{
   const faces=detected||await Promise.race([detectPortrait(original),new Promise((_,fail)=>setTimeout(fail,15000))])
   if(ticket!==request||!dialog.open||key!=='iris')return
   detected=faces
   const span=f=>Math.hypot((f.irises[0][0][0]-f.irises[1][0][0])*w,(f.irises[0][0][1]-f.irises[1][0][1])*h)
   const face=faces.filter(f=>f.irises).sort((a,b)=>span(b)-span(a))[0]
   if(!face)throw Error()
   save()
   layer().strokes=face.irises.map(([center,...edge],slot)=>{
    const r=edge.reduce((sum,[a,b])=>sum+Math.hypot((a-center[0])*w,(b-center[1])*h),0)/4
    return {slot,radius:clamp(r/Math.min(w,h),.001,.25),points:[center,...face.protect[slot]]}
   })
   openEye(0)
  }catch{
   if(ticket===request)eyeHelp.textContent='Detecção indisponível. Toque no centro de cada íris usando Olho 1 e Olho 2.'
  }finally{findEyes.textContent='Detectar íris'}
 })
 const eyeHelp=document.createElement('small')
 irisPanel.append(eyeHelp)
 const centerEye=button(irisPanel,'Ampliar olho',()=>{
  const s=selectedEye()
  if(!s)return
  const [u,v]=s.points[0],k=Math.min(area.clientWidth/w,area.clientHeight/h)
  zoom=clamp(.22*Math.min(area.clientWidth,area.clientHeight)/(s.radius*Math.min(w,h)*k),1,16)
  x=(.5-u)*w*k*zoom;y=(.5-v)*h*k*zoom;fit()
 })
 const eyeInputs={}
 const selectedEye=()=>data.iris?.strokes.find(s=>s.slot===eye)
 function openEye(n){
  eye=n;key='iris'
  if(dividing)divide(false)
  action='iris';mask=compare=detail=tone=false
  radius=(selectedEye()?.radius??data.iris?.strokes[0]?.radius??.012)*100
  sync()
  q('.settings').scrollTop=0
 }
 for(const [id,title,min,max,step] of [['size','Raio da íris',.1,25,.05],['pupil','Proteção da pupila',10,70,1],['light','Clareamento',-50,100,1],['tint','Cor'],['colorMix','Intensidade da cor',0,100,1],['sharp','Nitidez',0,100,1]]){
  const row=document.createElement('label')
  row.innerHTML=title+'<output></output><input>'
  const input=eyeInputs[id]=row.lastChild
  input.setAttribute('aria-label',title)
  if(id==='tint'){input.type='color';input.style.height='30px'}
  else Object.assign(input,{type:'range',min,max,step})
  let editing=false
  input.onchange=input.onblur=()=>editing=false
  input.oninput=()=>{
   if(!editing){save();editing=true}
   if(id==='size'){
    radius=+input.value
    if(selectedEye())selectedEye().radius=radius/100
   }else if(id==='tint'){
    layer().tint=input.value.slice(1).match(/../g).map(v=>parseInt(v,16))
    if(!layer().colorMix)layer().colorMix=35
   }else layer()[id]=+input.value
   compare=tone=detail=mask=false
   sync()
  }
  irisPanel.append(row)
 }
 button(irisPanel,'Remover seleção deste olho',()=>{
  save();layer().strokes=layer().strokes.filter(s=>s.slot!==eye);sync()
 })
 const markers=tabs.map(()=>{
  const el=document.createElement('div')
  el.className='ring';area.append(el);return el
 })
 function alignEyes(){
  markers.forEach((el,n)=>{
   const s=data.iris?.strokes.find(item=>item.slot===n)
   el.hidden=key!=='iris'||action!=='iris'||!s||compare||dividing
   if(el.hidden)return
   const rect=view.getBoundingClientRect(),box=area.getBoundingClientRect()
   const [a,b]=s.points[0],diam=2*s.radius*Math.min(rect.width,rect.height)+'px'
   Object.assign(el.style,{width:diam,height:diam,left:rect.left-box.left+a*rect.width+'px',top:rect.top-box.top+b*rect.height+'px',opacity:n===eye?'1':'.42',borderStyle:'dashed'})
  })
 }
 function syncEyes(l){
  const active=key==='iris'
  irisButton.setAttribute('aria-pressed',active&&action==='iris')
  irisPanel.hidden=!active
  q('.brushRanges').hidden=active
  btn('erase').hidden=active
  if(!active)return
  tabs.forEach((b,n)=>b.setAttribute('aria-pressed',eye===n))
  eyeHelp.textContent='Toque ou arraste no centro da pupila. O raio é individual e os ajustes valem para os dois olhos.'
  centerEye.disabled=!selectedEye()
  if(selectedEye())radius=selectedEye().radius*100
  for(const [id,input] of Object.entries(eyeInputs)){
   if(id==='tint')input.value='#'+l.tint.map(v=>v.toString(16).padStart(2,'0')).join('')
   else {input.value=id==='size'?radius:l[id];input.previousSibling.value=input.value+'%'}
  }
  q('.ranges').hidden=q('.hint').hidden=true
  if(action==='iris')q('.work small').textContent='Íris · Olho '+(eye+1)+' · Toque para posicionar'
 }
 function activateBrush(mode='paint'){
  if(dividing)divide(false)
  action=mode
  compare=tone=detail=mask=false
  q('.rtManual').open=true
 }
 function selectBrush(id){
  if(key!==id)radius=id==='hair'?.5:id==='heal'?1.1:['eyes','teeth','white'].includes(id)?1.6:4
  key=id
  activateBrush()
  sync()
 }
 for(const [id,[name]] of Object.entries(tools)){
  button(q('.type'),name,()=>selectBrush(id)).dataset.id=id
 }
 tools.iris=['Íris',100,'Selecione a íris']
 irisButton.dataset.id='iris'
 for(const [id,label,min,max,step] of [['radius','Raio do pincel',.3,18,.1],['amount','Intensidade',0,100,1],['pores','Microtextura · poros',50,170,1],['cleanSpots','Manchas e espinhas',0,100,1],['circles','Olheiras',0,100,1],['evenTone','Uniformizar tom',0,100,1],['glow','Brilho',0,100,1],['depth','Contraste',0,100,1],['warmth','Calor',0,100,1],['grain','Grão fino',0,100,1],['soft','Suavidade da borda',1,100,1]]){
  const row=document.createElement('label');row.innerHTML=label+'<output></output><input type="range">'
  const input=controls[id]=row.lastChild;Object.assign(input,{min,max,step});input.setAttribute('aria-label',label)
  input.onpointerdown=()=>{if(id!=='radius')save()}
  input.onkeydown=e=>{if(e.key.startsWith('Arrow')&&!e.repeat&&id!=='radius')save()}
  input.oninput=()=>{if(id==='radius')radius=+input.value;else layer()[id]=+input.value
   if((id==='radius'||id==='soft')&&action==='pan')activateBrush()
   compare=false
   if(id!=='radius'&&id!=='soft')mask=tone=detail=false
   sync()
   if(id==='radius'){
    const r=view.getBoundingClientRect()
    ring.hidden=dividing
    Object.assign(ring.style,{width:2*radius*Math.min(r.width,r.height)/100+'px',height:2*radius*Math.min(r.width,r.height)/100+'px',left:'50%',top:'50%'})
   }}
  q(['radius','soft'].includes(id)?'.brushRanges':'.ranges').append(row)
 }
 for(const id of ['paint','erase','pan'])btn(id).onclick=()=>{
  if(key==='iris'&&id!=='pan'){selectBrush('skin');return}
  action=action===id?'pan':id
  compare=mask=detail=tone=false
  if(action!=='pan')activateBrush(action)
  sync()
 }
 for(const id of ['crisp','natural','glass','matte'])btn(id).onclick=()=>{
  save();key='finish';action='pan';compare=mask=tone=detail=false
  const l=layer()
  for(const k of ['professional','faces','patches','geometry','cleanSpots','circles','evenTone'])delete l[k]
  l.auto=true;l.style=id;l.amount=({crisp:68,natural:62,glass:78,matte:83})[id];l.pores=id==='glass'?108:id==='matte'?116:100
  Object.assign(l,{glow:id==='glass'?65:35,depth:55,warmth:id==='glass'?55:36,grain:id==='matte'?32:0})
  if(!l.strokes.length)l.strokes.push({points:[],radius:0})
  sync()
 }
 // Strength, pore retention and tone lift are adjusted for the current photo.
 const profiles={
  bold:['Retoque Bold','Contraste e definição',15,9,0],
  muse:['Retoque Muse','Luz suave e tom uniforme',11,-5,4],
  skin:['Retoque Skin','Textura natural e poros visíveis',2,5,0],
  glow:['Retoque Glow','Brilho suave nos pontos de luz',6,2,3],
  velvet:['Retoque Velvet','Pele uniforme e brilho reduzido',19,-8,1],
  adaptive:['Automático','Equilíbrio conforme a foto',0,0,0]
 }
 const menu=q('.rtMenu')
 for(const [id,[name,description]] of Object.entries(profiles)){
  const option=button(q('.rtStyles'),'',()=>applyProfile(id))
  option.dataset.id='profile-'+id
  option.innerHTML='<span></span><small></small>'
  option.firstChild.textContent=name;option.lastChild.textContent=description
 }
 q('.rtManual').ontoggle=()=>{if(!q('.rtManual').open&&action!=='iris')action='pan';if(dialog.open)sync()}
 async function applyProfile(id){
  const ticket=++request
  const valid=()=>ticket===request&&dialog.open&&current===photo
  if(!detected){
   detection.textContent='Localizando rosto e olhos…'
   btn('apply').disabled=true
   try{
    const result=await Promise.race([detectPortrait(original),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),18000))])
    if(valid())detected=result
   }catch{if(valid()){modelError=true;detected=[]}}
   finally{if(valid())btn('apply').disabled=false}
  }
  if(!valid())return
  const [,,strength,pores,lift]=profiles[id]
  menu.open=false
  q('.settings').scrollTop=0
  // Estimate skin brightness, fine detail and local unevenness before retouching.
  const size=Math.min(w,h),d=base.data
  const fine=cache.detail??=blurRGB(d,w,h,Math.max(1,Math.round(size*.002)))
  const low=cache.tone??=blurRGB(d,w,h,Math.max(2,Math.round(size*.012)))
  if(detected.length&&cache.contours!==detected){
   cache.contours=detected;cache.regions=portraitRegions(detected,w,h)
  }
  const regions=detected.length?cache.regions:null
  const weights=portraitMap({auto:true,style:id,strokes:[]},fine,w,h,regions)
  let count=0,light=0,texture=0,uneven=0
  for(let j=0;j<weights.length;j++){
   if(weights[j]<80)continue
   const i=4*j,k=weights[j]/255
   const y=.25*fine[i]+.65*fine[i+1]+.1*fine[i+2]
   const delta=Math.abs(y-(.25*low[i]+.65*low[i+1]+.1*low[i+2]))
   if(delta>24)continue
   count+=k;light+=y*k;uneven+=delta*k
   texture+=Math.min(18,Math.abs(y-(.25*d[i]+.65*d[i+1]+.1*d[i+2])))*k
  }
  if(count<Math.max(24,w*h*.002)){
   detection.textContent=q('.work small').textContent='Pele não identificada. Use o pincel para selecionar a área.'
   return
  }
  save();key='finish';action='pan';compare=mask=tone=detail=false
  const l=layer()
  l.auto=true;l.style=id
  l.professional=true;l.faces=detected;l.geometry=geometry
  const mode=id==='adaptive'?'adaptive':'profiles'
  cache.spots??={}
  l.patches=cache.spots[mode]??=portraitSpots(fine,weights,w,h,regions)
  l.cleanSpots=id==='skin'?74:89
  l.circles=detected.length?(id==='muse'?64:52):0
  l.evenTone=({skin:32,bold:44,muse:59,glow:48,velvet:68})[id]||45
  l.amount=Math.round(clamp(36+strength+uneven/count*5-(light/count>195?8:0),32,id==="adaptive"?72:88))
  l.pores=Math.round(clamp(119+pores-texture/count*1.15,100,130))
  l.lift=Math.round(clamp((138-light/count)*.11+lift,-7,8+lift))
  if(!l.strokes.length)l.strokes.push({points:[],radius:0})
  sync()
 }
 const [,,ow,oh]=bounds(...$('format').textContent.split(' × ').map(Number),photo.s.crop)
 const [uw,uh]=outputDimensions(ow,oh,'enlarge',false)
 const info=q('.proStatus')
 const possible=uw>ow&&uh>oh
 if(uw!==ow*2||uh!==oh*2)btn("upscale").textContent="Upscale"
 let upscale=possible&&!!photo.s.upscale
 function showUpscale(){
  btn('upscale').disabled=!possible
  btn('upscale').setAttribute('aria-pressed',upscale)
  btn('upscale').title='Melhorar definição e ampliar a prévia'
  info.textContent=possible?(upscale?'Ativo · '+uw+' × '+uh+' px · Salve em Exportar':ow+' × '+oh+' → '+uw+' × '+uh+' px'):'Limite de 6000 px atingido.'
 }
 showUpscale()
 btn('upscale').onclick=()=>{
  upscale=!upscale;compare=detail=mask=tone=false
  showUpscale();sync()
 }
 btn('tone').onclick=()=>{tone=!tone;detail=mask=false;sync()}
 btn('detail').onclick=()=>{tone=false;detail=!detail;mask=false;sync()}
 btn('pixel').onclick=()=>{zoom=view.width/w/(devicePixelRatio*Math.min(area.clientWidth/w,area.clientHeight/h));fit()}
 btn('mask').onclick=()=>{tone=detail=false;mask=!mask;compare=false;sync()}
 btn('compare').onclick=()=>{if(dividing)divide(false);action='pan';tone=detail=mask=false;compare=!compare;sync()}
 btn('undo').onclick=()=>{request++;btn('apply').disabled=false;travel(history,again)}
 btn('redo').onclick=()=>travel(again,history)
 btn('reset').onclick=()=>{save();data={};sync()}
 btn('clear').onclick=()=>{save();delete data[key];sync()}
 btn('minus').onclick=()=>{zoom=Math.max(1,zoom-1);fit()}
 btn('plus').onclick=()=>{zoom=Math.min(16,zoom+1);fit()}
 btn('fit').onclick=()=>{zoom=1;fit()}
 function point(e){
  const r=view.getBoundingClientRect(),a=area.getBoundingClientRect()
  ring.hidden=action==='pan'||compare||touches.size>1
  Object.assign(ring.style,{width:2*radius*Math.min(r.width,r.height)/100+'px',height:2*radius*Math.min(r.width,r.height)/100+'px',left:e.clientX-a.left+'px',top:e.clientY-a.top+'px'})
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
 }
 const touches=new Map()
 function magnify(next,cx,cy,dx=0,dy=0){
  const bounds=area.getBoundingClientRect()
  const ax=cx-bounds.left-bounds.width/2,ay=cy-bounds.top-bounds.height/2
  next=clamp(next,1,16)
  x=ax+(x-ax)*next/zoom+dx;y=ay+(y-ay)*next/zoom+dy
  zoom=next;fit()
 }
 function pair(){
  const [a,b]=touches.values()
  return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]
 }
 view.oncontextmenu=e=>e.preventDefault()
 view.addEventListener('wheel',e=>{
  if(touches.size||dividing||!e.deltaY)return
  e.preventDefault()
  magnify(zoom*Math.exp(clamp(-e.deltaY*(e.deltaMode?16:1)*.0025,-.6,.6)),e.clientX,e.clientY)
 },{passive:false})
 view.onpointerdown=e=>{
  if(e.button!==0||touches.size>=2)return
  if(action==="iris"){request++;btn("apply").disabled=false}
  e.preventDefault()
  if(dividing){
   if(e.isPrimary){holding=e.pointerId;view.setPointerCapture(holding);align()}
   return
  }
  view.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2){
   if(drag?.stroke){drag.layer.strokes.pop();history.pop();paintSoon()}
   drag=null;ring.hidden=true;return
  }
  drag={iris:action==='iris',id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:x,oy:y,paint:action!=='pan'&&!compare}
  if(drag.paint){drag.first=point(e);drag.layer=layer();drag.erase=action==='erase'}
 }
 function strokeAt(pt){
  if(!drag.stroke){
   save()
   drag.stroke={radius:radius/100,erase:drag.erase,points:[drag.first]}
   drag.layer.strokes.push(drag.stroke)
  }
  drag.stroke.points.push(pt);paintSoon()
 }
 view.onpointermove=e=>{
  if(dividing)return
  if(!touches.has(e.pointerId)){if(!touches.size&&action!=='pan')point(e);return}
  if(touches.size===2){
   const [a,b,d]=pair()
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const [u,v,len]=pair()
   magnify(zoom*len/d,a,b,u-a,v-b)
   return
  }
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(drag?.id!==e.pointerId)return
  if(drag.paint){const pt=point(e);if(!drag.iris)strokeAt(pt);return}
  const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy
  if(!drag.moved&&Math.hypot(dx,dy)<=7)return
  drag.moved=true;x=drag.ox+dx;y=drag.oy+dy;fit()
 }
 view.onpointerleave=()=>ring.hidden=true
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
  if(e.pointerId===holding){holding=null;align();return}
  if(!touches.delete(e.pointerId))return
  if(touches.size){
   const [id,p]=touches.entries().next().value
   drag={id,sx:p.x,sy:p.y,ox:x,oy:y,moved:true}
   return
  }
  if(e.pointerId!==drag?.id)return
  if(e.type==='pointerup'){
   if(drag.iris){
    const pt=point(e)
    if(pt.every(v=>v>=0&&v<=1)){
     save()
     const old=selectedEye()
     const lid=old&&Math.hypot((pt[0]-old.points[0][0])*w,(pt[1]-old.points[0][1])*h)<old.radius*Math.min(w,h)?old.points.slice(1):[]
     layer().strokes=layer().strokes.filter(s=>s.slot!==eye)
     layer().strokes.push({slot:eye,points:[pt,...lid],radius:radius/100})
    }
   }else if(drag.paint)strokeAt(point(e))
   else if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<=7){
    mask=detail=tone=false;compare=!compare
   }
  }
  const redraw=drag.paint||!drag.moved
  drag=null
  if(redraw)sync()
 }
 let feedbackTimer
 function commit(stay=false){
  if(photo!==current)return
  if(upscale)photo.s.upscale=true;else delete photo.s.upscale
  const layers=Object.fromEntries(Object.entries(data).filter(([,l])=>l.strokes.length))
  if(Object.keys(layers).length)photo.s.retouch=structuredClone(layers)
  else delete photo.s.retouch
  record()
  if(!stay)dialog.close()
  change();controlsAfterRetouch()
  if(stay){
   compare=detail=tone=mask=false
   if(dividing)divide(false)
   else sync()
   clearTimeout(feedbackTimer)
   btn('apply').textContent='Aplicado ✓'
   feedbackTimer=setTimeout(()=>{btn('apply').textContent='Concluir'},1300)
  }
 }
 btn('apply').onclick=()=>commit(true)
 btn('spotsPanel').onclick=()=>{
  request++;btn('apply').disabled=false
  commit(true)
  selectBrush('heal')
  btn('heal').scrollIntoView({block:'nearest'})
 }
 btn('spotsPanel').title='Aplicar e ativar o pincel de manchas'
 btn('cancel').onclick=()=>dialog.close()
 btn('return').innerHTML=returnIcon
 btn('return').title='Aplicar e voltar ao editor'
 btn('return').onclick=()=>commit()
 dialog.oncancel=e=>{e.preventDefault();commit()}
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();if(dividing)divide(false);else commit()}}
 
 const observer=new ResizeObserver(fit)
 dialog.onclose=()=>{clearTimeout(feedbackTimer);observer.disconnect();cancelAnimationFrame(frame);dialog.remove()}
 dialog.finishEditing=commit
 cloudPortrait(dialog,photo,()=>data)
 if(inline){dialog.show();if(!desktop.matches)dialog.scrollIntoView({block:'start'})}
 else dialog.showModal()
 observer.observe(area);fit();sync()
}
function controlsAfterRetouch(){controls();refreshFocus()}
// Only a deliberate, authenticated request can consume cloud credits.
function cloudPortrait(dialog,photo,layers){
 const box=document.createElement('details')
 box.className='rtCloud'
 box.innerHTML='<summary>Retoque em nuvem</summary><small role="status">Verificando disponibilidade…</small><fieldset hidden><p>Envia uma cópia JPEG ao serviço externo e usa créditos Professional. O acabamento automático local é substituído na cópia. A foto original permanece na Galeria.</p><div></div><input type="password" placeholder="Chave de acesso do estúdio" aria-label="Chave de acesso do estúdio" autocomplete="off"><button>Enviar e usar créditos</button></fieldset>'
 dialog.querySelector('.rtExtra').before(box)
 const status=box.querySelector('small'),fields=box.querySelector('fieldset'),key=box.querySelector('input'),run=box.querySelector('button')
 const labels=['Heal · Manchas','Mattifier · Brilho','Dodge Burn · Luz e sombra','Skin Tone · Tom','Portrait Volumes · Volume','Eye Vessels · Vermelhidão','Eye Brilliance · Olhos','White Teeth · Dentes']
 const checks=labels.map((title,i)=>{
  const row=document.createElement('label'),c=document.createElement('input')
  c.type='checkbox';c.checked=i<5;c.disabled=i===0
  row.append(c,title);fields.querySelector('div').append(row)
  return c
 })
 let job='',ready=false,busy=false,submission=null
 box.ontoggle=async()=>{
  if(!box.open||ready)return
  try{
   const r=await fetch('/api/retouch',{cache:'no-store'})
   ready=r.ok&&(await r.json()).enabled
   fields.hidden=!ready
   status.textContent=ready?'Escolha os módulos.':'Integração inativa. O estúdio precisa configurar o acesso à API oficial. Os estilos locais continuam disponíveis.'
  }catch{status.textContent='Serviço indisponível. Use o retoque local.'}
 }
 const call=async(operation,headers={},body)=>{
  const r=await fetch('/api/retouch',{method:'POST',body,headers:{'X-Operation':operation,'X-Studio-Access':key.value.trim(),'X-Job':job,...headers}})
  if(!r.ok)throw Error(r.status===403?'Chave de acesso do estúdio inválida.':'Falha na API. Verifique a conexão e os créditos.')
  return r
 }
 run.onclick=async()=>{
  if(!ready||busy||!key.value.trim())return status.textContent='Informe a chave do estúdio.'
  if(!job&&!submission&&!confirm('Enviar esta fotografia ao Retouch4me para processamento pago com créditos Professional?'))return
  busy=true;fields.disabled=true
  try{
   if(!job){
    await call('auth')
    if(!submission){
     status.textContent='Preparando uma cópia sem metadados…'
     const {finish,...manual}=structuredClone(layers())
     const p={...photo,s:{...photo.s,retouch:manual,upscale:false}}
     const worker=new Worker('engine.js')
     let blob
     try{blob=await render(p,worker)}finally{worker.terminate()}
     if(blob.size>4100000){
      const img=await decode(blob),c=surface(img,0)
      img.close?.()
      for(const quality of [.96,.92,.88,.84]){
       blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',quality))
       if(blob&&blob.size<=4100000)break
      }
      c.width=c.height=1
     }
     if(!blob||blob.size>4100000)throw Error('JPEG acima de 4,1 MB. Nenhuma foto foi enviada.')
     submission={blob,mask:checks.map(c=>Number(c.checked)).join(''),id:crypto.randomUUID()}
     for(const c of checks)c.disabled=true
    }
    if(!dialog.open||current!==photo)return
    status.textContent='Enviando para a nuvem…'
    const r=await call('start',{'X-Modules':submission.mask,'Idempotency-Key':submission.id,'Content-Type':'application/octet-stream'},submission.blob)
    job=(await r.json()).id;submission=null
   }
   for(let n=0;n<90&&dialog.open;n++){
    await new Promise(resolve=>setTimeout(resolve,2500))
    if(!dialog.open)return
    const result=await (await call('status')).json()
    if(['failed','error','cancelled','canceled'].includes(result.state))throw Error('O serviço não concluiu o retoque.')
    status.textContent='Retoque em nuvem · '+Math.round(result.progress)+'%'
    if(result.state!=='completed')continue
    const blob=await (await call('result')).blob()
    const bitmap=await decode(blob);bitmap.close?.()
    if(!dialog.open||current!==photo)return
    const file=new File([blob],photo.name.replace(/\.[^.]+$/,'')+'-Retoque.jpg',{type:'image/jpeg'})
    dialog.finishEditing();projectImport([item(file,file.name)])
    return
   }
   status.textContent='Confira novamente o resultado sem enviar outra foto.'
  }catch(e){status.textContent=e.message}
  finally{
   run.textContent=job?'Consultar resultado':submission?'Retomar envio':'Enviar e usar créditos'
   fields.disabled=false;busy=false
  }
 }
 dialog.addEventListener('close',()=>{key.value='';submission=null},{once:true})
}
