// Three luminance bands, measured on the supplied references: Y, R-Y, G-Y, B-Y.
const styles={
 '1B':[[7,-4,1,5],[41,0,0,-3],[110,9,1,-26]],
 '1C':[[12,-7,1,8],[38,-6,2,6],[119,0,0,-2]]
}
function profile(d){
 let a=[]
 for(let i=0;i<d.length;i+=4){
  let r=d[i],g=d[i+1],b=d[i+2],y=.25*r+.65*g+.1*b
  a.push([y,r-y,g-y,b-y])
 }
 a.sort((a,b)=>a[0]-b[0])
 return [0,.35,.75].map((p,i)=>{
  let band=a.slice(a.length*p,a.length*[.35,.75,1][i])
  return band.reduce((v,x)=>v.map((q,k)=>q+x[k]/band.length),[0,0,0,0]).map(Math.round)
 })
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function meter(d){
 let hist=new Uint32Array(256),n=0
 for(let i=0;i<d.length;i+=4*Math.max(1,Math.floor(d.length/400000))){
 if(d[i+3]>100){hist[(.25*d[i]+.65*d[i+1]+.1*d[i+2])|0]++;n++}}
 function pct(p){let s=0;for(let j=0;j<256;j++)if((s+=hist[j])>=n*p)return j}
 if(!n)return 0
 const mid=.5*pct(.50)+.25*(pct(.25)+pct(.75))
 const span=pct(.99)-pct(.01)
 // Wide dynamic range and intentionally dark/bright scenes need smaller shifts.
 const shift=clamp((117-mid)*.52,-32,32)
 return shift*(1-.38*clamp((span-155)/90))
}
// Midtone curve with fixed black and white points and nearly unit slope at both ends.
// The same monotone curve for all channels keeps neutral pixels neutral.
function balance(d,shift){
 const lut=new Uint8ClampedArray(256)
 for(let j=0;j<256;j++){
  const x=j/255
  lut[j]=j+shift*16*x*x*(1-x)*(1-x)
 }
 for(let i=0;i<d.length;i+=4){
  d[i]=lut[d[i]];d[i+1]=lut[d[i+1]];d[i+2]=lut[d[i+2]]
 }
}
// Neutralize warm highlights. Fade out on saturated colors and reddish skin.
function neutralizeWhites(d,strength){
 const amount=clamp(strength/100)
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],yellow=Math.min(r,g)-b
  if(yellow<=0)continue
  const peak=Math.max(r,g),light=.25*r+.65*g+.1*b
  const mask=clamp((light-145)/65)*clamp((82-peak+b)/42)*
   clamp((25-Math.abs(r-g))/15)*clamp(yellow/6)
  if(!mask)continue
  const t=amount*mask,target=light+.65*(peak-light)
  d[i]=r+t*(target-r)
  d[i+1]=g+t*(target-g)
  d[i+2]=b+t*(target-b)
 }
}
function grade(pic,s,ref,ev){
 const {data:d,width:w,height:h}=pic,k=ref&&!ref.curves&&!ref.look?s.mix/100:0
 if(s.spots)for(const spot of s.spots)repairSpot(d,w,h,spot)
 const preserved=s.protect?d.slice():null
 const amount=s.skin?.[s.skin.level]
 if(amount)softenSkin(d,w,h,amount/100)
 if(ref?.look && s.mix>0){
  const amount=clamp(s.mix/100),original=amount<1?d.slice():null
  grade(pic,ref.look,null,0)
  if(original)for(let i=0;i<d.length;i++)d[i]=original[i]+amount*(d[i]-original[i])
 }
 if(ref?.curves)transfer(d,ref.curves,s.mix/100,ref.refine)
 const color=ref?.[3]?.[0]??-.14,gain=2**((s.exposure/50)*.62),cont=2**(s.contrast/95+k*.25)
 const table=new Float32Array(1024)
 for(let j=0;j<256;j++){
 let l=j/255,low=(1-l)**3,high=l**3
 let v=(j*gain-118)*cont+118+s.light*.82+s.shadow*low*1.25+s.high*high*1.25+((s.whites||0)*high*high+(s.blacks||0)*low*low)*.4
 if(k){
 let a=clamp(1-l*2),b=clamp(l*2-1),m=1-a-b
 let target=ref[0][0]*a+ref[1][0]*m+ref[2][0]*b
 v+=k*((target-j)*.33-6+low*18)
 for(let c=1;c<=3;c++)table[j*4+c]=k*(ref[0][c]*a*2.15+ref[1][c]*m*1.65+ref[2][c]*b*.9)
 }
 table[j*4]=v
 }
 let stride=w*4,sharp=s.sharp/70
 // Skip the identity transform. For constant saturation, avoid computing
 // per-pixel chroma bounds and vignette weights that have zero contribution.
 const tone=k||s.exposure||s.contrast||s.light||s.high||s.shadow||s.whites||s.blacks||s.temp||s.tint||s.sat||s.vib||s.vignette
 if(tone&&!s.vib&&!s.vignette&&(!k||(s.basePreset||s.preset)!=='1C')){
  const sat=(1+s.sat/100)*(1+k*color),warm=s.temp*.6,cool=s.temp*.62,pink=s.tint*.2,green=s.tint*.48
  for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2],l=.25*r+.65*g+.1*b,t=(l|0)*4,v=table[t]+l-(l|0)
   d[i]=v+(r-l)*sat+table[t+1]+warm+pink
   d[i+1]=v+(g-l)*sat+table[t+2]-green
   d[i+2]=v+(b-l)*sat+table[t+3]-cool+pink
  }
 }else if(tone)for(let y=0;y<h;y++){
 let fy=(2*y/h-1)**2
 for(let x=0;x<w;x++){
 let i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2],l=.25*r+.65*g+.1*b,t=(l|0)*4
 let sat=(1+s.sat/100)*(1+k*((s.basePreset||s.preset)==="1C"?-.53+.3*clamp((r-b)/100):color)+s.vib/100*(1-(Math.max(r,g,b)-Math.min(r,g,b))/255))
 let v=table[t]+l-(l|0)-s.vignette*clamp((fy+(2*x/w-1)**2-.25)*.58)
 d[i]=v+(r-l)*sat+table[t+1]+s.temp*.6+s.tint*.2
 d[i+1]=v+(g-l)*sat+table[t+2]-s.tint*.48
 d[i+2]=v+(b-l)*sat+table[t+3]-s.temp*.62+s.tint*.2
 }}
 if(sharp){
 let a=new Uint8ClampedArray(stride*3)
 for(let y=0;y<h;y++){
 a.set(d.subarray(y*stride,(y+1)*stride),y%3*stride)
 if(y<2)continue
 let mid=(y-1)%3*stride,up=(y-2)%3*stride,down=y%3*stride
 for(let j=4;j<stride-4;j++)if(j%4!==3)d[(y-1)*stride+j]+=sharp*(a[mid+j]-(a[mid+j-4]+a[mid+j+4]+a[up+j]+a[down+j])*.25)
 }}
 if(s.auto&&ev)balance(d,ev)
 if(s.mixer)mixColors(d,s.mixer)
 if(s.curves)mapCurves(d,s.curves)
 if(s.neutralWhite>0)neutralizeWhites(d,s.neutralWhite)
 if(s.texture)detailBand(d,w,h,.0025,s.texture/70)
 if(s.clarity)detailBand(d,w,h,.018,s.clarity/65)
 if(s.haze)detailBand(d,w,h,.035,s.haze/100,true)
 for(const group of [s.gradient,s.radial]){
  if(Array.isArray(group)){
   for(const layer of group)localAdjust(pic,layer)
  }else if(group)localAdjust(pic,group)
 }
 if(s.brush)localAdjust(pic,s.brush)
 if(s.glare)reduceGlare(pic)
 if(preserved||s.portrait||s.zones?.length)finishPortrait(pic,s,preserved)
 if(s.retouch){
  const f=s.retouch.finish
  if(f?.geometry&&f.geometry!==skyGeometry(s)){
   const {finish,...manual}=s.retouch
   retouchPortrait(pic,manual)
  }else retouchPortrait(pic,s.retouch)
 }
 if(s.skyMask&&s.skyMask.geometry===skyGeometry(s))applySky(pic,s.skyMask)
 if(ref?.filmGrain && s.mix>0){
  // Repeatable luminance grain, attenuated at both ends of the tone scale.
  const strength=ref.filmGrain*clamp(s.mix/100)
  let seed=1779033703
  for(let i=0;i<d.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const y=(d[i]+2*d[i+1]+d[i+2])/1020
   const grain=(((seed>>>24)+((seed>>>16)&255)+((seed>>>8)&255))-382.5)/128*strength*(.25+3*y*(1-y))
   d[i]+=grain;d[i+1]+=grain;d[i+2]+=grain
  }
 }
 return pic
}
if(typeof document==='undefined')onmessage=({data:p})=>{
 if(p.camera==='table'){
  const data=cameraTable(p.s,p.ref)
  postMessage(data,[data.buffer]);return
 }
 if(p.camera==='grid'){
  const grid=transferGrid(p.pic.data,p.ref.curves,p.ref.refine)
  postMessage(grid,grid?[grid.buffer]:[]);return
 }
 if(p.camera==='pixels'){
  if(p.refresh||!previewTable)previewTable=packTable(cameraTable(p.s,p.ref))
  applyTable(p.pic,previewTable,p.grain)
 }else grade(p.pic,p.s,p.ref,p.ev)
 postMessage(p.pic,[p.pic.data.buffer])
}

