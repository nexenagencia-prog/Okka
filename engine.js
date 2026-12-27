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
function grade(pic,s,ref,ev){
 const {data:d,width:w,height:h}=pic,k=ref&&!ref.curves?s.mix/100:0
 if(ref?.curves)transfer(d,ref.curves,s.mix/100)
 const color=ref?.[3]?.[0]??-.14,gain=2**((s.exposure/50)*.62),cont=2**(s.contrast/95+k*.25)
 const table=new Float32Array(1024)
 for(let j=0;j<256;j++){
 let l=j/255,low=(1-l)**3,high=l**3
 let v=(j*gain-118)*cont+118+s.light*.82+s.shadow*low*1.25+s.high*high*1.25
 if(k){
 let a=clamp(1-l*2),b=clamp(l*2-1),m=1-a-b
 let target=ref[0][0]*a+ref[1][0]*m+ref[2][0]*b
 v+=k*((target-j)*.33-6+low*18)
 for(let c=1;c<=3;c++)table[j*4+c]=k*(ref[0][c]*a*2.15+ref[1][c]*m*1.65+ref[2][c]*b*.9)
 }
 table[j*4]=v
 }
 let stride=w*4,sharp=s.sharp/70
 for(let y=0;y<h;y++){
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
 if(s.gradient)linearMask(pic,s.gradient)
 return pic
}
if(typeof document==='undefined')onmessage=({data:p})=>{
 grade(p.pic,p.s,p.ref,p.ev)
 postMessage(p.pic,[p.pic.data.buffer])
}

// Both endpoints are stored relative to the displayed, straightened frame.
function linearMask({data,width,height},{x1,y1,x2,y2,power}){
 const dx=(x2-x1)*width,dy=(y2-y1)*height,len2=dx*dx+dy*dy
 if(!power||len2<.01)return
 const inc=dx/len2,amount=2**(power/2.2)-1
 for(let y=0;y<height;y++){
  let t=((y+.5-y1*height)*dy+(.5-x1*width)*dx)/len2
  for(let i=y*width*4,end=i+width*4;i<end;i+=4,t+=inc){
   if(t>=1)continue
   const u=clamp(1-t),v=amount*u*u*(3-2*u)
   for(let c=i;c<i+3;c++){
    const a=data[c]
    data[c]=v<0?a*(1+v):a*(1+v)/(1+v*a/255)
   }
  }
 }
}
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
function transfer(d,curves,mix){
 const samples=sampleRGB(d)
 if(samples.length<12||!mix)return
 const grid=new Float32Array(17**3*3)
 for(let i=0;i<grid.length;i+=3){
  const n=i/3
  grid[i]=(n%17)*16;grid[i+1]=(Math.floor(n/17)%17)*16;grid[i+2]=Math.floor(n/289)*16
 }
 for(let pass=0;pass<axes.length;pass++){
  const axis=axes[pass],[a,b,c]=axis,target=curves[pass],src=quantiles(samples,axis)
  const norm=a*a+b*b+c*c,scale=pass===0?.84:pass<3?.68:pass<6?.52:.38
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
