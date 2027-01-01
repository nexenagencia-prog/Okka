const editor='https://stu-estudio.vercel.app/'
const zones='section,footer,[data-framer-name="Loader"],[data-framer-name="Header"]'
const done=new WeakMap()
function translate(n){
 const parent=n.parentElement
 if(!parent||parent.closest('style,script,svg')||done.get(n)===n.data)return
 const section=parent.closest(zones)
 const k=section?.id||section?.dataset.framerName||'Header'
 const key=n.data.trim(), dict=copy[k]||copy.Header
 let value=dict[key]
 if(k==="process"&&key==="a"&&parent.previousElementSibling?.previousElementSibling)value="como"
 if(k==="agency"&&parent.closest("h3")){if(key==="the")value=parent.parentElement.children.length===5?"o":"suas";if(key==="at")value="agora";if(key==="long")value="seu";if(key==="Work")value="Compartilhe";if(key==="on")value="agora"}
 if(!value&&key==='Ardor')value='STUU'
 if(!value&&['agency','Footer','Header'].includes(k)&&/^\d\d:\d\d$/.test(key)&&!dict[key]&&!['09:15','11:00','13:30','15:45','17:30'].includes(key))value=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})
 if(typeof value==='string'){n.data=n.data.replace(key,value);done.set(n,n.data)}
}
function media(el){
 const src=el.getAttribute('src')||''
 const img=photos[src.match(/images\/(.{7})/)?.[1]]
 if(img){el.removeAttribute('srcset');el.removeAttribute('sizes');el.alt='';el.src=img}
}
function update(el){
 if(el.nodeType===3)return translate(el)
 if(el.nodeType!==1)return
 if(el.matches('img'))media(el)
 el.querySelectorAll('img').forEach(media)
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 while(walker.nextNode())translate(walker.currentNode)
}
const map={'/work':'work','/services':'services','/journal':'journal','/agency':'agency','/':'top'}
function dest(a){
 const path=a.pathname
 if(a.closest('[data-framer-name="Header"]')&&a.hostname==='visuvate.com')return editor
 if(a.closest('footer')&&a.hostname==='visuvate.com')return ({Captura:'#work',Cor:'#feature',Retoque:'#services'})[a.textContent.trim()]||editor
 if(path==='/contact'||a.protocol==='mailto:'||a.protocol==='tel:'||path.startsWith('/legal/')||path.startsWith('/journal/')||path.startsWith('/work/'))return editor
 if(a.origin!==location.origin)return null
 if(path==='/services'&&a.hash)return '#'+({'#brand-campaigns':'work','#social-creators':'feature','#paid-media':'services','#launches':'process'}[a.hash]||'services')
 if(path==='/'&&a.hash)return a.hash
 return map[path]?'#'+map[path]:null
}
window.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a)return
 const target=dest(a)
 if(!target)return
 e.preventDefault();e.stopImmediatePropagation()
 if(target===editor)return location.assign(editor)
 const menu=a.closest('[data-framer-name="Open"]')?.querySelector('[data-framer-name="Menu button"]')
 if(menu)menu.click()
 const section=document.getElementById(target.slice(1))
 if(section)setTimeout(()=>{section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});history.replaceState(null,'',target)},menu?480:0)
},true)
const observer=new MutationObserver(events=>{
 for(const e of events){
  if(e.type==='attributes')media(e.target)
  else if(e.type==='characterData')translate(e.target)
  else e.addedNodes.forEach(update)
 }
})
observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['src']})
update(document.getElementById('main'))