// Both endpoints are stored relative to the displayed, straightened frame.
// Match projected color distributions. Build a smooth 17³ lookup table per source.
const axes=[[1,1,1],[1,-1,0],[1,1,-2],[1,0,0],[0,1,0],[0,0,1],[1,0,-1],[0,1,-1],[2,-1,-1],[-1,2,-1],[1,2,1]]
const ranks=[.001,.005,.01,.025,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9,.95,.975,.99,.995,.999]
function sampleRGB(d){
 const rgb=[]
 for(let i=0;i<d.length;i+=4*Math.max(1,Math.ceil(d.length/32768))){
  if(d[i+3]>100)rgb.push(d[i],d[i+1],d[i+2])
 }
 return rgb
}
function quantiles(rgb,[a,b,c]){
 const z=new Float32Array(rgb.length/3)
 for(let i=0,j=0;i<rgb.length;i+=3)z[j++]=a*rgb[i]+b*rgb[i+1]+c*rgb[i+2]
 z.sort()
 return ranks.map(p=>z[Math.round((z.length-1)*p)])
}
function colorProfile(d){
 const rgb=sampleRGB(d)
 return {curves:axes.map(axis=>quantiles(rgb,axis).map(Math.round))}
}
function transferGrid(d,curves,refine){
 const samples=sampleRGB(d)
 if(samples.length<12)return
 const grid=new Float32Array(17**3*3)
 for(let i=0;i<grid.length;i+=3){
  const n=i/3
  grid[i]=(n%17)*16;grid[i+1]=(Math.floor(n/17)%17)*16;grid[i+2]=Math.floor(n/289)*16
 }
 // Refine luminance and opponent colors after channel matching on high-contrast profiles.
 for(let step=0;step<axes.length+(refine?3:0);step++){
  const pass=step%axes.length
  const axis=axes[pass],[a,b,c]=axis,target=curves[pass],src=quantiles(samples,axis)
  const norm=a*a+b*b+c*c,scale=step>=axes.length ? .57 : pass===0 ? .84 : pass<3 ? .68 : pass<6 ? .52 : .38
  const lut=new Float32Array(2049)
  // Bound the slope and shift for photos with a very narrow color range.
  const bound=(pass===0?90:45)*Math.sqrt(norm)
  const delta=src.map((x,i)=>clamp(target[i]-x,-bound,bound))
  for(let j=1;j<delta.length;j++){
   const width=src[j]-src[j-1]
   delta[j]=clamp(delta[j],delta[j-1]-.88*width,delta[j-1]+1.6*width)
  }
  for(let x=-1024,k=0;x<=1024;x++){
   while(k<src.length-2&&x>src[k+1])k++
   const t=clamp((x-src[k])/Math.max(.01,src[k+1]-src[k]))
   lut[x+1024]=(delta[k]+t*(delta[k+1]-delta[k]))*scale/norm
  }
  for(const rgb of [samples,grid])for(let i=0;i<rgb.length;i+=3){
   const v=lut[clamp(Math.round(a*rgb[i]+b*rgb[i+1]+c*rgb[i+2])+1024,0,2048)]
   rgb[i]+=a*v;rgb[i+1]+=b*v;rgb[i+2]+=c*v
  }
 }
 return grid
}
function transfer(d,curves,mix,refine=false){
 if(!mix)return
 const grid=transferGrid(d,curves,refine)
 if(!grid)return
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],u=(r&15)/16,v=(g&15)/16,w=(b&15)/16
  const start=3*((r>>4)+17*(g>>4)+289*(b>>4))
  for(let j=0;j<3;j++){
   const p=start+j,q=p+867
   const lo=(grid[p]*(1-u)+grid[p+3]*u)*(1-v)+(grid[p+51]*(1-u)+grid[p+54]*u)*v
   const hi=(grid[q]*(1-u)+grid[q+3]*u)*(1-v)+(grid[q+51]*(1-u)+grid[q+54]*u)*v
   d[i+j]+=mix*(lo*(1-w)+hi*w-d[i+j])
  }
 }
}

