// Integrate the complete published Ardor home by Visuvate (Framer Marketplace).
import {readFileSync as read,writeFileSync as write,mkdirSync,cpSync} from 'node:fs'
import {createHash} from 'node:crypto'
let source=process.argv[2]?read(process.argv[2],'utf8'):await(await fetch('https://ardor.framer.website/')).text()
if(createHash('sha256').update(source).digest('hex')!=='cb0d9f003bcaacbd0b0bf584c7aac049183a53d44bc1d68f6e61840aca144bd1')throw Error('Confira a nova versão da Ardor.')
const images={}
for(const [ids,list] of [
 ['NRjipS3 wxfGA9M SVTxiCm',[1288,1288,1279]],
 ['evC92SK xHiDpsC y1lZhfI zRLGOzt xRwybyx 9dUtRm7 j2Jeham gwvrpBW',[1245,1280,1282,1281,1279,1286,1275,1261]],
 ['cTlZeGU SOdc2tU 4EAkkEA Y1XvQTJ M6IP34B 7mzWQKP RKvGhn3',[1282,1288,1281,1275,1286,1286,1286]],
 ['lJ3zev5 ZXlfAbd un9Styu hjw0llo rpgXETB xA7RPUk qHzPlLY PyJkwvj',[1279,1280,1275,1288,1280,1261,1046,1281]],
 ['qAoCG1r E8apTt5 kkXmx46 HxbHZZL luYM4DP BdWAvFv 42GQra9 yRflnbf PSov35a ArSwlTb',[1245,1279,1282,1046,1279,1280,1245,1282,1288,1261]],
 ['sqE9O6q BvOYUAj D5qXayf ep4cKvV 7vhtkLh lErkZtL re4Yic3 yeydoeG hASyp1O WjDc5cB tiFgVzJ nngT9xM',[1281,1286,1245,1279,1288,1280,1046,1282,1280,1261,1046,1282]]
])ids.split(' ').forEach((key,i)=>images[key]='/img/'+list[i]+'.webp')
source=source.replace(/<script async src="https:\/\/events.framer.com[^>]+><\/script>/g,'')
.replace(/<title>.*?<\/title>/,'<title>STUU — A foto já nasce pronta.</title>')
.replace(/<meta [^>]*(?:Ardor|ardor.framer.website|og:image|twitter:image)[^>]*>/g,'')
.replace('<html dir','<html lang="pt-BR" dir').replace('https://ardor.framer.website/','https://stu-fotografia.vercel.app/')
.replace(/<img [^>]+>/g,tag=>{
 const img=images[tag.match(/images\/(.{7})/)?.[1]]
 return img?tag.replace(/ (?:srcset|sizes|alt)="[^"]*"/g,'').replace(/src="[^"]*"/,'alt="" src="'+img+'"'):tag
})
.replace('</head>','<meta name="description" content="Fotografe com presets ao vivo, edite e entregue suas fotos com a STUU."><meta property="og:image" content="https://stu-fotografia.vercel.app/img/1288.webp"><link rel="preload" as="image" href="/img/1288.webp"><style>[data-framer-name="Loader"]{display:none!important}</style><script>window.__ardorLoaderT=performance.now()-60000</script><link rel="stylesheet" href="/stu.css"></head>')
.replace('</body>','<script src="/integrate.js"></script></body>')
mkdirSync('dist',{recursive:true});cpSync('img','dist/img',{recursive:true})
write('dist/index.html',source)
write('dist/integrate.js','(()=>{const photos='+JSON.stringify(images)+',copy='+read('copy.json','utf8')+';\n'+read('integrate.js','utf8')+'\n})()')
cpSync('stu.css','dist/stu.css')
