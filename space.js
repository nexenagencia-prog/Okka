// Mono-lith by Alwan Rosyadi, Framer Marketplace. Verify the released
// modules before running any of them in the private preview.
export async function mountSpace(){
 const root='https://framerusercontent.com/sites/7wBn3ziBgKWxAIql1urkpa/'
 const manifest=[
 [
  "rolldown-runtime.Bi-D_2cA.mjs",
  "sha256-fUjUthXDw1jo9oCp88GNveAuVlhI6JhkYvglm498fao="
 ],
 [
  "react.Dxe_2v0O.mjs",
  "sha256-X4VH7detltE5jHI8Uinf3sbzdDVHndX3IBhNvZkyS40="
 ],
 [
  "motion._nljrpS-.mjs",
  "sha256-xUvsn2sop83acy2a84cSGz1WDeqvbsCbLE4M5Hj17qQ="
 ],
 [
  "framer.8aSKj19X.mjs",
  "sha256-dXi1G2EYLD95bc/zPkFlltrNTFJ1oncy2aG/yzepr2Y="
 ],
 [
  "augiA20Il.WHWVx41A.mjs",
  "sha256-tT/GdsMvK7Tztkm/rbvsCUtnZsv0VITfL0rAZOmoRKE="
 ],
 [
  "OwqFXvms_-xn_OSeeT3UdjNVTRyNpvXtendeX4gBVDc.Co2SMP3d.mjs",
  "sha256-eLpVUn4gsc0YZaf5Uq0mL+d14yzeq1v3fewMlRLRxMA="
 ]
]
 const sources=await Promise.all(manifest.map(async ([name,integrity])=>{
  const res=await fetch(root+name,{integrity,credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)})
  if(!res.ok)throw Error('Módulo indisponível')
  return res.text()
 }))
 const urls={}
 for(let i=0;i<sources.length;i++){
  let code=sources[i].replace(/from"\.\/([^"]+)"/g,(_,name)=>'from"'+urls[name]+'"')
  if(i===sources.length-1){
   // Mount the original grid separately from the sample archive.
   code+='\nexport function renderSpace(el,items){const cfg='+code.split('p(T,{bar:')[1].split('})})})}),')[0].replace(/.*?content:\{manualItems:\[.*?\],source:/s,'{bar:{showBar:true,showBottomGradient:true,showCounter:true,showSlider:true},content:{manualItems:items,source:').replace('MONOLITH','STUU')+',colors:{background:`#fdfdfd`,foreground:`#16161d`,muted:`#16161d99`}};return p(T,cfg)}'
  }
  urls[manifest[i][0]]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
 }
 const react=await import(urls[manifest[1][0]])
 const grid=await import(urls[manifest.at(-1)[0]])
 const photos=Array(meta.count)
 let cursor=0
 async function worker(){
  while(cursor<meta.count){
   const i=cursor++,blob=await(await read(i,true)).blob(),bmp=await createImageBitmap(blob)
   photos[i]={title:'Foto '+(i+1),alt:'Foto '+(i+1),aspectRatio:bmp.width/bmp.height,imageUrl:URL.createObjectURL(blob)}
   bmp.close()
   archiveStatus.textContent='Carregando fotografias · '+photos.filter(Boolean).length+' / '+meta.count
  }
 }
 await Promise.all(Array.from({length:Math.min(5,meta.count)},worker))
 const el=document.createElement('div')
 el.id='space'
 document.body.append(el)
 const cache=new Map()
 const observe=new MutationObserver(()=>{
  for(const img of el.querySelectorAll('img:not([loading])')){
   const id=photos.findIndex(x=>x.imageUrl===img.src)
   if(id<0||img.dataset.request===img.src)continue
   const src=img.src;img.dataset.request=src
   if(!cache.has(id))cache.set(id,read(id).then(r=>r.blob()).then(b=>URL.createObjectURL(b)))
   cache.get(id).then(url=>{
    if(img.isConnected&&img.src===src)img.src=url
    if(cache.size>8){const oldest=cache.keys().next().value;cache.get(oldest).then(u=>URL.revokeObjectURL(u)).catch(()=>{});cache.delete(oldest)}
   }).catch(()=>cache.delete(id))
  }
 })
 observe.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})
 react.n();const renderer=react.r(el)
 renderer.render(grid.renderSpace(el,photos))
 await new Promise(resolve=>setTimeout(resolve,600))
 if(!el.querySelector('main')){observe.disconnect();el.remove();throw Error('Grade indisponível')}
 archiveStatus.hidden=true;document.body.classList.add('mono')
}