// Local edits use normalized coordinates so that the export follows the preview.
function blurRGB(data,w,h,r){
 const out=data.slice(),tmp=new Uint8ClampedArray(w*h)
 function pass(src,dst,n,rows,dx,dy,tx,ty,offset,offset2){
  for(let j=0;j<rows;j++){
   const p=j*dy+offset,q=j*ty+offset2
   let sum=src[p]*(r+1)
   for(let k=1;k<=r;k++)sum+=src[p+Math.min(n-1,k)*dx]
   for(let i=0;i<n;i++){
    dst[q+i*tx]=sum/(2*r+1)
    sum+=src[p+Math.min(n-1,i+r+1)*dx]-src[p+Math.max(0,i-r)*dx]
   }
  }
 }
 for(let a=0;a<2;a++)for(let c=0;c<3;c++){
  pass(out,tmp,w,h,4,4*w,1,w,c,0)
  pass(tmp,out,h,w,w,1,4*w,4,0,c)
 }
 return out
}
function brushMap(m,w,h,seed){
 const map=seed||new Uint8Array(w*h)
 const feather=Math.max(.001,(m.soft??36)/100)
 for(const stroke of m.strokes){
  const radius=Math.max(1,stroke.radius*Math.min(w,h))
  let prev
  for(const pt of stroke.points){
   const x=pt[0]*w,y=pt[1]*h
   const [a,b]=prev||[x,y],dx=x-a,dy=y-b
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(.35*radius)))
   for(let k=1;k<=count;k++){
    const u=a+dx*k/count,v=b+dy*k/count
    for(let j=Math.max(0,Math.floor(v-radius));j<Math.min(h,v+radius);j++)
     for(let i=Math.max(0,Math.floor(u-radius));i<Math.min(w,u+radius);i++){
      const distance2=((i-u)**2+(j-v)**2)/radius**2
      // Preserve the original falloff on saved strokes until softness is edited.
      const value=255*clamp(m.soft==null?(1-distance2)*1.7:(1-Math.sqrt(distance2))/feather)
      const idx=j*w+i
      map[idx]=stroke.erase?Math.min(map[idx],255-value):Math.max(map[idx],value)
     }
   }
   prev=[x,y]
  }
 }
 return map
}
function localAdjust({data:d,width:w,height:h},m){
 if(!m||m.disabled)return
 const map=m.strokes?brushMap(m,w,h):null
 const dx=(m.x2-m.x1)*w,dy=(m.y2-m.y1)*h
 const blurred=m.blur?blurRGB(d,w,h,Math.max(1,Math.round(Math.min(w,h)*m.blur/4000))):null
 const radius=Math.max(1,Math.hypot(dx,dy)),soft=Math.max(.001,(m.soft??(m.radial?45:100))/100)
 const color=m.color?Number.parseInt((m.hueColor||'#ff9944').slice(1),16):0
 const rgb=[color>>16,(color>>8)&255,color&255],mid=.25*rgb[0]+.65*rgb[1]+.1*rgb[2]
 const chroma=rgb.map(v=>(v-mid)*(m.color||0)/100)
 const tint=(m.tint||0)*.48
 const blurOnly=blurred&&!(m.power||m.light||m.shadow||m.high||m.contrast||m.temp||m.tint||m.sat||m.color)
 const exposure=2**((m.power||0)/2.2)-1,temp=(m.temp||0)*.55,sat=(m.sat||0)/100
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*4,u=x+.5-m.x1*w,v=y+.5-m.y1*h
  let t
  if(map)t=map[i]/255
  else if(m.radial){
   const distance=m.circle?Math.sqrt(u*u+v*v)/radius:Math.sqrt((u/dx)**2+(v/dy)**2)
   t=m.outerFeather&&m.inverse?1-clamp((distance-1)/soft):clamp((1-distance)/soft)
  }else{
   const along=(u*dx+v*dy)/(dx*dx+dy*dy)
   t=clamp(.5+(.5-along)/soft)
  }
  if(m.inverse)t=1-t
  if(!t)continue
  t=t*t*(3-2*t)
  if(blurOnly){
   for(let c=j;c<j+3;c++)d[c]+=t*(blurred[c]-d[c])
   continue
  }
  const l=.25*d[j]+.65*d[j+1]+.1*d[j+2]
  const light=(m.light||0)+(m.shadow||0)*(1-l/255)**3+(m.high||0)*(l/255)**3+(m.contrast||0)*(l-128)/110
  for(let c=0;c<3;c++){
   const a=d[j+c],v=exposure*t
   const value=v<0?a*(1+v):a*(1+v)/(1+v*a/255)
   const tone=m.color?chroma[c]*4*l*(255-l)/65025-(a-l)*m.color/100:0
   d[j+c]=value+t*(light+temp*(1-c)+tint*(c===1?-1:.5)+tone+(a-l)*sat+(blurred?blurred[j+c]-a:0))
  }
 }
}
const hues=[0,30,60,120,180,240,275,315,360]
function mixColors(d,mixer){
 for(let i=0;i<d.length;i+=4){
  const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),range=hi-lo
  if(!range)continue
  let hue=(360+60*(hi===r?(g-b)/range:hi===g?2+(b-r)/range:4+(r-g)/range))%360
  let k=0
  while(k<7&&hue>hues[k+1])k++
  const a=mixer[k],b2=mixer[(k+1)%8]
  if(!a&&!b2)continue
  const weight=(hue-hues[k])/(hues[k+1]-hues[k])
  const mix=j=>(a?.[j]||0)*(1-weight)+(b2?.[j]||0)*weight
  const l=(hi+lo)/2,s=clamp(range/(1-Math.abs(2*l-1))*(1+mix(1)/100))
  const L=clamp(l+mix(2)*Math.min(range*4,1)*.004)
  hue=(hue+mix(0)+360)%360
  for(let c=0;c<3;c++){
   const p=(12-c*4+hue/30)%12
   d[i+c]=255*(L-s*Math.min(L,1-L)*clamp(Math.min(p-3,9-p),-1,1))
  }
 }
}
function mapCurves(d,curves){
 for(const [key,points] of Object.entries(curves)){
  const lut=new Uint8ClampedArray(256)
  for(let i=0;i<256;i++){
   const x=i*4/255,k=Math.min(3,Math.floor(x))
   lut[i]=points[k]+(points[k+1]-points[k])*(x-k)
  }
  const channel=Number(key)
  for(let i=0;i<d.length;i+=4){
   if(channel===0){for(let c=0;c<3;c++)d[i+c]=lut[d[i+c]]}
   else d[i+channel-1]=lut[d[i+channel-1]]
  }
 }
}

