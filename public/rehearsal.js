(() => {
for(const room of document.querySelectorAll('.acting-room')){
 const $=s=>room.querySelector(s),v=$('.acting-video'),tabs=[...room.querySelectorAll('[data-acting]')];
 const films={
  hush:{title:'Quiet tension / Hush',image:'expression',cue:28,objective:'Avoid being noticed.',physical:'Raised eyes, interrupted chewing, hand held below the mouth.',check:'The change in the face before the cut to the raptor.',note:'The hand comes away after the bite. Hold the eyes while the chewing slows. The small pause lets us wonder whether the raptor heard him.'},
  seen:{title:'Composure / Seen Eyewear',image:'stride',cue:94,objective:'Move toward the building with a clear destination.',physical:'An even stride, controlled shoulders and a consistent direction of travel.',check:'Whether the walk holds its confidence across the cut from the shoe to the wider shot.',note:'The performance starts in the feet. An even pace and deliberate direction can suggest composure before a close-up of the face.'},
  'good-pocket':{title:'Deadpan / Good Pocket',image:'good-pocket',cue:91,objective:'Settle into the chair as though it is the most natural thing in the world.',physical:'The turn resolves into an upright, still pose.',check:'Whether the hold lasts long enough for the character to register.',note:'This is a stylized animal character study. The expression comes from the formal pose and the time we give it. Compare the busy entrance with the composed final hold.'}
 };
 const source=$('source').src,filmBase=source.slice(0,source.lastIndexOf('/')+1),poster=$('video').poster,assetBase=poster.slice(0,poster.lastIndexOf('/')+1);
 let key='hush';
 function select(k){v.pause();key=k;const d=films[k];v.src=filmBase+k+'.mp4';v.poster=assetBase+d.image+'.webp';v.playbackRate=1;v.setAttribute('aria-label',d.title+', silent performance study');$('.acting-speed').setAttribute('aria-pressed','false');tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.acting===k)));for(const [name,value] of Object.entries(d).filter(([name])=>['title','note','objective','physical','check'].includes(name))){const field=$('.acting-'+name);if(field)field.textContent=value}$('.acting-error').hidden=true;$('.acting-clock').textContent='00:00 / 24 fps'}
 tabs.forEach(b=>b.onclick=()=>select(b.dataset.acting));
 $('.acting-replay').onclick=()=>{v.currentTime=0;v.play().catch(()=>v.focus())};
 $('.acting-speed').onclick=()=>{v.playbackRate=v.playbackRate===.5?1:.5;$('.acting-speed').setAttribute('aria-pressed',String(v.playbackRate===.5));v.play().catch(()=>v.focus())};
 $('.acting-cue').onclick=()=>{
  v.pause();v.preload='auto';const chosen=key;
  const seek=()=>{if(key===chosen){v.pause();v.currentTime=Math.min((films[chosen].cue+.5)/24,Math.max(0,v.duration-.05))}};
  if(v.readyState>=1)seek();else{v.addEventListener('loadedmetadata',seek,{once:true});v.load()}
 };
 v.addEventListener('timeupdate',()=>{const f=Math.floor(v.currentTime*24);$('.acting-clock').textContent=String(Math.floor(f/24)).padStart(2,'0')+':'+String(f%24).padStart(2,'0')+' / 24 fps'});
 v.addEventListener('error',()=>$('.acting-error').hidden=false);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting)v.pause()}).observe(room);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
}
})()