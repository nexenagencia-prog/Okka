// Keep the strip independent of the number of selected files.
function stripWindow(x,width,step,count){
 return [Math.max(0,Math.floor((x-width/2)/step)-2),Math.min(count,Math.ceil((x+width/2)/step)+3)]
}
function filmstrip(host,open){
 const track=document.createElement('div')
 host.className='film';host.append(track)
 let list=[],selected=-1,step=62,drag=null,block=false,frame=0
 const visible=new Map(),pending=new Set()
 function update(){
  if(!host.clientWidth||!list.length)return
  const w=host.clientWidth
  track.style.width=(w+(list.length-1)*step)+'px'
  const [lo,hi]=stripWindow(host.scrollLeft,w,step,list.length)
  for(const [n,b] of visible)if(n<lo||n>=hi){pending.delete(b);b.remove();visible.delete(n)}
  for(let n=lo;n<hi;n++){
   let b=visible.get(n)
   if(!b){
    b=document.createElement('button');b.type='button'
    b.title=list[n].name;b.setAttribute('aria-label',(n+1)+' · '+list[n].name)
    b.onclick=()=>open(n)
    b.photo=list[n]
    const c=document.createElement('canvas');c.width=1;c.height=1
    b.append(c);track.append(b);visible.set(n,b)
    pending.add(b)
   }
   b.style.left=(w/2+n*step)+'px'
   b.setAttribute('aria-pressed',n===selected)
  }
  drain()
 }
 let busy=false
 async function drain(){
  if(busy)return
  busy=true
  try{
   while(pending.size){
    const b=pending.values().next().value;pending.delete(b)
    if(!b.isConnected)continue
    const p=b.photo
    try{
     const src=cache.get(p)||p.file
     const img=await decode(typeof src==='string'&&src.startsWith('data:')?await (await fetch(src)).blob():src)
     if(!b.isConnected||b.live){img.close?.();continue}
     const c=surface(img,p.rot,150,p.s.angle)
     const data=pixels(c)
     c.getContext('2d').putImageData(grade(data,p.s,styles[p.s.preset],meter(data.data)),0,0)
     b.replaceChildren(c)
    }catch{if(!b.live)b.textContent='—'}
   }
  }finally{busy=false}
 }
 function center(){
  if(!list.length||!host.clientWidth)return
  step=host.clientWidth<420?51:62
  track.style.width=(host.clientWidth+(list.length-1)*step)+'px'
  host.scrollLeft=selected*step;update()
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
 host.addEventListener('scroll',schedule,{passive:true})
 host.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)>=Math.abs(e.deltaY)||e.ctrlKey)return
  const x=host.scrollLeft
  host.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1)
  if(x!==host.scrollLeft)e.preventDefault()
 },{passive:false})
 host.onpointerdown=e=>{
  block=false
  if(e.pointerType==='mouse'&&e.button===0)drag={id:e.pointerId,x:e.clientX,left:host.scrollLeft}
 }
 host.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return
  let dx=e.clientX-drag.x
  if(!block&&Math.abs(dx)<4)return
  if(!block){block=true;host.setPointerCapture(e.pointerId)}
  host.scrollLeft=drag.left-dx
 }
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=()=>{drag=null}
 host.addEventListener('click',e=>{if(block&&e.detail){e.stopPropagation();e.preventDefault()}},true)
 const observer=new ResizeObserver(center);observer.observe(host)
 return {
  select(items,n,force=false){
   if(list!==items||force){
    pending.clear();visible.clear();track.replaceChildren();list=items
   }
   selected=n;center()
  },
  live(p,src){
   const b=visible.get(selected)
   if(!b||b.photo!==p)return
   b.live=true;pending.delete(b)
   let c=b.firstChild
   if(!c?.getContext){c=document.createElement('canvas');b.replaceChildren(c)}
   const scale=150/Math.max(src.width,src.height)
   c.width=Math.max(1,Math.round(src.width*scale));c.height=Math.max(1,Math.round(src.height*scale))
   c.getContext('2d').drawImage(src,0,0,c.width,c.height)
  },
  destroy(){observer.disconnect();pending.clear();cancelAnimationFrame(frame);track.replaceChildren();list=[]}
 }
}
const film=filmstrip($('film'),n=>openPhoto(n))
function syncFilm(force=false){
 const enabled=photos.length>1&&typeof photos[0].file!=='string'
 stage.classList.toggle('hasFilm',enabled)
 $('film').hidden=!enabled
 if(enabled)film.select(photos,index,force)
}