// Seek bright, low-chroma peaks flanked by similar, darker surfaces.
// Opposed samples help distinguish glare streaks from a single bright edge.
function reduceGlare({data:d,width:w,height:h}){
 const short=Math.min(w,h)
 if(short<5)return
 const source=d.slice(),levels=[]
 for(const size of [.003,.007,.015,.03,.06]){
  const r=Math.max(1,Math.round(short*size))
  if(levels.at(-1)?.r===r)continue
  const diag=Math.max(1,Math.round(r*.707))
  levels.push({r,diag,steps:[r*4,r*4*w,diag*(w+1)*4,diag*(w-1)*4]})
 }
 function smooth(x){x=clamp(x);return x*x*(3-2*x)}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=source[i],g=source[i+1],b=source[i+2]
  const l=.25*r+.65*g+.1*b
  if(l<148||!source[i+3])continue
  const chroma=Math.max(r,g,b)-Math.min(r,g,b)
  const brightness=smooth((l-148)/98)*(1-smooth((chroma-24)/100))
  if(!brightness)continue
  let total=0,red=0,green=0,blue=0,confidence=0
  const mx=Math.min(x,w-1-x),my=Math.min(y,h-1-y)
  for(const {r:radius,diag,steps} of levels){
   for(let k=0;k<4;k++){
    if(k===0?mx<radius:k===1?my<radius:Math.min(mx,my)<diag)continue
    const a=i-steps[k],z=i+steps[k]
    if(!source[a+3]||!source[z+3])continue
    const ar=source[a],ag=source[a+1],ab=source[a+2],zr=source[z],zg=source[z+1],zb=source[z+2]
    const gap=l-Math.max(.25*ar+.65*ag+.1*ab,.25*zr+.65*zg+.1*zb)
    if(gap<=12)continue
    const distance=Math.abs(ar-zr)+Math.abs(ag-zg)+Math.abs(ab-zb)
    const score=smooth((gap-12)/86)/(1+(distance/145)**2)
    const weight=score/(1+radius/(short*.015))
    total+=weight;confidence=Math.max(confidence,score)
    red+=(ar+zr)*weight;green+=(ag+zg)*weight;blue+=(ab+zb)*weight
   }
  }
  if(!total)continue
  const mix=brightness*confidence*(.12+.47*total/(total+.75))
  d[i]=r+mix*(red/(2*total)-r)
  d[i+1]=g+mix*(green/(2*total)-g)
  d[i+2]=b+mix*(blue/(2*total)-b)
 }
}

// Heal a small blemish using the local colour slope and texture of the nearest
// matching patch. Coordinates and radius scale with the final output.
function repairSpot(d,w,h,{x,y,r}){
 const cx=Math.round(x*(w-1)),cy=Math.round(y*(h-1)),R=Math.max(2,r*Math.min(w,h))
 const at=(a,b)=>4*(clamp(Math.round(a),0,w-1)+w*clamp(Math.round(b),0,h-1))
 let best=Infinity,dx=0,dy=0,offset=[0,0,0]
 for(let j=0;j<24;j++){
  const angle=j*Math.PI/12,u=Math.round(Math.cos(angle)*R*2.4),v=Math.round(Math.sin(angle)*R*2.4)
  if(cx+u<R||cy+v<R||cx+u>=w-R||cy+v>=h-R)continue
  const diff=[0,0,0];let score=0
  for(let n=0;n<24;n++){
   const a=cx+R*Math.cos(n*Math.PI/12),b=cy+R*Math.sin(n*Math.PI/12)
   const i=at(a,b),k=at(a+u,b+v)
   for(let c=0;c<3;c++){const z=d[i+c]-d[k+c];diff[c]+=z/24;score+=z*z}
  }
  if(score<best){best=score;dx=u;dy=v;offset=diff}
 }
 for(let j=Math.max(0,Math.floor(cy-R));j<=Math.min(h-1,cy+R);j++)
  for(let i=Math.max(0,Math.floor(cx-R));i<=Math.min(w-1,cx+R);i++){
   const distance=Math.hypot(i-cx,j-cy)/R
   if(distance>=1)continue
   let t=clamp((1-distance)/.36);t*=t*(3-2*t)
   const a=at(i,j),b=at(i+dx,j+dy)
   for(let c=0;c<3;c++)d[a+c]+=t*(d[b+c]+offset[c]-d[a+c])
  }
}
function softenSkin(d,w,h,amount){
 const base=blurRGB(d,w,h,Math.max(1,Math.round(Math.min(w,h)*(.002+.004*amount))))
 for(let i=0;i<d.length;i+=4){
  const r=base[i],g=base[i+1],b=base[i+2],y=.299*r+.587*g+.114*b
  const cr=.713*(r-y),cb=.564*(b-y)
  const skin=clamp((cr-3)/9)*clamp((54-cr)/14)*clamp((cb+44)/13)*clamp((7-cb)/9)*clamp((g-b+8)/10)*clamp((y-12)/30)
  if(!skin)continue
  const edge=Math.max(Math.abs(d[i]-r),Math.abs(d[i+1]-g),Math.abs(d[i+2]-b))
  const weight=amount*skin/(1+(edge/(14+amount*19))**3)
  for(let c=0;c<3;c++)d[i+c]+=(base[i+c]-d[i+c])*weight
 }
}
function detailBand(d,w,h,r,strength,haze=false){
 const base=blurRGB(d,w,h,Math.max(1,Math.round(Math.min(w,h)*r)))
 for(let i=0;i<d.length;i+=4){
  const l=.25*d[i]+.65*d[i+1]+.1*d[i+2]
  const average=.25*base[i]+.65*base[i+1]+.1*base[i+2]
  const diff=l-average,limit=haze?38:26
  const delta=strength*diff/(1+Math.abs(diff)/limit)*clamp(Math.min(l,255-l)/40)
  const air=haze?strength*clamp(Math.min(base[i],base[i+1],base[i+2])/230)*.52:0
  for(let c=0;c<3;c++)d[i+c]+=delta+air*(d[i+c]-224)
 }
}

