const {timingSafeEqual,createHash}=require('node:crypto')
const {Readable}=require('node:stream')
const {pipeline}=require('node:stream/promises')
const base='https://retoucher.hz.labs.retouch4.me/api/v1/retoucher/'
const digest=v=>createHash('sha256').update(v).digest()
const limit=4100000
const tasks=[
 ['Heal',0,1],['Mattifier',0,.28],['Dodge Burn',2,1,.2],
 ['Skin Tone',0,.75,.75],['Portrait Volumes',0,.45],
 ['Eye Vessels',0,.6],['Eye Brilliance',0,.4],['White Teeth',0,.25,.25]
]
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const token=process.env.RETOUCH_TOKEN?.trim(),access=process.env.NEO1_RETOUCH_ACCESS?.trim()
 const enabled=!!token&&!!access&&access.length>=24&&access!==token
 const fail=status=>res.status(status).json({error:status})
 if(req.method==='GET')return res.status(200).json({enabled})
 if(req.method!=='POST')return fail(405)
 if(!enabled)return fail(503)
 if(!timingSafeEqual(digest(req.headers['x-studio-access']||''),digest(access)))return fail(403)
 const action=req.headers['x-operation'],id=req.headers['x-job']
 if(action==='auth')return res.status(200).json({ok:true})
 const options={redirect:'error',signal:AbortSignal.timeout(25000)}
 try{
  if(action==='start'){
   const key=req.headers['idempotency-key'],mask=req.headers['x-modules']
   if(!/^[0-9a-f-]{36}$/.test(key||'')||!/^1[01]{7}$/.test(mask||''))return fail(400)
   const bytes=req.body
   if(!Buffer.isBuffer(bytes)||bytes.length>limit||bytes[0]!==255||bytes[1]!==216)return fail(400)
   const selected=tasks.flatMap(([Plugin,Scale,Alpha1,Alpha2],i)=>mask[i]==='1'?[{Plugin,Scale,Alpha1,Alpha2}]:[])
   const form=new FormData()
   form.append('token',token)
   form.append('file',new Blob([bytes],{type:'image/jpeg'}),'portrait.jpg')
   form.append('payload',JSON.stringify({mode:'professional',tasks:selected}))
   const response=await fetch(base+'start',{...options,method:'POST',body:form,headers:{'Idempotency-Key':key}})
   const result=await response.json()
   if(!response.ok||result.status!==200||!/^[a-zA-Z0-9_-]{12,96}$/.test(result.id||''))return fail(502)
   return res.status(200).json({id:result.id})
  }
  if(!/^[a-zA-Z0-9_-]{12,96}$/.test(id||''))return fail(400)
  if(action==='status'){
   const response=await fetch(base+'status/'+id,options)
   const result=await response.json()
   if(!response.ok||result.status!==200||typeof result.state!=='string'||!Number.isFinite(result.progress))return fail(502)
   return res.status(200).json({state:result.state,progress:result.progress})
  }
  if(action!=='result')return fail(400)
  const response=await fetch(base+'getFile/'+id,options)
  if(!response.ok||!response.body)return fail(502)
  res.setHeader('Content-Type','application/octet-stream')
  await pipeline(Readable.fromWeb(response.body),res)
 }catch{if(!res.headersSent)return fail(502);res.destroy()}
}
