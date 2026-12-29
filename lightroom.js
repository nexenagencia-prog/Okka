// Original Okka grades. Each tuple defines a base tone curve, RGB curves and eight HSL bands.
const seasonKeys=[],lrKeys=[],seasonData=[
 ['Sunbound','Casal REC','Viagem e vlog · sol dourado, pele quente e sombras em verde-petróleo.',
 [6,56,134,203,250],[1,62,135,201,255],[4,66,129,193,251],[11,70,122,177,235],
 [[3,-7,2],[-3,5,5],[-13,-16,1],[-25,-40,-8],[3,-10,1],[-17,-23,-8],[0,-35,0],[0,-20,0]],-5,12],
 ['Glass District','Pat Kay','Cidade · concreto claro, azuis de aço e luzes âmbar.',
 [3,50,125,202,249],[0,55,124,192,255],[4,65,130,192,251],[11,77,136,193,247],
 [[-4,12,0],[-6,9,2],[-17,-27,0],[-15,-62,-9],[8,-16,-4],[-6,-15,-12],[0,-36,0],[-5,-15,0]],-10,9],
 ['Olive Frame','Garrett King · Shortstache','Lifestyle · verdes oliva, pretos suaves e tons de couro.',
 [11,53,117,189,239],[3,66,133,199,253],[4,68,129,193,248],[2,62,117,177,240],
 [[5,-16,0],[1,-8,6],[-9,-32,-3],[-32,-43,-15],[-10,-39,-6],[-16,-42,-5],[0,-45,0],[0,-38,0]],-8,3],
 ['Fjord Line','Luke Stackpoole · WithLuke','Paisagem · névoa fria, mar profundo e vegetação discreta.',
 [5,47,119,194,244],[0,54,120,188,251],[4,67,132,194,250],[10,73,138,199,254],
 [[5,-8,0],[-7,3,2],[-17,-36,-4],[-12,-53,-10],[6,7,-8],[-19,-16,-14],[0,-48,0],[0,-40,0]],-6,7],
 ['Reel Dust','Jamie Windsor','Filme analógico · pretos levantados, vermelhos densos e brancos cremosos.',
 [16,65,130,192,238],[6,71,139,203,254],[1,65,128,193,251],[8,63,119,178,228],
 [[-5,11,-6],[-4,0,4],[-7,-10,2],[9,-25,-5],[0,-17,0],[-12,-28,5],[0,-28,0],[0,-22,2]],-6,4],
 ['Rose Linen','Julia Trotti','Retrato editorial · pele luminosa, rosas delicados e baixa saturação nos verdes.',
 [9,70,143,207,248],[5,70,135,197,255],[1,63,126,190,251],[9,70,129,189,246],
 [[-5,-5,8],[-5,-11,9],[-14,-34,4],[-22,-47,5],[0,-28,5],[-8,-28,9],[0,-10,0],[0,7,5]],-5,4],
 ['Ivory Veil','Jose Villa','Casamento · luz difusa, brancos claros e folhagem em verde-sálvia.',
 [5,73,150,212,253],[2,65,131,196,255],[3,68,131,193,254],[4,66,125,183,245],
 [[3,-10,7],[1,-15,8],[5,-28,8],[12,-39,8],[0,-30,8],[-9,-24,11],[0,-27,0],[0,-15,5]],-9,5],
 ['Neon Signal','Liam Wong','Noite urbana · ciano elétrico e magenta nos letreiros.',
 [2,40,110,201,251],[5,59,128,208,255],[0,58,122,188,250],[14,86,157,211,255],
 [[-15,20,-2],[-10,0,6],[0,-28,1],[30,-15,0],[6,27,5],[-21,22,-9],[12,24,4],[7,22,3]],4,14],
 ['Night Crossing','Spyros Panos','Rua à noite · sombras azul-petróleo e pontos de luz alaranjados.',
 [1,41,111,186,247],[0,48,123,207,255],[4,68,135,194,249],[7,79,138,177,223],
 [[4,8,-2],[-4,17,7],[-20,4,4],[23,-51,-6],[5,9,-2],[-18,-21,-14],[0,-65,0],[0,-37,0]],-8,8],
 ['Summit Run','Max Pawlikowsky','Aventura · contraste forte, rocha fria e vegetação cor de cobre.',
 [2,44,122,209,250],[0,60,133,197,253],[2,62,125,190,251],[7,72,127,186,247],
 [[5,3,0],[-9,13,2],[-27,-6,-5],[-40,-49,-16],[0,-17,-4],[-8,-28,-14],[0,-45,0],[0,-25,0]],-9,9],
 ['CAM 01','casal.rec','Retrato em luz natural, pele dourada, verdes oliva e brancos cremosos.',
 [4,54,124,193,251],[1,67,138,201,255],[1,63,128,191,252],[0,52,108,169,240],
 [[3,-2,-3],[1,-14,3],[2,-15,-8],[-30,-3,-19],[-18,-32,-8],[-9,-36,-5],[0,-25,0],[6,-15,0]],-4,2],
 ['CAM 02','casal.rec','Piscina em Bali · água turquesa, folhagem intensa e sombras profundas.',
 [1,44,125,205,255],[0,53,122,194,255],[3,68,132,193,255],[5,68,130,191,253],
 [[2,-14,0],[-2,-21,2],[2,-10,-3],[3,8,-11],[-6,20,8],[-27,9,5],[0,-32,0],[0,-25,0]],-2,6],
 ['CAM 03','casal.rec','Dunas · céu azul pastel, areia clara e pele bronzeada.',
 [2,58,137,204,254],[0,59,128,196,255],[1,65,131,193,251],[9,74,137,189,240],
 [[3,1,2],[-4,6,2],[-9,-41,7],[-15,-47,3],[3,-42,10],[-23,-44,21],[0,-40,0],[0,-33,0]],-6,3],
 ['CAM 04','casal.rec','Retrato em Xi’an · fundo cinza, sombras azul-marinho e pele acobreada.',
 [3,47,121,191,236],[0,62,130,194,255],[1,63,126,192,254],[7,74,131,188,243],
 [[2,1,-1],[-7,13,1],[-14,-59,0],[-10,-78,-7],[8,-73,-3],[-4,-62,-9],[0,-65,0],[5,-48,0]],-10,0],
 ['CAM 05','casal.rec','Interiores · cinzas de aço, luz fria e tons de pele suaves.',
 [3,55,116,181,249],[0,54,118,185,255],[2,65,131,194,252],[9,77,140,196,243],
 [[-2,-13,0],[-7,-28,1],[-8,-52,2],[14,-33,-6],[7,-40,-4],[-9,-39,-6],[0,-44,0],[0,-29,0]],-16,-4],
 ['CAM 06','casal.rec','Hong Kong · azul-petróleo nas sombras, luz âmbar e névoa esverdeada.',
 [2,48,112,182,247],[0,43,114,198,255],[2,74,139,202,250],[9,82,135,169,209],
 [[6,10,1],[-3,15,6],[-11,-20,1],[15,-49,-2],[-5,-23,-6],[-28,-27,-8],[0,-49,0],[5,-36,-3]],-5,4],
 ['CAM 07','casal.rec','Contraluz em Oslo · pretos recortados, azul profundo e luz quase branca.',
 [0,29,125,222,255],[0,49,120,195,255],[0,61,127,194,255],[2,83,142,186,251],
 [[0,-43,0],[0,-42,0],[0,-60,4],[0,-76,-6],[14,-37,-13],[0,-8,-12],[0,-54,0],[0,-54,0]],-22,-7],
 ['CAM 08','casal.rec','Moda em Oslo · marfim ensolarado, céu azul acinzentado e preto denso.',
 [0,50,139,212,255],[1,64,137,202,255],[1,66,132,193,249],[5,70,123,176,231],
 [[1,15,-2],[1,-6,4],[-8,-38,8],[-12,-56,0],[-5,-48,0],[-26,-46,-2],[0,-52,0],[0,-29,0]],-7,3],
 ['CAM 09','casal.rec','Ribeira · sombras verde-mar, fachadas de terracota e céu dourado.',
 [6,54,119,189,246],[0,54,126,203,255],[4,71,139,199,248],[6,72,118,157,203],
 [[8,-2,-2],[-4,9,-1],[-6,-12,4],[-19,-40,-7],[-12,-38,-5],[-39,-44,3],[0,-50,0],[8,-41,0]],-8,2],
 ['CAM 10','casal.rec','Estúdio · sombras índigo, luz pêssego e grão fino.',
 [2,43,117,201,248],[1,62,139,212,255],[1,58,122,185,236],[9,82,144,183,221],
 [[1,15,-2],[-6,8,3],[-16,-40,0],[5,-69,-6],[17,-42,-8],[-2,-13,-8],[0,-31,-3],[4,-24,0]],-6,3],
 ['CAM 11','casal.rec','São Paulo · pele rosada, verdes suaves e reflexos ciano na cidade.',
 [3,59,143,211,255],[0,56,125,197,255],[1,67,133,193,249],[7,76,137,191,240],
 [[-3,1,1],[-9,-12,9],[-3,-43,4],[17,-43,-8],[2,-29,-2],[-20,-39,2],[0,-38,0],[0,-12,1]],-9,5],
 ['CAM 12','casal.rec','Valência · luz clara, fachadas pastel, sombras frias e vermelho vivo.',
 [2,56,145,209,253],[0,56,125,193,255],[2,67,134,198,255],[8,76,126,181,244],
 [[-2,24,2],[-2,-9,7],[-6,-54,6],[1,-64,3],[-8,-45,12],[-24,-55,16],[0,-40,0],[7,-24,1]],-5,1],
 ['CAM 13','casal.rec','Metrô de Nova York · sombras ciano, aço esverdeado e luz fluorescente amarela.',
 [4,46,123,207,254],[1,38,104,186,255],[7,75,148,211,254],[7,82,150,185,218],
 [[4,-18,-2],[0,-22,3],[1,-32,9],[24,-45,4],[5,22,-9],[-34,7,-10],[-16,-60,0],[0,-48,0]],-7,1],
 ['CAM 14','casal.rec','Pôr do sol · reflexos pêssego, vegetação escura e sombras verde-petróleo.',
 [1,49,116,184,246],[0,53,143,229,255],[3,70,126,179,232],[2,66,106,145,197],
 [[9,2,1],[-1,9,5],[-21,4,1],[-19,-28,-20],[-9,-34,-3],[-30,-52,-4],[0,-54,0],[14,-37,0]],-5,2],
 ['CAM 15','casal.rec','Academia · neon vermelho, pele bronzeada e pretos azulados.',
 [1,40,119,200,252],[2,75,145,207,255],[0,58,122,186,248],[8,68,114,171,232],
 [[-5,30,-2],[-4,-10,5],[-13,-46,0],[-6,-66,-6],[8,-18,4],[-14,-33,-8],[0,-42,0],[12,9,-3]],-4,0],
 ['CAM 16','casal.rec','Xangai · névoa dourada, vidro azul-esverdeado e luz difusa.',
 [5,64,142,202,246],[0,52,131,205,253],[2,70,136,197,242],[10,82,127,166,209],
 [[6,0,1],[-4,4,2],[-6,-26,7],[24,-34,-6],[2,-27,3],[-22,-32,4],[0,-46,0],[0,-40,0]],-11,-3],
 ['CAM 17','casal.rec','Shenzhen · madeira clara, luz quente de interior e folhagem verde-lima.',
 [3,59,133,200,254],[1,75,149,213,255],[0,61,125,190,245],[3,49,102,165,231],
 [[7,-12,0],[2,4,1],[-8,-8,3],[-32,11,-10],[-8,-50,0],[0,-56,-2],[0,-46,0],[0,-36,0]],-3,2],
 ['CAM 18','casal.rec','Jantar à noite · coral intenso, pele iluminada e fundo verde frio.',
 [1,39,135,218,255],[1,68,145,206,255],[1,56,123,189,251],[5,69,122,185,244],
 [[6,20,2],[-6,7,8],[-18,-35,3],[33,-38,-7],[-9,-15,3],[-14,-39,-7],[0,-39,0],[7,-15,1]],-3,6]
]
const lrStorage='okka.lightroom.v1'
let importedLooks=[]
try{const saved=JSON.parse(localStorage.getItem(lrStorage));if(Array.isArray(saved))importedLooks=saved}catch{}
function registerLook(id,title,detail,look,keys){
 while(Object.hasOwn(styles,id))id+='·'
 names[id]=title;styles[id]={look};cinemaInfo.set(id,detail);keys.push(id)
}
function isCam(key){return /^CAM \d{2}$/.test(names[key])}
function installLooks(){
 seasonData.forEach(([name,artist,detail,rgb,r,g,b,mixer,sat,vib],i)=>{
  registerLook('okka26-'+i,name,detail+' Referência visual: '+artist,{...clean(),curves:[rgb,r,g,b],mixer,sat,vib},seasonKeys)
  if(name==='CAM 10')styles[seasonKeys[i]].filmGrain=10
 })
 for(const p of importedLooks)registerLook(p.id,p.title,p.title,p.look,lrKeys)
}
const crs='http://ns.adobe.com/camera-raw-settings/1.0/',rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'
const lrBands=['Red','Orange','Yellow','Green','Aqua','Blue','Purple','Magenta']
const lrAxes=['Hue','Saturation','Luminance'],lrChannels=['','Red','Green','Blue']
function xmpFor(i){
 const key=seasonKeys[i],look=styles[key].look
 const attrs={PresetType:'Normal',Cluster:'',UUID:'0F83A114BC8349B2A6E5C415292026'+String(i+1).padStart(2,'0'),
  SupportsAmount:'False',SupportsColor:'True',SupportsMonochrome:'False',SupportsHighDynamicRange:'True',
  SupportsNormalDynamicRange:'True',SupportsSceneReferred:'True',SupportsOutputReferred:'True',
  Version:'15.0',ProcessVersion:'11.0',HasSettings:'True',Saturation:look.sat,Vibrance:look.vib,ToneCurveName2012:'Custom'}
 if(styles[key].filmGrain)attrs.GrainAmount=styles[key].filmGrain
 lrBands.forEach((band,k)=>lrAxes.forEach((axis,j)=>{
  attrs[axis+'Adjustment'+band]=Math.round(look.mixer[k][j]/(j?1:.45))
 }))
 const alt=(k,v)=>'<crs:'+k+'><rdf:Alt><rdf:li xml:lang="x-default">'+v+'</rdf:li></rdf:Alt></crs:'+k+'>'
 const curves=lrChannels.map((ch,j)=>{
  const tag='crs:ToneCurvePV2012'+ch
  return '<'+tag+'><rdf:Seq>'+look.curves[j].map((v,k)=>'<rdf:li>'+[0,64,128,191,255][k]+', '+v+'</rdf:li>').join('')+'</rdf:Seq></'+tag+'>'
 }).join('')
 return new Blob(['<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="'+rdf+'"><rdf:Description rdf:about="" xmlns:crs="'+crs+'" ',
 Object.entries(attrs).map(([k,v])=>'crs:'+k+'="'+v+'"').join(' '),'>',alt('Name',names[key]),alt('Group',isCam(key)?'CAM':'Okka Cinema 2026'),curves,'</rdf:Description></rdf:RDF></x:xmpmeta>'],{type:'application/rdf+xml'})
}
function parseLook(xml,fileName){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('XML inválido')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror'))throw Error('XML inválido')
 const root=doc.getElementsByTagNameNS(rdf,'Description')[0]
 if(!root)throw Error('Formato desconhecido')
 const node=k=>root.getElementsByTagNameNS(crs,k)[0]
 const read=k=>root.getAttributeNS(crs,k)??node(k)?.textContent?.trim()
 const look=clean()
 let count=0
 function number(k,scale=1,min=-100,max=100){
  const v=read(k)
  if(!v?.trim()||!Number.isFinite(Number(v)))return 0
  count++;return clamp(Number(v)*scale,min,max)
 }
 for(const [k,tag,scale] of [['exposure','Exposure2012',50],['contrast','Contrast2012',.55],['high','Highlights2012',.65],['shadow','Shadows2012',.65],['whites','Whites2012',1],['blacks','Blacks2012',1],['sat','Saturation',1],['vib','Vibrance',1],['temp','IncrementalTemperature',1],['tint','IncrementalTint',1],['sharp','Sharpness',.5],['vignette','PostCropVignetteAmount',-.7]]){
  look[k]=number(tag,scale,k==='sharp'||k==='vignette'?0:-100)
 }
 if(read('Temperature')&&Number(read('Temperature'))>1000)look.temp=number('Temperature',1,2000,12000)/45-5500/45
 look.temp=clamp(look.temp,-100,100)
 if(read('Tint'))look.tint=number('Tint',.65)
 const mixer=lrBands.map(b=>lrAxes.map((a,j)=>number(a+'Adjustment'+b,j?1:.45)))
 if(mixer.some(b=>b.some(Boolean)))look.mixer=mixer
 const curves={}
 lrChannels.forEach((suffix,j)=>{
  const seq=node('ToneCurvePV2012'+suffix)
  if(!seq)return
  const points=Array.from(seq.getElementsByTagNameNS(rdf,'li'),li=>li.textContent.split(',').map(Number))
  if(points.length<2||points.some(([x,y],i)=>![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=255)||(i&&points[i-1][0]>=x)))throw Error('Curva inválida')
  count++
  curves[j]=[0,64,128,191,255].map(x=>{
   const n=points.findIndex(p=>p[0]>=x)
   if(n<0)return points.at(-1)[1]
   if(!n)return points[0][1]
   const [a,b]=points[n-1],[c,d]=points[n]
   return b+(d-b)*(x-a)/(c-a)
  })
 })
 if(Object.keys(curves).length)look.curves=curves
 if(!count)throw Error('Sem ajustes compatíveis')
 const title=(node('Name')?.getElementsByTagNameNS(rdf,'li')[0]?.textContent.trim()||read('Name')||fileName.replace(/\.xmp$/i,'')).slice(0,70)
 return {title,id:'lr-'+crypto.randomUUID(),look}
}
$('xmpImport').onclick=()=>{
 show('Importar presets XMP',`<div id="lrMenu"><button class="on" id="pickXmp">Escolher arquivos .xmp</button><input type="file" hidden id="lrFiles" multiple accept=".xmp">
 <p>Selecione um ou mais arquivos do dispositivo. O Okka aproxima os ajustes de luz, cor, HSL e curvas. Máscaras e perfis ficam de fora.</p>
 <p id="lrStatus" role="status"></p>
 <label for="lrSelect">Coleção</label><select id="lrGroup"><option value="season">Cinema 2026</option><option value="cam">CAM</option></select><label for="lrSelect">Preset</label><select id="lrSelect"></select><p id="lrNote"></p>
 <div class="row"><button id="lrOne">Baixar .xmp</button><button id="lrZip">Baixar coleção .zip</button></div>
 <small>Interpretações originais do Okka. O resultado pode variar entre os editores.</small></div>`)
 const list=$('lrSelect'),input=$('lrFiles'),status=$('lrStatus'),pick=$('pickXmp')
 const group=$('lrGroup')
 group.value=activeFolder==='cam'||(activeFolder!=='season'&&isCam(current.s.preset))?'cam':'season'
 const selected=()=>Number(list.value)
 list.onchange=()=>{$('lrNote').textContent=cinemaInfo.get(seasonKeys[selected()])}
 group.onchange=()=>{
  list.replaceChildren()
  for(const [i,key] of seasonKeys.entries()){
   if(isCam(key)===(group.value==='cam'))list.add(new Option(names[key],i))
  }
  const index=seasonKeys.indexOf(current.s.preset)
  if(index>=0&&isCam(current.s.preset)===(group.value==='cam'))list.value=String(index)
  $('lrZip').textContent='Baixar os '+list.options.length+' .zip'
  list.onchange()
 }
 group.onchange()
 $('lrOne').onclick=()=>download(xmpFor(selected()),names[seasonKeys[selected()]]+'.xmp')
 $('lrZip').onclick=async()=>{
  const zip=archive(),file=group.value==='cam'?'CAM.zip':'Okka-Cinema-2026.zip'
  for(const i of Array.from(list.options,o=>Number(o.value)))await zip.add(names[seasonKeys[i]]+'.xmp',xmpFor(i))
  download(zip.finish(),file)
 }
 pick.onclick=()=>input.click()
 input.onchange=async()=>{
  const results=[],errors=[],used=new Set([...Object.values(names),...Object.keys(styles),'Original'])
  pick.disabled=true
  for(const file of Array.from(input.files)){
   try{
    if(!/\.xmp$/i.test(file.name)||file.size>5000000)throw Error('Escolha um .xmp de até 5 MB')
    const p=parseLook(await file.text(),file.name)
    const base=p.title
    for(let i=2;used.has(p.title);i++)p.title=base+' '+String(i).padStart(2,'0')
    used.add(p.title);results.push(p)
   }catch(e){errors.push(file.name+' — '+e.message)}
  }
  input.value='';pick.disabled=false
  if(results.length){
   const next=importedLooks.concat(results)
   try{localStorage.setItem(lrStorage,JSON.stringify(next))}
   catch{status.textContent='Sem espaço para salvar. Nenhum preset foi importado.';return}
   importedLooks=next
   for(const p of results)registerLook(p.id,p.title,p.title,p.look,lrKeys)
   openCollection('*')
   if(!errors.length&&pick.isConnected){modal.close();notify(results.length===1?'Preset adicionado à lista.':results.length+' presets adicionados à lista.');return}
  }
  status.textContent='Importados: '+results.length+'\n'+errors.join('\n')
 }
}