function finishPortrait({data:d,width:w,height:h},s,src){
 const o=s.portrait||{},size=Math.min(w,h)
 const fine=o.even||o.noise?blurRGB(d,w,h,Math.max(1,Math.round(size*.002))):null
 const low=o.even?blurRGB(d,w,h,Math.max(2,Math.round(size*.011))):null
 const raw=src||d
 for(let i=0;i<d.length;i+=4){
 const r=raw[i],g=raw[i+1],b=raw[i+2],x=(i/4%w)/w,y=Math.floor(i/4/w)/h
 const skin=clamp((r-g-2)/16)*clamp((g-b+9)/16)*clamp((104-r+g)/35)*clamp((g-12)/30)
 const sky=clamp((b-r)/45)*clamp((b-g+10)/28)*clamp((.8-y)*4)
 const l=.25*d[i]+.65*d[i+1]+.1*d[i+2],base=.25*r+.65*g+.1*b
 let shift=((o.sky||0)*sky+(o.face||0)*skin+(o.direction||0)*(.5-x)+(o.shine||0)*-skin*clamp((l-150)/80))*.55
 for(const z of s.zones||[]){
 const weight=clamp((1-((x-z.x)/z.rx)**2-((y-z.y)/z.ry)**2)*2)
 shift+=weight*z.power*.65
 }
 for(let j=i;j<i+3;j++){
 let v=d[j]
 if(src)v+=skin*.7*((src[j]-base)-(v-l))
 if(low){const delta=low[j]-fine[j];v+=skin*o.even*.008*delta/(1+(delta/22)**2)}
 if(o.noise){const delta=fine[j]-d[j];v+=o.noise*.01*delta/(1+(delta/13)**2)}
 d[j]=v+shift*clamp(Math.min(l,255-l)/32)
 }
 }
}

// Normalized, independent portrait masks shared by preview, filmstrip and export.
// Local luminance, chroma and texture controls for automatic skin finishes.
const skinFinishes={
 bold:  {even:.74,color:.64,contrast:12,shine:1,warm:1.8},
 muse:  {even:.86,color:.90,contrast:-5,shine:2,warm:1.1},
 skin:  {even:.58,color:.68,contrast:0,shine:0,warm:0},
 glow:  {even:.68,color:.66,contrast:1,shine:10,warm:2.4},
 velvet:{even:.93,color:.86,contrast:-2,shine:-12,warm:.4}
}
// Rasterize normalized regions in a common code path for preview, gallery and worker.
function portraitRegions(faces,w,h){
 const face=new Uint8Array(w*h),under=new Uint8Array(w*h)
 function fill(poly,value){
  const pts=poly.map(([x,y])=>[x*w,y*h]),ys=pts.map(p=>p[1])
  const end=Math.min(h,Math.ceil(Math.max(...ys)))
  for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<end;y++){
   const xs=[]
   for(let k=0;k<pts.length;k++){
    const [x1,y1]=pts[k],[x2,y2]=pts[(k+1)%pts.length]
    if((y1>y)!==(y2>y))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))
   }
   xs.sort((a,b)=>a-b)
   for(let i=1;i<xs.length;i+=2)face.fill(value,y*w+clamp(Math.round(xs[i-1]),0,w),y*w+clamp(Math.round(xs[i]),0,w))
  }
 }
 for(const f of faces){
  fill(f.oval,255)
  for(const p of f.protect){
   const cx=p.reduce((n,a)=>n+a[0],0)/p.length,cy=p.reduce((n,a)=>n+a[1],0)/p.length
   fill(p.map(([x,y])=>[cx+(x-cx)*1.13,cy+(y-cy)*1.34]),0)
  }
  for(const line of f.eyes){
   const [x,y]=line[0],[x1,y1]=line.at(-1),dx=(x1-x)*w,dy=(y1-y)*h
   const width=Math.hypot(dx,dy)
   if(width<6)continue
   const nx=-dy/width,ny=dx/width
   // Follow the lower eyelid and taper the correction toward both corners.
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],steps=Math.ceil(Math.hypot((b[0]-a[0])*w,(b[1]-a[1])*h)*2)
    for(let j=0;j<steps;j++){
     const t=j/steps,u=(i-1+t)/(line.length-1),gain=Math.sin(Math.PI*u)**.7
     const px=(a[0]+(b[0]-a[0])*t)*w,py=(a[1]+(b[1]-a[1])*t)*h
     for(let v=0;v<width*.43;v+=.65){
      const xx=Math.round(px+nx*v),yy=Math.round(py+ny*v)
      if(xx<0||yy<0||xx>=w||yy>=h)continue
      const pos=yy*w+xx
      under[pos]=Math.max(under[pos],Math.round(255*gain*Math.exp(-(((v/width-.19)/.125)**2))))
     }
    }
   }
  }
 }
 const r=Math.max(1,Math.round(Math.min(w,h)*.004))
 function feather(a){
  const tmp=new Uint8Array(a.length)
  for(const [n,m,step,stride,src,out] of [[w,h,1,w,a,tmp],[h,w,w,1,tmp,a]]){
   for(let y=0;y<m;y++){
    const off=y*stride
    let sum=0
    for(let x=-r;x<n;x++){
     if(x+r<n)sum+=src[off+(x+r)*step]
     if(x-r>0)sum-=src[off+(x-r-1)*step]
     if(x>=0)out[off+x*step]=Math.round(sum/(2*r+1))
    }
   }
  }
 }
 feather(face);feather(under)
 return {face,under}
}

