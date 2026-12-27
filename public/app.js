const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('.hamburger'), nav=$('#nav')
function setMenu(open){
 menu.setAttribute('aria-expanded',open)
 menu.setAttribute('aria-label',open?'Close menu':'Open menu')
 nav.classList.toggle('open',open)
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}})
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)})
const dialog=$('#screen'), video=dialog.querySelector('video')
let last,timeout
function toast(msg){$('.notice').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('.notice').textContent='',3300)}
if(video.canPlayType('video/mp4'))for(const btn of all('[data-play]')){
 btn.hidden=false
 btn.onclick=()=>{
  last=btn
  const {play,label,more}=btn.dataset
  video.src='/assets/'+play+'.mp4';video.muted=true
  video.setAttribute('aria-label',label)
  $('#now').textContent=label
  $('#movie-more').href=more
  $('#movie-more').textContent=play==='reel'?'Explore the work':'How I made it'
  $('.movieinfo span').textContent=play==='reel'?'Silent showreel':'Silent excerpt'
  dialog.showModal()
  video.play().catch(()=>{})
 }
}
video.onerror=()=>{if(dialog.open){$('#now').textContent='Playback unavailable';$('.movieinfo span').textContent='See the stills and direction notes.'}}
dialog.querySelector('.x').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();last?.focus({preventScroll:true})})
$('#movie-more').onclick=()=>dialog.close()
async function copy(t,success='Copied'){
 try{await navigator.clipboard.writeText(t);toast(success)}
 catch{
  const box=document.createElement('textarea');box.value=t;box.style.cssText='position:fixed;top:4px;left:4px;opacity:.01;';document.body.append(box);box.select()
  if(document.execCommand('copy'))toast(success);else window.prompt('Copy this text',t)
  box.remove()
 }
}
all('.copy').forEach(b=>b.onclick=()=>copy(location.origin+location.pathname+(b.closest('#method')?'#method':''),'Link copied'))
if($('[data-bio]'))$('[data-bio]').onclick=()=>copy($('#bio').textContent,'Bio copied')
function choose(selector,k,states){
 const root=$(selector);if(!root)return
 const btns=[...root.querySelectorAll('button')]
 function update(b){
  const [src,alt,copy,pal]=states[b.dataset[k]]
  const img=new Image();img.src='/assets/'+src+'.webp';img.alt=alt
  root.querySelector('img').replaceWith(img)
  btns.forEach(n=>n.setAttribute('aria-pressed',n===b))
  root.querySelector('p').textContent=copy
  if(pal)root.querySelector('.swatch').replaceChildren(...pal.split(' ').map(c=>{const i=document.createElement('i');i.style.backgroundColor='#'+c;i.title='#'+c;return i}))
 }
 btns.forEach(btn=>btn.onclick=()=>update(btn));update(btns[0])
}
choose('[data-study]','ref',{
 'good-pocket':['good-pocket','The finished shot of the greyhound sitting tall','The blue window separates the sweater from the chair. Keep that contrast when the dog turns.','015F9B 052D5E 0F1829 3D4B5F 391A02 908884'],
 dog:['dog','Three angles of the greyhound in a cable-knit sweater','The collar sits high on the neck. I check the edge of the knit and the length of the sleeves across angles.','221F21 41383A 66534B 9D8473 DEC9AF F8E8D8'],
 set:['set','Two reference angles of the empty chair','I chose the front view. The arms frame the paws and leave the sweater visible from collar to cuff.','031226 082A50 075A93 371A0F 784203 B57323']
})
choose('[data-demo]','choice',{
 walk:['pocket','The greyhound in profile','The brief is to show how the sweater fits. I’d lead with the walk so you can see the length of the knit.'],
 pose:['good-pocket','A greyhound holding a formal pose in the chair','The portrait lands the joke sooner. If the brief is about the fit, I’d ask the room what they remember first. The dog or the sweater?']
})
const kind = $('#enquiry #kind')
if (kind) {
 const hints = {
  consulting:'Bring a brief, a difficult cut or a production question.',
  film:'Tell us about your product, audience and launch.',
  speaking:'Include your event date, location and audience.',
  workshop:'Tell me about your team and the skill you want to practise.',
  partnership:'Describe your brand and what you want to make together.'
 }
 const url = new URL(location.href)
 const type = url.searchParams.get('type')
 if (Object.hasOwn(hints, type)) kind.value = type
 function describeTopic() {
  $('#topicHint').textContent = hints[kind.value]
  url.searchParams.set('type', kind.value)
  history.replaceState(null, '', url.pathname + url.search + url.hash)
 }
 kind.addEventListener('change', describeTopic)
 describeTopic()
}
