(()=>{
 const key='okka.profile.v1', mark=$('mark'), brand=mark.querySelector('svg').cloneNode(true)
 let user={name:'Okka',image:'',fit:'cover'}
 try{
  const stored=JSON.parse(localStorage.getItem(key))
  if(stored?.name && typeof stored.name==='string'){
   user.name=stored.name
   if(/^data:image\/(png|webp|jpeg);base64,/.test(stored.image))user.image=stored.image
   if(stored.fit==='contain')user.fit='contain'
  }
 }catch{}
 function avatar(el,profile){
  if(!profile.image){el.replaceChildren(brand.cloneNode(true));return}
  const img=new Image()
  img.alt='';img.src=profile.image;img.style.objectFit=profile.fit
  el.replaceChildren(img)
 }
 function paintProfile(){
  $('studio').textContent=user.name
  $('identity').title=user.name+' · Editar perfil'
  $('identity').classList.toggle('custom',user.name!=='Okka')
  avatar(mark,user);avatar($('mobileAvatar'),user)
 }
 function editProfile(){
  let draft={...user}
  show('Editar perfil',`
   <div id="profileTools">
    <button id="avatarPreview" title="Escolher foto ou logo" aria-label="Escolher foto ou logo"></button>
    <div><button id="pickAvatar">Enviar foto ou logo</button><button id="clearAvatar">Remover imagem</button></div>
   </div>
   <input id="avatarFile" type="file" accept="image/*" hidden>
   <div id="fitOptions"><button id="portraitFit">Foto</button><button id="logoFit">Logo inteiro</button></div>
   <label for="studioName">Seu nome ou nome do estúdio</label>
   <input id="studioName" maxlength="52" placeholder="Nome do estúdio" autocomplete="off">
   <p class="note">Este perfil fica salvo apenas neste navegador.</p>
   <p id="profileError" role="alert"></p>
   <button id="saveProfile" class="on">Salvar perfil</button>`)
  const field=$('studioName'),file=$('avatarFile'),save=$('saveProfile'),error=$('profileError')
  field.value=draft.name
  function refresh(){
   avatar($('avatarPreview'),draft)
   $('clearAvatar').hidden=$('fitOptions').hidden=!draft.image
   $('portraitFit').classList.toggle('on',draft.fit==='cover')
   $('logoFit').classList.toggle('on',draft.fit==='contain')
  }
  refresh()
  $('portraitFit').onclick=()=>{draft.fit='cover';refresh()}
  $('logoFit').onclick=()=>{draft.fit='contain';refresh()}
  $('avatarPreview').onclick=$('pickAvatar').onclick=()=>file.click()
  $('clearAvatar').onclick=()=>{draft.image='';error.textContent='';refresh()}
  file.onchange=async()=>{
   const image=file.files[0];if(!image)return
   file.value='';save.disabled=true;error.textContent='Preparando imagem…'
   try{
    const c=surface(await decode(image),0,384)
    if(!save.isConnected)return
    draft.image=c.toDataURL('image/webp',.94)
    draft.fit=image.type==='image/png'||c.width>c.height*1.4?'contain':'cover'
    error.textContent='';refresh()
   }catch{error.textContent='Não foi possível abrir a imagem. Tente JPG, PNG ou WebP.'}
   finally{save.disabled=false}
  }
  save.onclick=()=>{
   draft.name=field.value.trim()
   if(!draft.name){error.textContent='Digite um nome para o perfil.';field.focus();return}
   try{localStorage.setItem(key,JSON.stringify(draft))}
   catch{error.textContent='Não foi possível salvar. Verifique o espaço e as permissões do navegador.';return}
   user=draft;paintProfile();modal.close();notify('Perfil atualizado')
  }
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click()}
  modal.scrollTop=0
 }
 mark.title='Editar perfil';mark.onclick=$('identity').onclick=editProfile
 paintProfile()
})()
