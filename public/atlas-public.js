(async () => {
 const root=document.querySelector('#atlas-results')
 if(!root)return
 const $=s=>document.querySelector(s), catalogue=await fetch('/atlas-index.json').then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json()}).catch(()=>null)
 if(!catalogue){$('#atlas-count').textContent='Open the Unbound Lookbook to explore the reference collection.';return}
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
 const safe=s=>{try{const u=new URL(s);return u.protocol==='https:'?u.href:null}catch{return null}}
 const poster=r=>safe(r.poster||r.preview)
 const dialogue=$('#atlas-reader')
 let result=catalogue,shown=0,opener,hover
 const prefs=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData||matchMedia('(hover: none)').matches
 function player(r,autoplay=false) {
  if(!r.vimeo||!/^\d+$/.test(String(r.vimeo)))return null
  const f=el('iframe')
  f.src='https://player.vimeo.com/video/'+r.vimeo+'?dnt=1&autoplay=1&muted=1&controls='+(autoplay?'0':'1')+'&loop='+(autoplay?'1':'0')
  f.title=r.brand+' — '+r.title
  f.allow='autoplay; fullscreen; picture-in-picture'
  f.allowFullscreen=true
  if(autoplay){f.tabIndex=-1;f.setAttribute('aria-hidden','true')}
  return f
 }
 function stopHover(){hover?.remove();hover=null}
 function open(r,button){
  stopHover();opener=button
  $('#atlas-brand').textContent=r.brand
  $('#atlas-name').textContent=r.title
  $('#atlas-media').replaceChildren()
  const f=player(r)
  if(f)$('#atlas-media').append(f)
  else if(poster(r)){const img=el('img');img.src=poster(r);img.alt=r.brand+' — '+r.title;$('#atlas-media').append(img)}
  $('#atlas-source-only').textContent=f?'Publisher player. Muted until you choose to listen.':'This reference opens on the publisher’s page. Playback is not provided here.'
  $('#atlas-source').href=safe(r.source)||'https://unboundstudiosai.com/lookbook'
  $('#atlas-source').textContent='Open '+(r.publisher||'publisher')+' page ↗'
  $('#atlas-notes').textContent=Object.entries(r.dna||{}).map(([k,v])=>k.charAt(0).toUpperCase()+k.slice(1)+' · '+v).join(' / ')
  $('#atlas-swatches').replaceChildren(...(r.palette||[]).filter(c=>/^#[0-9A-F]{6}$/i.test(c)).map(c=>{
   const n=el('span',c);n.style.setProperty('--swatch',c);return n
  }))
  dialogue.showModal();$('#atlas-close').focus()
 }
 const card=r=>{
  const button=el('button',null,'atlas-card');button.type='button';button.setAttribute('aria-label','Study '+r.brand+' '+r.title)
  const art=el('span',null,'atlas-card-art'),image=poster(r)
  if(image){const img=el('img');img.src=image;img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>{img.remove();art.classList.add('poster-failed')};art.append(img)}
  else art.classList.add('poster-failed')
  const fallback=el('span',r.brand,'atlas-poster-label');art.append(fallback)
  const tag=el('span',r.vimeo?'View film ↗':'Publisher reference ↗','atlas-play');art.append(tag)
  const body=el('span',null,'atlas-card-copy')
  body.append(el('strong',r.brand),el('span',r.title),el('small',(r.publisher||'Publisher')+' / '+(r.kind==='campaign'?'Commercial':r.kind)))
  button.append(art,body);button.onclick=()=>open(r,button)
  button.onpointerenter=()=>{if(prefs()||!r.vimeo)return;stopHover();hover=player(r,true);if(hover)art.append(hover)}
  button.onpointerleave=stopHover
  return button
 }
 function draw(reset){
  stopHover()
  if(reset){root.replaceChildren();shown=0}
  const next=result.slice(shown,shown+12);root.append(...next.map(card));shown+=next.length
  $('#atlas-count').textContent=shown+' of '+result.length+' references'+(result.length===0?' · Try another search.':'')
  $('#atlas-more').hidden=shown>=result.length
 }
 function filter(){
  const term=$('#atlas-search').value.trim().toLowerCase(),kind=$('#atlas-kind').value,mood=$('#atlas-mood').value,camera=$('#atlas-camera').value
  result=catalogue.filter(r=>(!term||[r.brand,r.title,r.publisher,...Object.values(r.dna||{})].join(' ').toLowerCase().includes(term))&&(!kind||r.kind===kind)&&(!mood||r.dna?.mood===mood)&&(!camera||r.dna?.camera===camera))
  draw(true)
 }
 for(const [id,key] of [['#atlas-mood','mood'],['#atlas-camera','camera']]){
  const values=[...new Set(catalogue.map(r=>r.dna?.[key]).filter(Boolean))].sort()
  $(id).append(...values.map(v=>{const o=el('option',v);o.value=v;return o}))
 }
 for(const id of ['#atlas-search','#atlas-kind','#atlas-mood','#atlas-camera'])$(id).addEventListener('input',filter)
 $('#atlas-more').onclick=()=>draw(false)
 $('#atlas-close').onclick=()=>dialogue.close()
 dialogue.addEventListener('close',()=>{$('#atlas-media').replaceChildren();opener?.focus({preventScroll:true})})
 dialogue.onclick=e=>{if(e.target===dialogue)dialogue.close()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHover()})
 draw(true)
})()
