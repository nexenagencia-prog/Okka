'use strict'
const tonalGraph=(()=>{
 const hist=$('hist'),g=hist.getContext('2d')
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 for(const [id,path] of Object.entries({
  undo:'M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m6-6H9a6 6 0 0 0-6 6v2',
  cropper:'M6 3v13q0 2 2 2h13M3 6h13q2 0 2 2v13',
  pro:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
 })){
  const b=$(id)
  b.innerHTML=icon(path)+(id==='undo'||id==='redo'?'':b.textContent)
 }
 const card=document.createElement('button')
 card.type='button';card.id='toneChart'
 card.innerHTML='<span class="toneHead"><span>Luminosidade média</span><span class="toneMode">RGB '+icon('M4 12h16m-6-6 6 6-6 6')+'</span></span><span class="toneValue"><span>—</span><small>%</small></span>'
 hist.before(card);card.append(hist)
 hist.setAttribute('aria-hidden','true')
 card.insertAdjacentHTML('beforeend','<span class="toneAxis"><span>0</span><span>64</span><span>128</span><span>192</span><span>255</span></span>')
 const label=card.querySelector('.toneHead>span'),val=card.querySelector('.toneValue span'),mode=card.querySelector('.toneMode')
 let rgb=false,mean=0,ready=false
 const bins=Array.from({length:4},()=>new Uint32Array(128))
 function plot(){
  const w=hist.clientWidth,h=hist.clientHeight
  if(!w||!h)return
  const scale=Math.max(2,Math.min(3,window.devicePixelRatio||1))
  if(hist.width!==Math.round(w*scale)||hist.height!==Math.round(h*scale)){
   hist.width=Math.round(w*scale);hist.height=Math.round(h*scale)
  }
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h)
  if(!ready)return
  const base=h-10
  g.lineWidth=.65;g.strokeStyle='#ffffff36';g.setLineDash([3,5])
  g.beginPath();g.moveTo(0,base*.56);g.lineTo(w,base*.56);g.stroke();g.setLineDash([])
  for(let i=0;i<=32;i++){
   g.fillStyle=i%4?'#ffffff38':'#ffffff75'
   g.fillRect(1+(w-3)*i/32,h-1,.85,i%4?-3:-6)
  }
  const mark=1+(w-2)*mean/255
  const heightOf=rgb?Math.log1p:Math.sqrt
  const peak=heightOf(rgb?Math.max(1,...bins[1],...bins[2],...bins[3]):Math.max(1,...bins[0]))
  for(const k of rgb?[1,2,3]:[0]){
   const color=['#f2f4f6','#fb838c','#70ecab','#80b9ff'][k]
   const y=i=>base-(base-4)*heightOf(bins[k][i])/peak
   g.beginPath();g.moveTo(1,y(0))
   for(let i=1;i<128;i++)g.lineTo(1+(w-2)*i/127,y(i))
   g.strokeStyle=color;g.lineWidth=rgb ? .95 : 1.15;g.stroke()
   g.lineTo(w-1,base);g.lineTo(1,base);g.closePath()
   const fill=g.createLinearGradient(0,0,0,base)
   fill.addColorStop(0,color+'35');fill.addColorStop(1,color+'02')
   g.fillStyle=fill;g.fill()
   if(!rgb){
    const i=Math.min(126,Math.floor(mean*127/255)),v=y(i)+(y(i+1)-y(i))*(mean*127/255-i)
    g.fillStyle='#74f4ac';g.fillRect(mark-.5,v,1,base-v+4)
    g.beginPath();g.arc(mark,v,3,0,Math.PI*2);g.fill()
    g.beginPath();g.roundRect(mark-5,h-7,10,4,2);g.fill()
   }
  }
 }
 function describe(){
  label.textContent=rgb?'Histograma RGB':'Luminosidade média'
  mode.firstChild.nodeValue=rgb?'Luz ':'RGB '
  val.textContent=ready?(100*mean/255).toFixed(1).replace('.',','):'—'
  card.title=rgb?'Mostrar luminosidade média':'Mostrar histograma RGB'
  card.setAttribute('aria-label',(rgb?'Histograma RGB. ':'')+'Luminosidade média '+val.textContent+'%. '+card.title)
 }
 card.onclick=()=>{rgb=!rgb;describe();plot()}
 describe()
 new ResizeObserver(plot).observe(hist)
 return data=>{
  for(const a of bins)a.fill(0)
  let sum=0,n=0
  const step=4*Math.max(1,Math.floor(data.length/160000))
  for(let i=0;i<data.length;i+=step){
   if(!data[i+3])continue
   const r=data[i],green=data[i+1],b=data[i+2],l=.2126*r+.7152*green+.0722*b
   bins[0][l>>1]++;bins[1][r>>1]++;bins[2][green>>1]++;bins[3][b>>1]++
   sum+=l;n++
  }
  ready=n>0;mean=n?sum/n:0;describe();plot()
 }
})()
function drawHistogram({data}){tonalGraph(data)}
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
 const p=current,box=lab('Recortar','<canvas></canvas><select aria-label="Proporção"></select><div class="pair2"><input id="cw" type="number" min="1" placeholder="Largura"><input id="ch" type="number" min="1" placeholder="Altura"></div><label>Espelhar horizontalmente<input id="flipX" type="checkbox"></label><label>Espelhar verticalmente<input id="flipY" type="checkbox"></label>')
 let src
 try{src=surface(await decode(p.file),p.rot,680)}catch{modal.close();return notify('Não foi possível ler a imagem')}
 if(!box.isConnected||!modal.open)return
 const dest=box.firstChild,sel=box.querySelector('select'),o={x:.5,y:.5,zoom:1,r:0,pitch:0,yaw:0,...p.s.crop,angle:p.s.angle||0}
 for(const name of ['Original','1:1','1:4','3:5','4:5','9:16','16:9','3:2','2:3','Livre']){
 const [a,b]=name.split(':').map(Number)
 sel.add(new Option(name,name==='Livre'?-1:a/b||0))}
 sel.value=String(o.r);if(!sel.value)sel.value='-1'
 box.classList.add('cropLab')
 const ratios=document.createElement('div')
 ratios.className='ratios'
 ratios.id='ratioGrid'
 ratios.setAttribute('role','group')
 ratios.setAttribute('aria-label','Proporção')
 sel.hidden=true
 for(const opt of sel.options){
  button(ratios,opt.text,()=>{sel.value=opt.value;sel.onchange()})
 }
 box.prepend(ratios)
 function draw(){
 for(const [i,b] of Array.from(ratios.children).entries())b.setAttribute('aria-pressed',i===sel.selectedIndex)
 $('cw').parentElement.hidden=sel.value!='-1'
 $('cw').parentElement.style.display=sel.value=='-1'?'flex':'none'
 const a=framed(src,{rot:0,s:{crop:o,angle:o.angle}},680)
 dest.width=a.width;dest.height=a.height
 const g=dest.getContext('2d');g.drawImage(a,0,0);g.fillStyle='#ffffff88'
 for(const k of [1/3,2/3]){g.fillRect(k*a.width,0,1,a.height);g.fillRect(0,k*a.height,a.width,1)}
 }
 $('cw').value=Math.round((o.r||src.width/src.height)*1000);$('ch').value=1000
 sel.onchange=$('cw').oninput=$('ch').oninput=()=>{o.r=+sel.value<0?clamp(+$('cw').value/(+$('ch').value||1),.05,20):+sel.value;draw()}
 for(const [id,k] of [['flipX','flip'],['flipY','vertical']]){$(id).checked=!!o[k];$(id).onchange=()=>{o[k]=$(id).checked;draw()}}
 dest.onpointerdown=e=>{dest.setPointerCapture(e.pointerId)}
 dest.onpointermove=e=>{if(dest.hasPointerCapture(e.pointerId)){
 const [,,w,h]=bounds(src.width,src.height,o)
 o.x=clamp(o.x-e.movementX/dest.clientWidth*w/Math.max(1,src.width-w))
 o.y=clamp(o.y-e.movementY/dest.clientHeight*h/Math.max(1,src.height-h));draw()}}
 for(const a of [['Zoom','zoom',1,5,.01],['Endireitar','angle',-45,45,.1],['Vertical','pitch',-50,50,1],['Horizontal','yaw',-50,50,1]])sliderLab(box,a[0],o,...a.slice(1),draw)
 const more=document.createElement('details')
 more.innerHTML='<summary>Endireitar, espelhar e ajustar perspectiva</summary>'
 const rows=[...box.querySelectorAll('label')]
 const zoom=rows.splice(2,1)[0]
 more.append(...rows)
 box.append(zoom,more)
 const actions=document.createElement('div')
 actions.className='cropActions'
 box.append(actions)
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
