const $=id=>document.getElementById(id),stage=$('stage'),modal=$('modal'),article=modal.querySelector('article'),canvas=$('preview'),ctx=canvas.getContext('2d')
const paths={
plus:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5L5 19',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.2',
reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M19 5l-1.4 1.4',
copy:'M9 9h12v12H9zM5 15H3V3h12v2',save:'M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
compare:'M12 2v20M9 5H5q-2 0-2 2v10q0 2 2 2h4M15 5h4q2 0 2 2v10q0 2-2 2h-4',
expand:'M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6',zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
arrow:'M4 12h16m-6-6 6 6-6 6',photo:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M3 16l5-5 5 5 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',rotate:'M4 8V3m0 5h5M4 8a9 9 0 1 1 0 9M9 10h6v6H9z',star:'M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'}
function button(parent,name,fn,on=false){let b=document.createElement('button');b.textContent=name;b.onclick=fn;if(on)b.className='on';parent.append(b);return b}
function icons(){document.querySelectorAll('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[b.dataset.i]+'"/></svg>');b.removeAttribute('data-i')})}
function show(title,html=''){modal.querySelector('h2').textContent=title;article.innerHTML=html;modal.showModal()}
let timer
function notify(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').style.display='block';timer=setTimeout(()=>$('toast').style.display='none',3300)}
const groups={Luz:{exposure:'Exposição',light:'Luminosidade',contrast:'Contraste',high:'Realces',shadow:'Sombras'},Cor:{temp:'Temperatura',tint:'Matiz',sat:'Saturação',vib:'Vibração'},Detalhe:{sharp:'Nitidez',vignette:'Vinheta',mix:'Intensidade do preset'}}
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
 g.scale(scale,scale);g.rotate(rot*Math.PI/2+rad);g.drawImage(img,-w*r/2,-h*r/2,w*r,h*r);g.resetTransform();img.close?.();return c
}
function pixels(c){return c.getContext('2d').getImageData(0,0,c.width,c.height)}
const names={'1B':'Ember','1C':'Slate'}
const labelFor=n=>Object.hasOwn(names,n)?names[n]:n
let held=null,edited=null
function release(e){
 if(held===null||(e?.pointerId!=null&&e.pointerId!==held))return
 held=null;before=false;paint()
}
canvas.title='Mantenha pressionado para ver o original'
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!pic||!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 held=e.pointerId;before=true;paint()
}
for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release)
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
async function openPhoto(n){
 held=null;edited=null;gesture=guideLine=null
 index=n;current=photos[n];scheduleSave();let p=current,id=++seq;pic=null;before=false
 stage.classList.remove('zoomed');stage.classList.toggle('demo',typeof p.file==='string')
 $('filename').textContent=p.name;$('pos').textContent=(n+1)+' / '+photos.length;$('count').textContent=photos.length.toLocaleString('pt-BR');$('format').textContent='…';ctx.clearRect(0,0,canvas.width,canvas.height);controls();gallery();syncFilm();refreshFocus();drawGuides()
 try{let img=await decode(p.file);if(seq!==id){img.close?.();return}
 $('format').textContent=(p.rot%2?img.height+' × '+img.width:img.width+' × '+img.height)
 let c=surface(img,p.rot,1440);canvas.width=c.width;canvas.height=c.height;setBase(c);paint();refreshFocus()
 }catch{$('format').textContent='Formato incompatível';notify('Tente uma foto JPEG, PNG ou WebP.')}
}
function paint(){
 $('look').textContent=before?'Antes':labelFor(current.s.preset);$('compare').classList.toggle('on',before)
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
 if(!pic)return
 let s=current.s
 if(!before&&!edited)edited=grade(new ImageData(pic.data.slice(),pic.width,pic.height),s,styles[s.preset],ev)
 ctx.putImageData(before?originalPixels:edited,0,0);if(!before)film.live(current,canvas);drawGuides()
 })}