// Detect compact local color/luminance anomalies surrounded by intact skin.
// Save a small donor offset per point, never smooth the whole face to hide a spot.
function portraitSpots(fine,weights,w,h,regions){
 const found=[],size=Math.min(w,h),ring=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)])
 const lum=i=>.25*fine[i]+.65*fine[i+1]+.1*fine[i+2]
 for(const scale of [.008,.016,.028]){
  const r=Math.max(4,Math.round(size*scale)),step=Math.max(1,Math.floor(r/4))
  const offsets=ring.map(([x,y])=>Math.round(y*r)*w+Math.round(x*r))
  for(let y=2*r;y<h-2*r;y+=step)for(let x=2*r;x<w-2*r;x+=step){
   const j=y*w+x,i=j*4
   if(weights[j]<50||regions?.under[j]>10)continue
   const center=lum(i),red=fine[i]-fine[i+1]
   let sum=0,sq=0,rs=0,n=0,hits=0,best=Infinity,donor=0
   for(const off of offsets){
    if(weights[j+off]<115)continue
    const a=i+4*off,l=lum(a),color=fine[a]-fine[a+1]
    sum+=l;sq+=l*l;rs+=color;n++
    if(l-center>7||red-color>7)hits++
   }
   if(n<10||hits<9)continue
   const avg=sum/n,sd=Math.sqrt(Math.max(0,sq/n-avg*avg)),dark=avg-center,pink=red-rs/n
   if(sd>12||dark>53||pink>46||dark< -10)continue
   const score=Math.max((dark-10-sd*1.7)/20,(pink-7-sd*.6)/13)
   if(score<.19)continue
   for(const off of offsets){
    const a=i+off*4
    const cost=Math.abs(lum(a)-avg)+Math.abs(fine[a]-fine[a+1]-rs/n)
    if(weights[j+off]>150&&cost<best){best=cost;donor=off}
   }
   if(!donor)continue
   found.push({x:x/w,y:y/h,r:r/size,dx:((j+donor)%w-x)/w,dy:(Math.floor((j+donor)/w)-y)/h,score:clamp(score+.38)})
  }
 }
 const picks=[]
 for(const a of found.sort((a,b)=>b.score-a.score||a.r-b.r)){
  if(picks.length>=120)break
  if(!picks.some(b=>Math.hypot((a.x-b.x)*w,(a.y-b.y)*h)<Math.max(a.r,b.r)*size))picks.push(a)
 }
 return picks
}
function healPortraitSpots(d,fine,mask,layer,w,h){
 if(!layer.cleanSpots)return
 for(const p of layer.patches||[]){
  const x=Math.round(p.x*w),y=Math.round(p.y*h),r=Math.max(1,p.r*Math.min(w,h)*.84)
  const dx=Math.round(p.dx*w),dy=Math.round(p.dy*h)
  const donor=(y+dy)*w+x+dx
  if(donor<0||donor>=w*h)continue
  for(let yy=Math.max(0,Math.floor(y-r));yy<=Math.min(h-1,y+r);yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<=Math.min(w-1,x+r);xx++){
   if(xx+dx<0||xx+dx>=w||yy+dy<0||yy+dy>=h)continue
   const fall=clamp((1-Math.hypot(yy-y,xx-x)/r)*2)
   const j=yy*w+xx,k=fall*fall*(3-2*fall)*mask[j]/255*layer.cleanSpots/100*p.score*clamp(layer.amount/48)
   if(!k)continue
   const b=4*(j+dy*w+dx)
   for(let c=0;c<3;c++){
    const a=4*j+c,texture=clamp(d[b+c]-fine[b+c],-15,15)
    d[a]+=k*(fine[donor*4+c]+texture-d[a])
   }
  }
 }
}

// The first point is the iris centre. Optional remaining points clip to the eyelids.
function irisMap(layer,base,w,h){
 const map=new Uint8Array(w*h)
 for(const {points,radius} of layer.strokes){
  const [[u,v],...lid]=points,x=u*w,y=v*h,r=Math.max(1,radius*Math.min(w,h))
  const pupil=(layer.pupil??32)/100
  for(let j=Math.max(0,Math.floor(y-r));j<Math.min(h,y+r);j++)
   for(let i=Math.max(0,Math.floor(x-r));i<Math.min(w,x+r);i++){
    const dist=Math.hypot(i+.5-x,j+.5-y)/r
    if(dist>=1||dist<=pupil)continue
    if(lid.length){
     const a=(i+.5)/w,b=(j+.5)/h
     let inside=false
     for(let k=0,m=lid.length-1;k<lid.length;m=k++){
      const [p,q]=lid[k],[s,t]=lid[m]
      if((q>b)!==(t>b)&&a<p+(b-q)*(s-p)/(t-q))inside=!inside
     }
     if(!inside)continue
    }
    const n=j*w+i,l=base[n*4+1]
    const weight=clamp((1-dist)/.16)*clamp((dist-pupil)/.09)*clamp((240-l)/62)*clamp((l-5)/18)
    map[n]=Math.max(map[n],Math.round(255*weight))
   }
 }
 return map
}

