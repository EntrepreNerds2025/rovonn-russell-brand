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
  video.src='/director/assets/'+play+'.mp4';video.muted=true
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
  const img=new Image();img.src='/director/assets/'+src+'.webp';img.alt=alt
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
const form=$('#enquiry')
if(form){
 const kind=$('#kind'),fields=$('#fields'),panel=$('#draft'),body=$('#body'),next=$('#proceed'),url=new URL(location.href)
 const labels={
  film:['What product or service should we film?','When do you plan to launch?','What should viewers do after watching?'],
  consulting:['What is your team working on?','Which decision do you want help with?'],
  workshop:['How many people are on the team?','What challenge should we work through?','Preferred timing (optional)'],
  speaking:['Who is the audience?','What date or time frame do you have in mind?','Event name, location or format (optional)'],
  partnership:['Which brand or product is involved?','What would you like to make together?','Target timing (optional)']
 }
 const about={consulting:'Let’s look at a brief, a cut or the way your team reviews AI video.',workshop:'Bring one brief your team is working through. We’ll design the session around it.',speaking:'Tell me about the room and the date. I’ll reply to discuss the fit and availability.',film:'I handle production through Unbound Studios. Prepare your brief here, then take it to a studio call.',partnership:'I’m interested in creative partnerships that let people see a product at work.'}
 const film={'good-pocket':'Good Pocket','seen-eyewear':'Seen Eyewear',hush:'Hush'}[url.searchParams.get('film')]
 const saved={}
 let previous=''
 function draw(){
  if(previous)saved[previous]=[...fields.querySelectorAll('textarea,input')].map(n=>n.value)
  const k=kind.value;previous=k;panel.hidden=true;fields.replaceChildren()
  $('#context').textContent=about[k]
  labels[k].forEach((q,i)=>{
   const lab=document.createElement('label'),n=document.createElement(i===1&&k!=='film'&&k!=='speaking'||i===2&&k==='film'?'textarea':'input')
   n.id=n.name=k+i;lab.setAttribute('for',n.id);lab.textContent=q;n.required=!q.includes('optional');n.rows=3;n.maxLength=420
   if(k==='workshop'&&!i){n.type='number';n.min='1';n.step='1'}
   n.value=saved[k]?.[i]||''
   fields.append(lab,n)
  })
  $('#delivery').textContent=k==='film'?'You can copy your brief and take it to Unbound’s calendar. Nothing is submitted here.':'Review your draft before opening your email app. Nothing is sent by this page.'
  $('#prepare').textContent=k==='film'?'Prepare my brief':'Review email'
  url.searchParams.set('type',k)
  history.replaceState(null,'',url.pathname+url.search)
 }
 if(Object.hasOwn(labels,url.searchParams.get('type')))kind.value=url.searchParams.get('type')
 kind.onchange=draw;draw()
 const message=()=>['Hi Rovonn,','',kind.selectedOptions[0].textContent,...(url.searchParams.get('topic')==='atlas'&&['consulting','workshop'].includes(kind.value)?['Topic: Atlas and AI video production']:[]),...(typeof film==='string'&&['film','workshop'].includes(kind.value)?['Reference film: '+film]:[]),'',...[...fields.querySelectorAll('input,textarea')].filter(n=>n.value.trim()).map(n=>n.labels[0].textContent+'\n'+n.value.trim()+'\n')].join('\n').trim()
 form.addEventListener('input',e=>{if(e.target!==body){panel.hidden=true;e.target.setCustomValidity('')}})
 $('#copyDraft').onclick=()=>copy(message(),'Details copied')
 $('#again').onclick=()=>copy(body.value,'Enquiry copied')
 form.onsubmit=e=>{
  e.preventDefault()
  for(const n of fields.querySelectorAll('[required]'))if(!n.value.trim()){n.setCustomValidity('Please add a few details.');n.reportValidity();return}
  const studio=kind.value==='film'
  body.value=message();panel.hidden=false
  next.setAttribute("href",studio?'https://unboundstudiosai.com/book':'mailto:info@rovonnrussell.com?subject='+encodeURIComponent(kind.selectedOptions[0].textContent+' enquiry')+'&body='+encodeURIComponent(body.value))
  next.textContent=studio?'Open Unbound calendar':'Open email app'
  next.target=studio?'_blank':'_self';next.rel='noopener'
  $('#response').textContent=studio?'Copy the brief to your notes before you continue. It won’t be transferred to the calendar automatically.':'Send the draft from your email app. If it doesn’t open, copy the enquiry and email info@rovonnrussell.com.'
  body.focus({preventScroll:true});panel.scrollIntoView({block:'center'})
 }
}
