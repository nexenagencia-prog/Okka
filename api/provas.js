const {randomBytes,createHash}=require('node:crypto')
const sharp=require('sharp')
const hash=s=>createHash('sha256').update(s).digest('hex')
const opts={access:'private',addRandomSuffix:false,allowOverwrite:false,cacheControlMaxAge:60}
const day=86400000
async function remove(blob,id){
 // Remove the permission record first. Reads always bypass the storage cache.
 await blob.del('links/'+id+'.json')
 const files=await blob.list({prefix:'previews/'+id+'/',limit:200})
 if(files.blobs.length)await blob.del(files.blobs.map(b=>b.url))
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Robots-Tag','noindex, noarchive')
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 const fail=code=>res.status(code).json({error:code})
 try{
  const blob=await import('@vercel/blob')
  if(req.method==='GET'&&req.headers['user-agent']==='vercel-cron/1.0'){
   const files=await blob.list({prefix:'links/',limit:500})
   for(const file of files.blobs.filter(b=>Date.now()-new Date(b.uploadedAt).getTime()>7*day).slice(0,30))
    await remove(blob,file.pathname.slice(6,-5))
   return res.json({ok:true})
  }
  if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json')return fail(405)
  if(req.headers.origin!=='https://'+req.headers.host)return fail(403)
  const {op,owner,key,index,count,title,photo,presentation}=req.body||{}
  const valid=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
  if(op==='start'){
   if(presentation!==undefined&&!['editorial','classic'].includes(presentation))return fail(400)
   if(!Number.isInteger(count)||count<1||count>150||typeof title!=='string'||title.length>90)return fail(400)
   const ip=hash(process.env.BLOB_READ_WRITE_TOKEN+"|"+(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim()).slice(0,16)
   const recent=await blob.list({prefix:'links/',limit:500})
   if(recent.blobs.length>=500||recent.blobs.filter(b=>b.pathname.startsWith('links/'+ip)&&Date.now()-new Date(b.uploadedAt).getTime()<3600000).length>=10)return fail(429)
   const secret=ip+randomBytes(24).toString('hex'),id=ip+hash(secret).slice(0,48)
   const expires=Date.now()+7*day
   await blob.put('links/'+id+'.json',JSON.stringify({count,title,expires,presentation:presentation==='editorial'?'editorial':'classic'}),{...opts,contentType:'application/json'})
   return res.json({owner:secret,key:id,expires})
  }
  const id=['read','thumb'].includes(op)?key:valid(owner)?owner.slice(0,16)+hash(owner).slice(0,48):null
  if(!valid(id))return fail(404)
  if(op==='remove'){await remove(blob,id);return res.json({ok:true})}
  const read=path=>blob.get(path,{access:'private',useCache:false})
  const data=await read('links/'+id+'.json')
  if(!data?.stream)return fail(404)
  const meta=await new Response(data.stream).json()
  if(Date.now()>=meta.expires)return fail(410)
  if(op==='read'&&index===undefined)return res.json(meta)
  if(!Number.isInteger(index)||index<0||index>=meta.count)return fail(400)
  const path='previews/'+id+'/'+index+'.jpg'
  if(op==='put'){
   if(typeof photo!=='string'||photo.length>1800000||!photo.startsWith('/9j/'))return fail(400)
   let bytes
   try{
    const img=sharp(Buffer.from(photo,'base64'),{limitInputPixels:1600*1600})
    const info=await img.metadata()
    if(info.format!=='jpeg'||Math.max(info.width,info.height)>1280)return fail(400)
    bytes=await img.jpeg({quality:82}).toBuffer()
   }catch{return fail(400)}
   await blob.put(path,bytes,{...opts,contentType:'image/jpeg'})
   return res.json({ok:true})
  }
  if(!['read','thumb'].includes(op))return fail(400)
  const img=await read(path)
  if(!img?.stream)return fail(404)
  res.setHeader('Content-Type','image/jpeg')
  const bytes=Buffer.from(await new Response(img.stream).arrayBuffer())
  if(op==='thumb')return res.end(await sharp(bytes,{limitInputPixels:1280*1280}).resize({width:360,height:360,fit:'inside',withoutEnlargement:true}).jpeg({quality:77}).toBuffer())
  return res.end(bytes)
 }catch(e){console.error('Falha nas prévias',e.name);return fail(503)}
}