function change(){scheduleSave();edited=null;before=held!==null;paint()}
function setStyle(n){current.s.preset=n;current.s.mix=100;controls();change();refreshFocus()}
function controls(){
 renderPresets()
 $('auto').setAttribute('role','switch');$('auto').setAttribute('aria-checked',current.s.auto)
 $('tabs').replaceChildren();Object.keys(groups).forEach(n=>button($('tabs'),n,()=>{tab=n;controls()},tab===n))
 $('sliders').replaceChildren()
 for(let [k,title] of Object.entries(groups[tab])){
 let l=document.createElement('label');l.innerHTML='<span class="row">'+title+'<output></output></span><input type="range" aria-label="'+title+'">'
 let input=l.lastChild;input.min=['mix','sharp','vignette'].includes(k)?0:-100;input.max=100;input.value=current.s[k]
 function update(){let v=+input.value;l.querySelector('output').value=k==='exposure'?(v/50).toFixed(2)+' EV':v+(k==='mix'?'%':'');input.style.setProperty('--p',(v-input.min)/(100-input.min)*100+'%')}
 input.oninput=()=>{current.s[k]=+input.value;update();change()};input.ondblclick=()=>{input.value=clean()[k];input.oninput()};update();$('sliders').append(l)
 }}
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
function gallery(){
 queue=[];$('tiles').replaceChildren()
 for(let j=1;j<=4;j++)if(j<photos.length)tile($('tiles'),(index+j)%photos.length);else{let b=button($('tiles'),'',importFiles);b.dataset.i='plus';b.title='Importar foto'}
 document.querySelectorAll('#stack img').forEach((im,j)=>thumb(photos[(j+[3,1,4][j])%photos.length],im));icons()
}
function collection(){
 let start=Math.floor(index/24)*24
 show('Coleção','<div class="row"><button id="back">‹</button><span id="range"></span><button id="next">›</button></div><div class="grid" id="grid"></div><input id="find" placeholder="Buscar por nome"><button id="more">Importar fotos</button>')
 let list=photos.map((p,i)=>i)
 function page(){$('grid').replaceChildren();$('grid').scrollTop=0;list.slice(start,start+24).forEach(n=>tile($('grid'),n));$('range').textContent=(list.length?start+1:0)+' – '+Math.min(start+24,list.length)+' de '+list.length}
 $('back').onclick=()=>{start=Math.max(0,start-24);page()};$('next').onclick=()=>{if(start+24<list.length)start+=24;page()};$('find').oninput=e=>{list=photos.map((p,i)=>i).filter(i=>photos[i].name.toLowerCase().includes(e.target.value.toLowerCase()));start=0;page()};$('more').onclick=()=>{modal.close();importFiles()};page()
}
function customNames(){return Object.keys(styles).filter(n=>!cinemaInfo.has(n)&&!['1B','1C'].includes(n))}
function chooseReference(){
 if(modal.open)modal.append($('ref'))
 else document.body.append($('ref'))
 $('ref').click()
}
$('sendRef').onclick=chooseReference
const presetBox=$('choose').parentElement
$('choose').setAttribute('aria-controls','quick')
$('choose').setAttribute('aria-expanded','false')
function renderPresets(){
 const host=$('quick'),expanded=presetBox.classList.contains('expanded')
 const keys=['Original','1B','1C']
 if(expanded)keys.push(...cinemaInfo.keys(),...customNames().reverse())
 const signature=JSON.stringify([expanded,keys])
 if(host.dataset.items!==signature){
  host.dataset.items=signature
  host.replaceChildren()
  for(const n of keys){
   const b=button(host,n==='Original'?(expanded?'Original':'Off'):labelFor(n),()=>{setStyle(n);if(expanded&&matchMedia('(max-width:820px)').matches)stage.scrollIntoView({block:'start'})})
   if(!expanded)continue
   const chip=document.createElement('span')
   chip.className='toneChip'
   if(styles[n])chip.style.background='linear-gradient(120deg,'+styles[n].slice(0,3).map(([y,r,g,b])=>'rgb('+[r,g,b].map(t=>Math.round(clamp(y*1.45+t*2,0,255))).join(',')+')').join(',')+')'
   b.prepend(chip)
   const description=cinemaInfo.get(n)||(n==='1B'?'Petróleo e âmbar':n==='1C'?'Urbano frio':'')
   if(description){
    const info=document.createElement('small')
    info.textContent=description;b.append(info)
   }
  }
 }
 keys.forEach((n,i)=>{
  const active=current.s.preset===n,b=host.children[i]
  b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)
 })
}
function presets(e){
 const expanded=e?.currentTarget!==$('choose')||!presetBox.classList.contains('expanded')
 presetBox.classList.toggle('expanded',expanded)
 $('choose').setAttribute('aria-expanded',expanded)
 renderPresets()
 if(expanded){
  $('edit').scrollTop=0
  const host=$('quick'),selected=host.querySelector('.on')
  host.scrollTop=selected?selected.offsetTop-host.clientHeight/3:0
  if(matchMedia('(max-width:820px)').matches)stage.scrollIntoView({block:'start'})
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
  const bands=profile(pixels(image).data)
  show('Nova referência','<div class="samples"><figure id="source"><figcaption>Referência</figcaption></figure><figure id="result"><figcaption>Prévia na foto</figcaption></figure></div><button id="replaceRef">Trocar referência</button><label for="presetName">Nome do preset</label><input id="presetName" maxlength="24" autocomplete="off" placeholder="Ex. Sunset"><p id="warning" role="alert"></p><p class="note">Apenas o nome e os ajustes de cor ficam salvos neste navegador.</p>')
  if(choices.length>1){
   const panel=document.createElement('div')
   panel.id='refFilm';panel.setAttribute('aria-label','Referências')
   article.querySelector('.samples').after(panel)
   refStrip=filmstrip(panel,i=>previewReference(choices,i))
   refStrip.select(choices,n)
  }
  $('source').prepend(image)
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
   styles[n]=bands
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
function help(){show('Okka','<p>Importe fotos ou arraste um lote para a tela. Os originais ficam no dispositivo. Projetos e ajustes ficam neste navegador. Limpar os dados do site pode apagá-los. Guarde os originais e exporte suas edições.</p><p>Use as setas para navegar e mantenha a foto pressionada para comparar com o original. Em Foco, escolha presets na lista vertical. Use Degradê para escurecer uma região ou Ângulo para nivelar o horizonte. Volte a Presets para esconder as guias. A exposição automática é calculada por foto. Aplicar ao lote copia os ajustes de luz, cor e detalhe.</p><p>JPEG, PNG e WebP. Outros formatos dependem do navegador. Para salvar milhares de fotos, prefira Chrome no computador e escolha uma pasta vazia.</p>')}
function rotate(){current.rot=(current.rot+1)%4;openPhoto(index)}
for(let [i,t,fn] of [['photo','Editar foto',()=>{$('panel').scrollIntoView?.();$('edit').scrollTop=0;tab='Luz';controls()}],['grid','Coleção',collection],['layers','Presets',presets],['rotate','Girar',rotate],['star','Detalhes',()=>{tab='Detalhe';controls();$('sliders').scrollIntoView({block:'nearest'})}]]){
 let b=button($('tools'),'',fn,i==='photo');b.dataset.i=i;b.title=t;b.setAttribute('aria-label',t)}
$('auto').onclick=()=>{current.s.auto=!current.s.auto;controls();change()}
$('reset').onclick=()=>{current.s=clean();current.rot=0;openPhoto(index)}
$('compare').onclick=()=>{before=!before;paint()}
$('expand').onclick=()=>stage.classList.toggle('full')
$('zoom').onclick=()=>{if(stage.classList.toggle('zoomed')){let v=$('viewport');v.scrollTo(v.clientWidth/2,v.clientHeight/2)}}
$('apply').onclick=()=>{show('Aplicar ao lote?','<p>Substituir os ajustes das '+photos.length+' fotos pelos desta imagem? O ângulo e o degradê de cada foto serão mantidos.</p>');button(article,'Aplicar em todas',()=>{for(let p of photos)p.s={...current.s,angle:p.s.angle,gradient:p.s.gradient};scheduleSave();syncFilm(true);paint();modal.close();notify('Ajustes aplicados a '+photos.length+' fotos')})}
$('help').onclick=help;$('add').onclick=importFiles;$('close').onclick=()=>modal.close();$('choose').onclick=presets;$('collection').onclick=collection;$('save').onclick=exportMenu
window.onkeydown=e=>{if(modal.open||e.target.tagName==='INPUT')return;if(e.key==='Escape'){if(stage.matches('.full,.zoomed'))stage.classList.remove('full','zoomed');else focusMode(false)};if(['ArrowLeft','ArrowRight'].includes(e.key))openPhoto((index+(e.key==='ArrowLeft'?-1:1)+photos.length)%photos.length)}
icons()