function retouchPortrait(pic,layers,cache={}){
 const {data:d,width:w,height:h}=pic
 const size=Math.min(w,h)
 const active=Object.entries(layers).filter(([,l])=>l.amount&&l.strokes.length)
 const need=active.length>0
 if(need)cache.detail??=blurRGB(d,w,h,Math.max(1,Math.round(size*.002)))
 if(active.some(([id])=>['skin','even','micro','under','red','finish','heal','hair'].includes(id)))cache.tone??=blurRGB(d,w,h,Math.max(2,Math.round(size*.012)))
 for(const [id,layer] of active){
  if(!layer.amount||!layer.strokes.length)continue
  const finish=id==='finish'?skinFinishes[layer.style]:null
  if(layer.faces?.length&&cache.contours!==layer.faces){
   cache.regions=portraitRegions(layer.faces,w,h)
   cache.contours=layer.faces
  }
  const regions=layer.faces?.length?cache.regions:null
  const mask=portraitMap(layer,cache.detail,w,h,regions),amount=layer.amount/100
  if(id==='iris'){
   const tint=layer.tint||[91,146,153],mid=.25*tint[0]+.65*tint[1]+.1*tint[2]
   for(let j=0;j<mask.length;j++){
    if(!mask[j])continue
    const i=j*4,l=.25*d[i]+.65*d[i+1]+.1*d[i+2]
    const k=amount*mask[j]/255*clamp((240-l)/60)*clamp((l-5)/18)
    const light=(layer.light??24)*.55*clamp(l/50)
    for(let c=0;c<3;c++){
     const v=d[i+c],edge=clamp(v-cache.detail[i+c],-20,20)
     const color=(tint[c]-mid)*clamp((l+light)/Math.max(60,mid),0,1.25)-(v-l)
     d[i+c]=v+k*(light+color*(layer.colorMix??0)/100+edge*(layer.sharp??20)/100)
    }
   }
   continue
  }
  if(id==='finish'&&layer.professional)healPortraitSpots(d,cache.detail,mask,layer,w,h)
  if(id==='finish'&&['matte','glass'].includes(layer.style)){
   applyEditorial(d,cache.detail,cache.tone,mask,layer,w)
   continue
  }
  for(let j=0;j<mask.length;j++){
   if(!mask[j])continue
   const i=j*4,l=.25*d[i]+.65*d[i+1]+.1*d[i+2],k=amount*mask[j]/255
   const roll=clamp(Math.min(l,255-l)/48)
   const f=cache.detail,t=cache.tone
   const delta=t?(.25*(t[i]-f[i])+.65*(t[i+1]-f[i+1])+.10*(t[i+2]-f[i+2])):0
   const edge=1/(1+(delta/24)**4)
   const grain=f?l-(.25*f[i]+.65*f[i+1]+.10*f[i+2]):0
   for(let c=0;c<3;c++){
    const a=i+c,v=d[a]
    let shift=0
    switch(id){
     // Modify the middle frequency band while retaining the fine residual.
     case 'finish':{
      const crisp=layer.style==='crisp'
      const highlight=clamp((l-95)/115)*roll
      const mid=clamp(-delta,-18,18)
      const sheen=highlight*(crisp?17:6)
      const texture=grain*clamp(1-Math.abs(grain)/32)*(layer.pores??100)/100
      const balance=(t[a]-f[a]-delta)*.65*edge
      if(layer.professional){
       const style=finish||skinFinishes.skin
       const midGain=clamp(1-Math.abs(delta)/24)
       const volume=clamp((l-132)/95,-1,1)*style.contrast
       const light=(layer.lift||0)+volume+style.shine*clamp((l-138)/78)
       const fineGain=((layer.pores??100)-100)/100
       const micro=grain*fineGain*clamp(1-Math.abs(grain)/26)
       const even=(layer.evenTone??50)/100
       const local=even*(clamp(delta,-9,9)*.55*style.even+clamp(t[a]-f[a]-delta,-12,12)*style.color)
       const eye=(regions?.under[j]||0)/255*(layer.circles||0)/100
       const lift=eye*(clamp((192-l)*.32,0,36)+clamp(delta,0,9)+(l-v)*.17)
       shift=roll*edge*(light+style.warm*(c===0?1:c===1?0:-1)+micro+local*midGain+lift)
       break
      }
      if(finish){
       // Reduce uneven mid-frequency tones, retain fine detail and protect edges.
       const localColor=t[a]-f[a]-delta
       const volume=clamp((l-132)/95,-1,1)*finish.contrast
       const light=(layer.lift||0)+volume+finish.shine*clamp((l-138)/78)
       const residual=(v-f[a])*((layer.pores??100)/100-1)
       const color=finish.warm*(c===0?1:c===1?0:-1)
       shift=roll*edge*(light+color+delta*finish.even+clamp(localColor,-12,12)*finish.color+residual)
       break
      }
      if(layer.style==='adaptive'){
       const detailGain=((layer.pores??100)/100-1)*grain
       shift=roll*((layer.lift||0)+edge*(balance+delta*.65+detailGain))
       break
      }
      shift=balance+sheen+edge*(crisp?mid*.30:-mid*.58)+texture*(crisp?1.1:.3)+roll*(crisp?(l-110)*.08:(c===2?4:c===0?-3:1))
      break
     }
     case 'heal':
     case 'hair':{
      // Borrow local high frequencies without cloning the neighboring skin tone.
      const step=Math.max(2,Math.round(size*.009)),x=j%w,y=Math.floor(j/w)
      let best=Infinity,donor=i
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[2,1],[-2,-1],[1,-2],[-1,2]]){
       const X=x+dx*step,Y=y+dy*step
       if(X<0||X>=w||Y<0||Y>=h)continue
       const n=Y*w+X,u=n*4
       const score=Math.abs(t[u+1]-t[i+1])+mask[n]*.35+Math.abs(d[u+1]-f[u+1])*.35
       if(score<best){best=score;donor=u}
      }
      const sample=d[donor+c]-f[donor+c]
      shift=id==='hair'?f[a]+sample-v:t[a]+sample-v
      break
     }
     case 'brows':shift=clamp((v-f[a])*1.35,-26,26)-8*roll;break
     case 'lips':shift=(v-l)*.33+clamp(grain*.75,-14,14)+roll*(c===0?9:2);break
     case 'white':shift=clamp((l-55)/85)*(roll*19+(l-v)*.7);break
     case 'glow':shift=roll*clamp(l/175)*26;break
     case 'skin':{
      const preserve=(layer.pores??100)/100
      const residual=v-f[a]
      shift=edge*((t[a]-f[a])*.82+(preserve-1)*residual/(1+(grain/16)**2))
      break
     }
     case 'micro':shift=clamp(delta,-15,15)*edge*roll;break
     case 'red':{
      const redness=clamp(((f[i]-f[i+1])-(t[i]-t[i+1])+3)/15)
      shift=(t[a]-f[a]-delta)*redness*edge
      break
     }
     case 'even':shift=(t[a]-f[a]-delta)*.95*edge;break
     case 'under':shift=(Math.max(0,delta)*.6*edge+19)*roll+(l-v)*.15;break
     case 'shine':shift=-clamp((l-142)/94)*40;break
     case 'eyes':shift=clamp((v-cache.detail[a])*1.3,-30,30)+roll*8;break
     case 'teeth':shift=clamp((l-45)/85)*((l-v)*.85+roll*26);break
     case 'dodge':shift=roll*39;break
     case 'burn':shift=-roll*39;break
    }
    d[a]=v+shift*k
   }
  }
 }
 return pic
}

function portraitMap(layer,base,w,h,regions=layer.faces?.length?portraitRegions(layer.faces,w,h):null){
 if(layer.iris)return irisMap(layer,base,w,h)
 if(!layer.auto)return brushMap(layer,w,h)
 const mask=new Uint8Array(w*h),protect=!!skinFinishes[layer.style]
 for(let i=0;i<base.length;i+=4){
  const r=base[i],g=base[i+1],b=base[i+2],y=.299*r+.587*g+.114*b
  const cr=.713*(r-y),cb=.564*(b-y)
  const warm=clamp((cr-2)/10)*clamp((74-cr)/19)*clamp((10-cb)/14)*clamp((cb+61)/15)
  const lips=protect?clamp((g-b+7)/13)*clamp((115-r+g)/42):1
  const skin=lips*warm*clamp((g-b+12)/16)
  const confidence=regions?regions.face[i/4]*(.75+.25*skin):255*skin
  mask[i/4]=confidence*clamp((y-18)/36)*clamp((254-y)/24)
 }
 return brushMap(layer,w,h,mask)
}

