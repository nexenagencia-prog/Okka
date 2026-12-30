// Ardor by Visuvate, Framer Marketplace. Integrate the published home page
// into STU, without distributing the template through the source repository.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const original='https://ardor.framer.website/'
const html=process.argv[2]?await readFile(process.argv[2],'utf8'):await (await fetch(original)).text()
if(createHash('sha256').update(html).digest('hex')!=='cb0d9f003bcaacbd0b0bf584c7aac049183a53d44bc1d68f6e61840aca144bd1') throw Error('A versão da Ardor mudou. Revise antes de publicar.')
const integration=`<style>[data-framer-name="Headline Row"]{transform:translateZ(0);z-index:7!important}</style><script>
(()=>{
 const editor='https://stu-estudio.vercel.app/'
 const update=()=>{
  for(const p of document.querySelectorAll('p')){
   if(p.textContent.trim()==='Ardor'&&p.childElementCount===0)p.textContent='STU'
  }
  for(const a of document.querySelectorAll('a[href]')){
   if(a.getAttribute('aria-label')==='Ardor, home')a.setAttribute('aria-label','STU, home')
   if(a.origin===location.origin&&a.pathname==='/contact'){
    a.href=editor
    a.setAttribute('aria-label','Abrir editor STU')
   }
  }
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(a?.href===editor){e.preventDefault();e.stopImmediatePropagation();location.assign(editor)}
 },true)
 new MutationObserver(update).observe(document.body,{childList:true,subtree:true})
 update()
})()
</script>`
const page=html.replace(/<script async src="https:\/\/events\.framer\.com[^>]*><\/script>/g,'')
 .replaceAll('https://ardor.framer.website/','https://stu-fotografia.vercel.app/')
 .replace(/<title>[^<]*<\/title>/,'<title>STU · Ardor</title>')
 .replace('</body>',integration+'</body>')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',page)
