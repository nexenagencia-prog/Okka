'use strict'
function drawHistogram({data}){
 const g=$('hist').getContext('2d'),bins=Array.from({length:3},()=>new Uint32Array(128))
 for(let i=0;i<data.length;i+=4*Math.max(1,Math.floor(data.length/160000)))
 for(let j=0;j<3;j++)bins[j][data[i+j]>>1]++
 g.clearRect(0,0,350,44);g.globalCompositeOperation='lighter'
 bins.forEach((a,j)=>{g.fillStyle=['#ff555599','#54dd9699','#668affaa'][j]
 const max=Math.sqrt(Math.max(1,...a))
 a.forEach((n,i)=>g.fillRect(i*350/128,44,3,-42*Math.sqrt(n)/max))})
}
function bounds(w,h,o){
 if(!o)return [0,0,w,h]
 const r=o.r||w/h,W=Math.max(1,Math.round(Math.min(w,h*r)/o.zoom)),H=Math.max(1,Math.round(Math.min(h,w/r)/o.zoom))
 return [Math.round((w-W)*o.x),Math.round((h-H)*o.y),W,H]
}
function cropped(c,o){
 if(!o)return c
 const [x,y,w,h]=bounds(c.width,c.height,o),a=document.createElement('canvas')
 a.width=w;a.height=h
 const g=a.getContext('2d')
 g.translate(o.flip?w:0,o.vertical?h:0);g.scale(o.flip?-1:1,o.vertical?-1:1)
 if(!o.pitch&&!o.yaw)g.drawImage(c,x,y,w,h,0,0,w,h)
 else{
 const b=document.createElement('canvas');b.width=w;b.height=h
 const t=b.getContext('2d')
 for(let j=0;j<h;j++){
 const m=w*Math.abs(o.pitch)*(o.pitch>0?j/h:1-j/h)/200
 t.drawImage(c,x+m,y+j,w-2*m,1,0,j,w,1)}
 for(let j=0;j<w;j++){
 const m=h*Math.abs(o.yaw)*(o.yaw>0?j/w:1-j/w)/200
 g.drawImage(b,j,m,1,h-2*m,j,0,1,h)}
 }
 return a
}
function framed(img,p,size){
 const c=cropped(surface(img,p.rot,size),p.s.crop)
 return p.s.angle?surface(c,0,Infinity,p.s.angle):c
}
const past=[],future=[]
let owner,initial
function snap(p){return JSON.stringify([p.s,p.rot])}
function buttons(){ $('undo').disabled=!past.length;$('redo').disabled=!future.length }
function remember(entries){
 if(!entries.length)return
 past.push(entries);if(past.length>45)past.shift()
 future.length=0;buttons()
}
function mark(){owner=current;initial=snap(current)}
function record(){
 if(owner===current&&initial!==snap(current))remember([[current,initial]])
 mark()
}
document.addEventListener('pointerdown',mark,true)
document.addEventListener('click',()=>queueMicrotask(record),true)
document.addEventListener('pointerup',()=>queueMicrotask(record),true)
document.addEventListener('change',()=>queueMicrotask(record),true)
function redraw(){
 mark();buttons();syncFilm(true);openPhoto(index);for(const b of nearby)if(b.photo!==current)loadTile(b)
}
function travel(src,dst){
 while(src.length){
 const entries=src.pop().filter(([p])=>photos.includes(p))
 if(!entries.length)continue
 dst.push(entries.map(([p])=>[p,snap(p)]))
 for(const [p,json] of entries)[p.s,p.rot]=JSON.parse(json)
 redraw();notify(entries.length>1?'Lote atualizado':'Edição atualizada');return
 }
 buttons()
}
$('undo').onclick=()=>travel(past,future)
$('redo').onclick=()=>travel(future,past)
buttons()
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.matches('input,textarea,select'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
})
function lab(title,html){
 show(title,'<div class="lab">'+html+'</div>')
 return article.firstChild
}
function sliderLab(box,label,o,key,min,max,step,draw){
 const row=document.createElement('label')
 row.innerHTML=label+' <input type="range"><output></output>'
 const input=row.querySelector('input')
 Object.assign(input,{min,max,step,value:o[key]||0})
 row.lastChild.value=input.value
 input.oninput=()=>{o[key]=+input.value;row.lastChild.value=input.value;draw()}
 box.append(row)
}
$('cropper').onclick=async()=>{
 const p=current,box=lab('Recortar','<div class="cropSurface"><canvas></canvas><div class="cropFrame"></div></div><label>Espelhar horizontalmente<input id="flipX" type="checkbox"></label><label>Espelhar verticalmente<input id="flipY" type="checkbox"></label>')
 let src
 try{src=surface(await decode(p.file),p.rot,1440)}catch{modal.close();return notify('Não foi possível ler a imagem')}
 if(!box.isConnected||!modal.open||p!==current)return
 const W=src.width,H=src.height,area=box.firstChild,frame=area.lastChild
 area.firstChild.replaceWith(src)
 box.classList.add('cropLab')
 area.setAttribute('aria-label','Arraste os cantos e as bordas para recortar ou o centro para mover')
 const o={x:.5,y:.5,zoom:1,r:0,pitch:0,yaw:0,...p.s.crop,angle:p.s.angle||0}
 const [left,top,width,height]=bounds(W,H,o)
 let rect={x:left,y:top,w:width,h:height},ratio=0,drag=null
 const ratios=document.createElement('div')
 ratios.className='ratios';ratios.id='ratioGrid'
 ratios.setAttribute('role','group');ratios.setAttribute('aria-label','Proporção')
 box.prepend(ratios)
 const more=document.createElement('details')
 more.innerHTML='<summary>Endireitar, espelhar e ajustar perspectiva</summary><canvas></canvas>'
 const preview=more.lastChild
 function updatePreview(){
  if(!more.open)return
  const a=framed(src,{rot:0,s:{crop:o,angle:o.angle}},680)
  preview.width=a.width;preview.height=a.height
  preview.getContext('2d').drawImage(a,0,0)
 }
 function update(next){
  rect=next
  const {x,y,w,h}=rect
  o.r=ratio||w/h
  o.zoom=Math.max(1,Math.min(W,H*o.r)/w)
  o.x=W-w>.0001?clamp(x/(W-w)):.5
  o.y=H-h>.0001?clamp(y/(H-h)):.5
  draw()
 }
 function draw(){
  Object.assign(frame.style,{left:rect.x/W*100+'%',top:rect.y/H*100+'%',width:rect.w/W*100+'%',height:rect.h/H*100+'%'})
  frame.style.cursor=rect.w>=W&&rect.h>=H?'crosshair':'move'
  updatePreview()
 }
 for(const name of ['Livre','Original','1:1','1:4','3:5','4:5','5:4','9:16','16:9','3:2','2:3']){
  const b=button(ratios,name,()=>{
   for(const item of ratios.children)item.setAttribute('aria-pressed',item===b)
   if(name==='Livre'){ratio=0;return}
   const [a,d]=name.split(':').map(Number)
   ratio=name==='Original'?W/H:a/d
   const w=Math.min(W,H*ratio),h=w/ratio
   update({x:clamp(rect.x+rect.w/2-w/2,0,W-w),y:clamp(rect.y+rect.h/2-h/2,0,H-h),w,h})
  })
  b.setAttribute('aria-pressed',name==='Livre')
 }
 for(const side of ['n','e','s','w','nw','ne','sw','se']){
  const handle=document.createElement('span')
  handle.dataset.edge=side
  handle.style.cursor=side+'-resize'
  frame.append(handle)
 }
 function point(e){
  const r=area.getBoundingClientRect()
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
 }
 area.onpointerdown=e=>{
  if(drag||e.button!==0)return
  e.preventDefault()
  const start=point(e),edge=e.target.dataset.edge
  const move=!edge&&frame.contains(e.target)&&(rect.w<W||rect.h<H)
  drag={id:e.pointerId,start,edge,move,base:rect}
  area.setPointerCapture(e.pointerId)
 }
 area.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {start,edge,move,base:b}=drag,v=point(e),dx=v.x-start.x,dy=v.y-start.y
  if(move)return update({...b,x:clamp(b.x+dx,0,W-b.w),y:clamp(b.y+dy,0,H-b.h)})
  const min=Math.min(W/5,H/5,32*W/area.clientWidth)
  if(!edge&&Math.max(Math.abs(dx),Math.abs(dy))<min/3)return
  // The opposite edge stays anchored. Side handles expand around the centre
  // on the other axis when an aspect ratio is locked.
  const sx=edge?(edge.includes('w')?-1:edge.includes('e')?1:0):Math.sign(dx)||1
  const sy=edge?(edge.includes('n')?-1:edge.includes('s')?1:0):Math.sign(dy)||1
  const ax=edge?b.x+b.w*(1-sx)/2:start.x,ay=edge?b.y+b.h*(1-sy)/2:start.y
  const maxW=sx?(sx>0?W-ax:ax):2*Math.min(ax,W-ax)
  const maxH=sy?(sy>0?H-ay:ay):2*Math.min(ay,H-ay)
  if(maxW<1||maxH<1)return
  let w=(edge?b.w:0)+sx*dx,h=(edge?b.h:0)+sy*dy
  if(ratio){
   const limit=Math.min(maxW,maxH*ratio)
   const size=!sx?h*ratio:!sy?w:(w+h/ratio)/(1+1/(ratio*ratio))
   w=clamp(size,Math.min(limit,min*Math.max(1,ratio)),limit);h=w/ratio
  }else{
   w=clamp(w,Math.min(min,maxW),maxW);h=clamp(h,Math.min(min,maxH),maxH)
  }
  update({x:ax-w*(1-sx)/2,y:ay-h*(1-sy)/2,w,h})
 }
 area.onlostpointercapture=area.onpointercancel=area.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null}
 for(const [id,k] of [['flipX','flip'],['flipY','vertical']]){$(id).checked=!!o[k];$(id).onchange=()=>{o[k]=$(id).checked;updatePreview()}}
 more.append(...box.querySelectorAll('label'))
 for(const a of [['Endireitar','angle',-45,45,.1],['Vertical','pitch',-50,50,1],['Horizontal','yaw',-50,50,1]])sliderLab(more,a[0],o,...a.slice(1),updatePreview)
 more.ontoggle=()=>{area.hidden=more.open;updatePreview()}
 box.append(more)
 const actions=document.createElement('div')
 actions.className='cropActions';box.append(actions)
 button(actions,'Aplicar recorte',()=>{const {angle,...crop}=o;p.s.crop=crop;p.s.angle=angle;modal.close();openPhoto(index)},true)
 button(actions,'Restaurar',()=>{delete p.s.crop;p.s.angle=0;modal.close();openPhoto(index)})
 button(actions,'Cancelar',()=>modal.close());draw()
}
function measure(im){
 const {data:d,width:w,height:h}=im,ys=[],grid=new Float32Array(64)
 let warm=0,green=0,n=0,dp=0,clip=0,wx=0,wy=0
 for(let i=0;i<d.length;i+=4){
 const r=d[i],g=d[i+1],b=d[i+2],y=.25*r+.65*g+.1*b,x=i/4%w/w,v=Math.floor(i/4/w)/h
 ys.push(y);grid[Math.floor(v*8)*8+Math.floor(x*8)]+=y*64/w/h
 if(y<6||y>249)clip++
 if(y>35&&y<220&&Math.max(r,g,b)-Math.min(r,g,b)<55){warm+=r-b;green+=g-(r+b)/2;n++}
 if(i>=4*w&&i/4%w){
 const edge=Math.abs(g-d[i-3])+Math.abs(g-d[i-4*w+1])
 dp+=edge;wx+=edge*x;wy+=edge*v}
 }
 ys.sort((a,b)=>a-b)
 const q=f=>ys[Math.floor(ys.length*f)]
 return {mid:(q(.25)+2*q(.5)+q(.75))/4,lo:q(.08),hi:q(.92),warm:warm/(n||1),green:green/(n||1),neutral:n>ys.length*.02,clip:clip/ys.length,sharp:dp/ys.length,x:dp?wx/dp:.5,y:dp?wy/dp:.5,grid}
}
function adaptive(master,p,a,b,opts){
 const s=structuredClone(master.s)
 for(const key of ['angle','crop','spots','radial','gradient','brush','skyMask','portrait','zones','retouch','upscale'])s[key]=p.s[key]
 const add=(k,v)=>s[k]=clamp(Math.round(s[k]+v),-100,100)
 if(opts.light){
 const delta=a.mid-b.mid
 add('exposure',clamp(Math.log2((a.mid+42)/(b.mid+42))*55,-55,55))
 add('shadow',clamp((a.lo-b.lo-delta*.24)*.54,-28,28))
 add('high',clamp((a.hi-b.hi-delta*.4)*.7,-35,35))
 add('contrast',clamp(((a.hi-a.lo)-(b.hi-b.lo))*.12,-12,12))
 }
 if(opts.wb&&a.neutral&&b.neutral){
 add('temp',clamp((a.warm-b.warm)*.42,-17,17))
 add('tint',clamp((b.green-a.green)*.7,-14,14))}
 if(opts.skin)s.protect=true
 if(opts.crop&&!s.retouch&&!s.crop&&!s.spots?.length&&!s.skyMask&&!s.gradient&&!s.radial&&!s.brush)
 s.crop={r:master.s.crop?.r||0,x:clamp(.5+(b.x-a.x)*2),y:clamp(.5+(b.y-a.y)*2),zoom:1.045}
 return s
}
let review=[]
async function analyze(apply,opts={}){
 const list=photos,master=current,box=lab(apply?'Sincronizando o ensaio':'Seleção de fotos','<progress></progress><p></p>')
 const progress=box.firstChild,msg=box.lastChild,queue=[],issues=[],prior=[]
 progress.max=list.length
 button(box,'Cancelar',()=>modal.close())
 let target
 for(const p of [master,...list.filter(p=>p!==master)]){
 if(!modal.open||!box.isConnected||photos!==list||master!==current)return
 msg.textContent=(progress.value+1)+' de '+list.length+' · '+p.name
 try{
 const c=framed(await decode(p.file),p,192),m=measure(pixels(c)),flags=[]
 if(p===master)target=m
 if(m.clip>.16||m.mid<35||m.mid>220)flags.push('Exposição')
 if(m.sharp<5)flags.push('Pouco detalhe')
 if(prior.some(g=>g.reduce((v,t,i)=>v+Math.abs(t-m.grid[i]),0)<170))flags.push('Possível duplicata')
 prior.push(m.grid)
 if(flags.length)issues.push([p,flags.join(' · ')])
 if(apply&&p!==master)queue.push([p,adaptive(master,p,target,m,opts)])
 }catch{if(p===master&&apply){modal.close();return notify('Erro ao ler a foto mestre')}issues.push([p,'Falha de leitura'])}
 progress.value++
 }
 if(!modal.open||!box.isConnected||photos!==list||master!==current)return
 review=issues
 if(apply){
 remember(queue.map(([p])=>[p,snap(p)]))
 for(const [p,s] of queue)p.s=s
 for(const b of nearby)loadTile(b)
 scheduleSave();syncFilm(true);mark()
 }
 if(!issues.length){modal.close();return notify(apply?'Ajustes aplicados às demais fotos':'Nenhum alerta de qualidade')}
 reviewPhotos(apply?'Foto mestre preservada · '+queue.length+' ajustadas':'Seleção')
}
function reviewPhotos(title){
 const box=lab(title,'<p>Confira estas imagens antes de exportar. Nenhuma foi excluída.</p>')
 for(const [p,reason] of review)if(photos.includes(p))button(box,p.name+' · '+reason,()=>{modal.close();openPhoto(photos.indexOf(p))})
 button(box,'Concluir',()=>modal.close(),true)
}
$('apply').onclick=()=>{
 if(photos.length<2)return notify('Importe duas ou mais fotografias.')
 const box=lab('Aplicar em todas as fotografias','<p></p>')
 box.firstChild.textContent=current.name+' será a foto mestre. Os ajustes globais das outras '+(photos.length-1)+' fotos serão substituídos. Você pode desfazer o lote.'
 const opts={}
 for(const [key,name] of Object.entries({light:'Adaptar exposição, sombras e realces',wb:'Equilibrar temperatura e matiz',skin:'Proteger tons de pele',crop:'Reenquadrar por contraste onde não há recorte'})){
 const l=document.createElement('label');l.textContent=name;const i=document.createElement('input');i.type='checkbox';opts[key]=i.checked=key!=='crop';i.onchange=()=>opts[key]=i.checked;l.append(i);box.append(l)}
 button(box,'Aplicar em todas as fotografias',()=>analyze(true,opts),true)
 button(box,'Cancelar',()=>modal.close())
}
function resetStudio(){past.length=future.length=0;review=[];buttons()}
function styleKeys(){return Object.values(groups).flatMap(Object.keys).filter(k=>k!=='mix')}
function train(){
 const data=JSON.parse(localStorage.neoLearn||'{"count":0,"values":{}}')
 data.count++
 for(const k of styleKeys())data.values[k]=(data.values[k]||0)+(current.s[k]-(data.values[k]||0))/data.count
 localStorage.neoLearn=JSON.stringify(data)
 notify('Perfil atualizado com '+data.count+' exemplos')
}
function command(text){
 const phrase=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const found={}
 for(const part of phrase.split(/,| e |\./)){
 const amount=Number(part.match(/\d+/)?.[0]||12)
 for(const [key,re] of Object.entries({temp:/quente|fri[ao]|temperatura|aquec/,light:/clarear|clara|escure|luz|luminosidade/,contrast:/contraste/,shadow:/sombras/,high:/realces/,exposure:/exposicao/,sat:/satura|colorid/,sharp:/nitidez/,vignette:/vinheta/})){
 if(re.test(part))found[key]=clamp(current.s[key]+amount*(/menos|suave|reduz|diminu|baix|escure|fri[ao]|tirar|dessatur|-[0-9]/.test(part)?-1:1),-100,100)
 }}
 if(!Object.keys(found).length)return false
 Object.assign(current.s,found);controls();change();return true
}
$('pro').onclick=()=>{
 const box=lab('Estúdio','<strong>Comandos rápidos</strong><input type="text" placeholder="Mais contraste e menos saturação" maxlength="220"><small>Use luz, exposição, contraste, sombras, realces, temperatura, saturação, nitidez ou vinheta. Exemplo: mais luz 15.</small>')
 const field=box.querySelector('input')
 const go=button(box,'Ajustar foto',()=>{if(command(field.value))modal.close();else field.nextSibling.textContent='Use um ajuste como “mais exposição 10” ou “menos sombras”.'},true)
 field.onkeydown=e=>{if(e.key==='Enter')go.click()}
 const Voice=window.SpeechRecognition||window.webkitSpeechRecognition
 if(Voice)button(box,'Ditar comando pelo navegador',()=>{
 const v=new Voice();v.lang='pt-BR';v.onresult=e=>field.value=e.results[0][0].transcript;v.onerror=()=>field.nextSibling.textContent='Ditado indisponível. Digite o comando.';v.start()
 modal.addEventListener('close',()=>v.abort(),{once:true})})
 button(box,'Retouch Pro',()=>{modal.close();openRetouch()})
 button(box,'Luz, pele e máscaras',portraitTools)
 button(box,'Remover manchas e pequenos objetos',()=>{modal.close();focusMode(true,'heal')})
 button(box,'Selecionar fotos para revisão',()=>analyze(false))
 if(review.length)button(box,'Ver última revisão',()=>reviewPhotos('Revisão'))
 const d=document.createElement('details');d.innerHTML='<summary>Style DNA · perfil local</summary><p>Aprenda com a média dos ajustes manuais de luz, cor e detalhe. Presets e máscaras ficam separados.</p>';box.append(d)
 button(d,'Aprender com esta edição',()=>{try{train();modal.close()}catch{notify('Espaço local indisponível')}})
 button(d,'Usar meu perfil',()=>{
 const data=JSON.parse(localStorage.neoLearn||'null')
 if(!data){d.querySelector('p').textContent='Primeiro adicione uma edição ao perfil.';return}
 for(const k of styleKeys())current.s[k]=Math.round(data.values[k])
 controls();change();modal.close()})
 button(d,'Esquecer exemplos',()=>{localStorage.removeItem('neoLearn');modal.close()})
 button(box,'Voltar',()=>modal.close())
}
function portraitTools(){
 if(!pic)return
 const box=lab('Luz, pele e máscaras','<canvas></canvas><small>Toque no rosto ou na região que deseja iluminar. Ajuste cada área separadamente.</small><select aria-label="Área de luz"></select><div id="region"></div><label>Proteger tons de pele<input type="checkbox"></label>')
 const c=box.firstChild,sel=box.querySelector('select'),protect=box.querySelector('input'),draft=structuredClone(current.s)
 draft.portrait??={};draft.zones??=[];protect.checked=!!draft.protect
 const src=document.createElement('canvas');src.width=pic.width;src.height=pic.height;src.getContext('2d').putImageData(pic,0,0)
 const mini=surface(src,0,460);c.width=mini.width;c.height=mini.height
 function draw(){
 const g=c.getContext('2d');g.putImageData(grade(pixels(mini),draft,styles[draft.preset],ev),0,0)
 const z=draft.zones[sel.selectedIndex]
 if(z){g.strokeStyle='white';g.setLineDash([3,4]);g.beginPath();g.ellipse(z.x*c.width,z.y*c.height,z.rx*c.width,z.ry*c.height,0,0,7);g.stroke()}
 }
 function zones(n){
 sel.replaceChildren(...draft.zones.map((_,i)=>new Option('Área '+(i+1),i)))
 sel.hidden=!draft.zones.length;sel.selectedIndex=n
 const r=$('region'),z=draft.zones[n];r.replaceChildren()
 if(z){sliderLab(r,'Luz',z,'power',-100,100,1,draw)
 for(const [k,l] of [['rx','Largura'],['ry','Altura']])sliderLab(r,l,z,k,.01,.8,.01,draw)
 button(r,'Excluir área',()=>{draft.zones.splice(n,1);zones(0)})}
 draw()
 }
 sel.onchange=()=>zones(sel.selectedIndex)
 c.onclick=e=>{draft.zones.push({x:e.offsetX/c.clientWidth,y:e.offsetY/c.clientHeight,rx:.14,ry:.16,power:20});zones(draft.zones.length-1)}
 if(window.FaceDetector)button(box,'Localizar rostos',async e=>{
 try{const faces=await new FaceDetector().detect(mini)
 for(const {boundingBox:b} of faces)draft.zones.push({x:(b.x+b.width/2)/c.width,y:(b.y+b.height/2)/c.height,rx:b.width/c.width*.6,ry:b.height/c.height*.6,power:0})
 if(box.isConnected)zones(0)
 if(!faces.length)box.querySelector('small').textContent='Nenhum rosto encontrado. Toque para indicar a área.'}
 catch{box.querySelector('small').textContent='Detecção indisponível. Toque para marcar o rosto.'}})
 protect.onchange=()=>{draft.protect=protect.checked;draw()}
 for(const [k,l,m] of [['even','Uniformizar pele',0],['shine','Reduzir brilho',0],['face','Luz na pele',-100],['sky','Azuis do céu',-100],['direction','Luz lateral',-100],['noise','Reduzir ruído',0]])sliderLab(box,l,draft.portrait,k,m,100,1,draw)
 button(box,'Aplicar',()=>{current.s=draft;controls();change();modal.close()},true)
 button(box,'Cancelar',()=>modal.close());zones(0)
}
