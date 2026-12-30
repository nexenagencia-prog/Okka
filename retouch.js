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
 dialog.innerHTML='<header><button data-id="return" class="returnArrow" aria-label="Voltar ao editor"></button><strong>Retouch PRO</strong><button data-id="undo" aria-label="Desfazer retoque">↶</button><button data-id="redo" aria-label="Refazer retoque">↷</button><button data-id="compare">Antes</button><button data-id="split" aria-label="Antes e depois com divisória">Antes / Depois</button><button data-id="minus" aria-label="Reduzir zoom">−</button><button data-id="fit">1×</button><button data-id="plus" aria-label="Ampliar">+</button></header><div class="body"><div class="work"><canvas></canvas><div class="rtDivider" role="slider" tabindex="0" aria-label="Divisória antes e depois" aria-valuemin="0" aria-valuemax="100" hidden></div><div class="ring" hidden></div><small>Pinte sobre a foto para retocar</small></div><div class="settings"><details class="rtMenu"><summary>Aplicar retoque</summary><div class="rtStyles"></div></details><div class="rtActive" role="status"></div><div class="ranges"></div><details class="rtManual"><summary>Pincéis e máscara</summary><div class="type"></div><div class="rtbar"><button data-id="paint">Pincel</button><button data-id="erase">Borracha</button><button data-id="pan">Mover</button><button data-id="mask">Máscara</button></div><div class="brushRanges"></div></details><details class="rtCheck"><summary>Ver detalhes</summary><div class="inspect"><button data-id="detail">Ver textura</button><button data-id="tone">Ver tons</button><button data-id="pixel">Prévia 1:1</button></div></details><details class="rtExtra"><summary>Outros estilos</summary><div class="beauty"><button data-id="crisp">Crisp &amp; Shine</button><button data-id="natural">Pele natural</button></div><div class="proChoices"><button data-id="glass">Glass Skin</button><button data-id="matte">Editorial Matte</button></div></details><div class="proTools"><button data-id="upscale">Upscale 2×</button></div><small class="proStatus"></small><small class="hint"></small><div class="rtbar"><button data-id="clear">Limpar área</button><button data-id="reset">Zerar retoque</button></div></div></div><footer><button data-id="spotsPanel">Aplicar e tratar manchas</button><button data-id="cancel">Cancelar</button><button class="primary" data-id="apply">Concluir</button></footer>'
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
 let data=structuredClone(photo.s.retouch||{}),key=data.finish?.style?'finish':'skin',action='paint',radius=4,mask=false,compare=false,zoom=1,x=0,y=0,drag=null,frame=0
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
  original.hidden=bar.hidden=!dividing
  if(!dividing)return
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
  dividing=on;compare=false;sliding=holding=null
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
  if(dividing&&e.target.closest('.type button,.rtbar button,.inspect button:not([data-id="pixel"])'))divide(false)
 },true)
 const layer=()=>data[key]??={amount:tools[key][1],soft:70,strokes:[]}
 function save(){history.push(JSON.stringify(data));if(history.length>35)history.shift();again.length=0}
 function travel(a,b){if(!a.length)return;b.push(JSON.stringify(data));data=JSON.parse(a.pop());sync()}
 function renderRetouch(){
  frame=0
  const enlarged=upscale&&!compare&&(dividing||(!detail&&!tone&&!mask))
  const scale=enlarged?Math.min(uw/ow,2880/Math.max(w,h)):1
  if(view.width!==Math.round(w*scale)||view.height!==Math.round(h*scale)){view.width=Math.round(w*scale);view.height=Math.round(h*scale)}
  if(compare&&!detail&&!tone){g.putImageData(base,0,0);return}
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
  q('.work small').textContent=!data.finish?.auto&&!q('.rtManual').open&&!l.strokes.length&&!compare?'Escolha um estilo em Aplicar retoque':compare?'Antes do retoque':action==='pan'?'Arraste a imagem ampliada':key==='finish'&&l.auto?'Ajuste a intensidade ou refine a máscara':tools[key][0]+' · '+(action==='erase'?'Apague o efeito':l.strokes.length?'Intensidade '+l.amount+'%':'Pinte sobre a foto')
  btn('split').setAttribute('aria-pressed',dividing)
  align()
  view.style.cursor=dividing?'pointer':action==='pan'?'grab':'crosshair';ring.hidden=true;paintSoon()
 }
 for(const [id,[name]] of Object.entries(tools)){
  const b=button(q('.type'),name,()=>{key=id;radius=id==='hair'?.5:id==='heal'?1.1:id==='eyes'||id==='teeth'||id==='white'?1.6:4;action='paint';compare=tone=detail=mask=false;sync()});b.dataset.id=id
 }
 for(const [id,label,min,max,step] of [['radius','Raio do pincel',.3,18,.1],['amount','Intensidade',0,100,1],['pores','Microtextura · poros',50,170,1],['cleanSpots','Manchas e espinhas',0,100,1],['circles','Olheiras',0,100,1],['evenTone','Uniformizar tom',0,100,1],['glow','Brilho',0,100,1],['depth','Contraste',0,100,1],['warmth','Calor',0,100,1],['grain','Grão fino',0,100,1],['soft','Suavidade da borda',1,100,1]]){
  const row=document.createElement('label');row.innerHTML=label+'<output></output><input type="range">'
  const input=controls[id]=row.lastChild;Object.assign(input,{min,max,step});input.setAttribute('aria-label',label)
  input.onpointerdown=()=>{if(id!=='radius')save()}
  input.onkeydown=e=>{if(e.key.startsWith('Arrow')&&!e.repeat&&id!=='radius')save()}
  input.oninput=()=>{if(id==='radius')radius=+input.value;else layer()[id]=+input.value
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
 for(const id of ['paint','erase','pan'])btn(id).onclick=()=>{action=id;compare=false;if(id==='pan'&&zoom===1){zoom=2;fit()}sync()}
 for(const id of ['crisp','natural','glass','matte'])btn(id).onclick=()=>{
  save();key='finish';action='paint';compare=mask=tone=detail=false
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
 q('.rtManual').ontoggle=()=>{if(dialog.open)sync()}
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
  const regions=detected.length?portraitRegions(detected,w,h):null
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
  save();key='finish';action='paint';compare=mask=tone=detail=false
  const l=layer()
  l.auto=true;l.style=id
  l.professional=true;l.faces=detected;l.geometry=geometry
  l.patches=portraitSpots(fine,weights,w,h,regions)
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
 btn('compare').onclick=()=>{if(dividing)divide(false);compare=!compare;sync()}
 btn('undo').onclick=()=>{request++;btn('apply').disabled=false;travel(history,again)}
 btn('redo').onclick=()=>travel(again,history)
 btn('reset').onclick=()=>{save();data={};sync()}
 btn('clear').onclick=()=>{save();delete data[key];sync()}
 btn('minus').onclick=()=>{zoom=Math.max(1,zoom-1);fit()}
 btn('plus').onclick=()=>{zoom=Math.min(8,zoom+1);fit()}
 btn('fit').onclick=()=>{zoom=1;fit()}
 function point(e){
  const r=view.getBoundingClientRect(),a=area.getBoundingClientRect()
  ring.hidden=action==='pan'||compare
  Object.assign(ring.style,{width:2*radius*Math.min(r.width,r.height)/100+'px',height:2*radius*Math.min(r.width,r.height)/100+'px',left:e.clientX-a.left+'px',top:e.clientY-a.top+'px'})
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
 }
 view.onpointerdown=e=>{
  if(drag||e.button!==0)return
  if(!e.isPrimary)return
  if(compare){compare=false;sync();return}
  if(dividing){
   e.preventDefault();holding=e.pointerId;view.setPointerCapture(holding);align();return
  }
  e.preventDefault()
  view.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y}
  if(action==='pan')return
  save();drag.stroke={radius:radius/100,erase:action==='erase',points:[point(e)]}
  layer().strokes.push(drag.stroke);paintSoon()
 }
 view.onpointermove=e=>{
  if(dividing)return
  const pt=point(e)
  if(drag?.id!==e.pointerId)return
  if(!drag.stroke){x=e.clientX-drag.x;y=e.clientY-drag.y;fit();return}
  drag.stroke.points.push(pt);paintSoon()
 }
 view.onpointerleave=()=>ring.hidden=true
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
  if(e.pointerId===holding){holding=null;align();return}
  if(e.pointerId!==drag?.id)return
  if(e.type==='pointerup'&&drag.stroke)drag.stroke.points.push(point(e))
  drag=null;sync()
 }
 function commit(){
  if(photo!==current)return
  if(upscale)photo.s.upscale=true;else delete photo.s.upscale
  const layers=Object.fromEntries(Object.entries(data).filter(([,l])=>l.strokes.length))
  if(Object.keys(layers).length)photo.s.retouch=layers
  else delete photo.s.retouch
  record();dialog.close();change();controlsAfterRetouch()
 }
 btn('apply').onclick=commit
 btn('spotsPanel').onclick=()=>{commit();focusMode(true,'skin')}
 btn('spotsPanel').title='Aplicar e abrir tratamento de pele e remoção de manchas'
 btn('cancel').onclick=()=>dialog.close()
 btn('return').innerHTML=returnIcon
 btn('return').title='Aplicar e voltar ao editor'
 btn('return').onclick=commit
 dialog.oncancel=e=>{e.preventDefault();commit()}
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();if(dividing)divide(false);else commit()}}
 
 const observer=new ResizeObserver(fit)
 dialog.onclose=()=>{observer.disconnect();cancelAnimationFrame(frame);dialog.remove()}
 dialog.finishEditing=commit
 if(inline){dialog.show();if(!desktop.matches)dialog.scrollIntoView({block:'start'})}
 else dialog.showModal()
 observer.observe(area);fit();sync()
}
function controlsAfterRetouch(){controls();refreshFocus()}