// The global grade and local texture correction share an intensity control.
// Keep texture separate from the low-frequency color and lighting.
function applyEditorial(d,f,t,mask,layer,w){
 const matte=layer.style==='matte',strength=layer.amount/100
 const warmth=(layer.warmth??50)/50,glow=(layer.glow??50)/50,depth=(layer.depth??50)/50
 const pores=(layer.pores??100)/100,noise=(layer.grain??0)/100
 let seed=371
 for(let j=0;j<mask.length;j++){
  const i=j*4,y=.25*d[i]+.65*d[i+1]+.1*d[i+2],l=y/255
  const fine=.25*f[i]+.65*f[i+1]+.1*f[i+2]
  const delta=.25*t[i]+.65*t[i+1]+.1*t[i+2]-fine
  const mid=4*l*(1-l),skin=mask[j]/255,edge=1/(1+(delta/22)**4)
  const highlight=clamp((y-98)/108)*clamp((251-y)/45)
  const v=(j%w)/w-.5,u=Math.floor(j/w)/Math.ceil(mask.length/w)-.5
  const light=matte?(-depth*(30*(1-l)+21*(u*u+v*v))*mid+glow*highlight*7+3*(1-l)**5):
   (depth*(l-.44)*13+10)*mid+glow*highlight*(5+skin*19)
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const grain=(seed/4294967296-.5)*noise*15*mid
  for(let c=0;c<3;c++){
   const a=i+c,src=d[a],residual=src-f[a]
   const detail=residual/(1+(residual/18)**2)
   const color=mid*warmth*(matte?(c===0?3:c===1?0:-4):(c===0?9:c===1?1:-6))*(.36+.64*skin)
   const local=skin*edge*((t[a]-f[a]-delta)*.53+delta*(matte?.14:.54))
   const texture=detail*(skin*(pores-1)*1.8+(matte?.29:.13))
   const chroma=(y-src)*(matte?.23:.09)
   const adj=light+color+chroma+local+texture+grain
   d[a]=src+strength*adj*clamp((adj>0?255-src:src)/23)
  }
 }
}

// A normalized run-length mask keeps preview, project and export aligned.
function skyRuns(mask){
 const runs=[]
 for(let i=0;i<mask.length;){
  if(!mask[i]){i++;continue}
  const start=i
  while(mask[i])i++
  runs.push(start,i)
 }
 return runs
}
function readSky(m){
 const mask=new Uint8Array(m.w*m.h)
 for(let i=0;i<m.runs.length;i+=2)mask.fill(1,m.runs[i],m.runs[i+1])
 return mask
}
function skyGeometry(s){return JSON.stringify([s.crop||null,s.angle||0])}
function applySky({data:d,width:w,height:h},m,mask=readSky(m),overlay=false){
 const {exposure=0,light=0,contrast=0,high=0,shadow=0,whites=0,blacks=0,sat=0,temp=0,tint=0,vib=0}=m
 const gain=2**(exposure/50),slope=2**(contrast/100)
 for(let y=0;y<h;y++){
  const fy=clamp((y+.5)*m.h/h-.5,0,m.h-1),iy=Math.floor(fy),dy=fy-iy
  const a=iy*m.w,b=Math.min(iy+1,m.h-1)*m.w
  for(let x=0;x<w;x++){
   const fx=clamp((x+.5)*m.w/w-.5,0,m.w-1),j=Math.floor(fx),k=Math.min(j+1,m.w-1),dx=fx-j
   const t=(mask[a+j]*(1-dx)+mask[a+k]*dx)*(1-dy)+(mask[b+j]*(1-dx)+mask[b+k]*dx)*dy
   if(!t)continue
   const i=(y*w+x)*4,r=d[i],g=d[i+1],blue=d[i+2],l=.25*r+.65*g+.1*blue
   const v=(l*gain-118)*slope+118+light*.82+shadow*(1-l/255)**3*1.25+high*(l/255)**3*1.25+(whites*(l/255)**6+blacks*(1-l/255)**6)*.4
   const c=1+sat/100+vib/100*(1-(Math.max(r,g,blue)-Math.min(r,g,blue))/255)
   d[i]+=t*(v+(r-l)*c+temp*.6+tint*.2-r)
   d[i+1]+=t*(v+(g-l)*c-tint*.48-g)
   d[i+2]+=t*(v+(blue-l)*c-temp*.62+tint*.2-blue)
   if(overlay){d[i]+=(255-d[i])*.55*t;d[i+1]*=1-.48*t;d[i+2]*=1-.36*t}
  }
 }
}

// Bake only pixel-local operations. Neighbourhood filters still use grade().
function cameraTable(s,ref){
 const pic=new ImageData(65*65,65),d=pic.data
 for(let i=0,j=0;i<d.length;i+=4,j++){
  d[i]=j%65*4;d[i+1]=Math.floor(j/65)%65*4;d[i+2]=Math.floor(j/4225)*4;d[i+3]=255
 }
 grade(pic,s,ref?{...ref,filmGrain:0}:ref,0)
 return d
}
// Tetrahedral interpolation without WebGL. Four weights add to four, so
// ten bits per component suffice, including the interpolation accumulator.
let previewTable
function packTable(d){
 const table=new Uint32Array(d.length/4)
 for(let i=0,j=0;i<d.length;i+=4,j++)table[j]=d[i]|d[i+1]<<10|d[i+2]<<20
 return table
}
function applyTable(pic,table,grain){
 const d=pic.data
 let seed=1779033703
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],p=(r>>2)+65*(g>>2)+4225*(b>>2)
  let a=r===255?4:r&3,c=g===255?4:g&3,e=b===255?4:b&3,x=1,y=65,z=4225,t
  if(a<c){t=a;a=c;c=t;t=x;x=y;y=t}
  if(c<e){t=c;c=e;e=t;t=y;y=z;z=t}
  if(a<c){t=a;a=c;c=t;t=x;x=y;y=t}
  const v=table[p]*(4-a)+table[p+x]*(a-c)+table[p+x+y]*(c-e)+table[p+4291]*e
  d[i]=(v&1023)*.25;d[i+1]=((v>>>10)&1023)*.25;d[i+2]=(v>>>20)*.25
  if(grain){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const l=(d[i]+2*d[i+1]+d[i+2])/1020
   const n=(((seed>>>24)+((seed>>>16)&255)+((seed>>>8)&255))-382.5)/128*grain*(.25+3*l*(1-l))
   d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
 }
}
