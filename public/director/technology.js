(() => {
  const get = sel => document.querySelector(sel)
  const put = (sel, value) => { get(sel).textContent = value }
  const group = (key, onChange) => {
    const buttons = Array.from(document.querySelectorAll('[data-' + key + ']'))
    const mark = value => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === value)))
    buttons.forEach(b => b.onclick = () => { mark(b.dataset[key]); onChange(b.dataset[key]) })
    return mark
  }
  const parts = {
    eye: [51,29,get('#detail-note').textContent],
    skin: [69,26,'Follow the light over the scales. A moving highlight should reveal the same texture as the creature turns.'],
    jaw: [26,68,'Follow the line of teeth. I look for changes in their spacing as the jaw moves. One still can’t tell me whether the motion works.']
  }
  group('part', key => {
    const [x,y,note] = parts[key]
    get('.lens').style.left = x+'%'
    get('.lens').style.top = y+'%'
    get('.lens img').style.transform = 'translate(-'+x+'%,-'+y+'%)'
    put('#detail-note', note)
  })
  const beats = {
    walk: ['pocket','Opening / Profile','The greyhound approaches the chair in profile.',get('#beat-copy').textContent],
    turn: ['turn','Transition / Weight','The dog pivots as it climbs into the chair.','The dog turns in the chair. The sleeve should stay the same length as the forelegs bend.'],
    hold: ['good-pocket','Payoff / Portrait','A greyhound sits tall in a mustard chair.','The dog sits perfectly still. I keep the blue window behind the collar so the silhouette stays legible.'],
    dog: ['dog','Reference / Wardrobe','A character sheet showing three angles of the greyhound.',get('#sheet-note').textContent],
    set: ['set','Reference / Geography','Two views of the empty mustard chair.','The front view fixes the chair and the window light. The second view clarifies the depth of the seat. Keep the first camera angle.']
  }
  const fit = get('#brief-note').textContent
  const quiet = get('#pace-note').textContent
  let aim = 'fit', sheet = 'dog', pace = 'quiet'
  const selectBeat = group('beat', display)
  function display(key) {
    const [src,label,alt,note] = beats[key]
    get('#plan-image').src = '/director/assets/'+src+'.webp'
    get('#plan-image').alt = alt
    put('#visual-label',label)
    put('#beat-copy',aim==='wit' && key==='hold' ? 'Cut into the turn and let the deadpan stare play. Each extra frame of stillness changes the joke.' : note)
    selectBeat(key)
  }
  group('aim', key => {
    aim=key
    put('#brief-note', key==='fit' ? fit : 'The dog is the hero. Come in on the turn and spend the extra time on that very serious expression.')
    display(aim==='fit'?'walk':'hold')
  })
  group('sheet', key => {sheet=key; put('#sheet-note', beats[key][3]);display(key)})
  group('pace', key => {
    pace=key
    put('#pace-note',key==='quiet'?quiet:'A higher lift of the chin as the paws settle. Keep the same solemn expression, camera angle and silence.')
    display('turn')
  })
  const panels = [...document.querySelectorAll('.plan-controls details')]
  panels.forEach((panel, i) => panel.addEventListener('toggle', () => {
    if(!panel.open)return
    panels.forEach(other => { if(other!==panel)other.open=false })
    display([aim==='fit'?'walk':'hold',sheet,'turn','hold'][i])
  }))
  const frames=get('#frames')
  frames.oninput=()=>{
    const n=Number(frames.value)
    get('.duration').style.setProperty('--stay',n+'fr')
    put('#length',n+' frames')
    put('#keep',n+' kept')
    put('#time-note','A '+(n/24).toFixed(2)+' s hold needs '+(36+n)+' usable frames with these editing handles. I check which render lengths the model supports separately.')
  }
  get('#save-plan').onclick=()=>{
    const lines=['ROVONN RUSSELL / ATLAS','Good Pocket • Sample direction exercise','',get('#brief-note').textContent,'',
      'REFERENCE RESPONSIBILITIES',beats.dog[3],beats.set[3],'','ACTION',aim==='fit'?beats.walk[3]:'Enter as the dog starts to turn.',beats.turn[3],get('#pace-note').textContent,beats.hold[3],
      '','EDIT AT 24 FPS','12 head frames, '+frames.value+' frames in the final hold, 24 tail frames.',get('#time-note').textContent,'',
      'REVIEW','Watch the front paws take the weight. Compare the collar across the turn. Leave obscured details unverified.','',
      'Illustrative plan only. Confirm permissions, render settings, costs and approvals before producing a new take.','info@rovonnrussell.com']
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
    link.download='Good-Pocket-Atlas-'+aim+'-'+pace+'.txt'
    document.body.append(link); link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  }
  const reel=get('.monitor video')
  const films={
    'good-pocket':['Good Pocket','turn',55,'good-pocket','good-pocket',get('#review-title').textContent,get('#review-note').textContent,get('#question').textContent,get('#verdict').textContent],
    hush:['Hush','reaction',25,'expression','hush','When does the joke land?','Look at the man’s mouth just after he bites. The pause gives the audience a head start on the danger.','What if the bag changes?','Keep the expression. Try a small patch on the packaging and compare it with the approved artwork before rebuilding the face.'],
    seen:['Seen Eyewear','contact',14,'step','seen-eyewear','Does the heel hold?','Watch the pavement under the shoe as the weight shifts. The first planted step sets the pace of the entrance.','What if the heel slides?','Keep the wide shot. Check for a clean contact frame or replace only the close-up of the foot.']
  }
  let key='good-pocket',issue='detail'
  function diagnose(){
    const row=films[key]
    const [question,answer]=({
      detail:[row[7],row[8]],
      end:['What if only the ending breaks?','Mark the last clean frame. Try an earlier cut and check the timing against the next shot before ordering more footage.'],
      hidden:['What if the action is hidden?','Leave it unverified. If the action carries the product claim, ask for a clear angle. A cut can hide a problem without proving the product works.']
    })[issue]
    put('#question',question);put('#verdict',answer)
  }
  group('fix', k=>{issue=k;diagnose()})
  group('film', k=>{
    reel.pause()
    key=k
    const [name,cue,,still,slug,title,note]=films[key]
    get('#media-hint').hidden=true
    reel.preload='none'
    reel.poster='/director/assets/'+still+'.webp'
    reel.src='/director/assets/'+key+'.mp4'
    reel.setAttribute('aria-label',name+', silent excerpt')
    reel.load()
    reel.playbackRate=1
    put('#position','00:00 / 24 fps')
    put('#cue','Inspect '+cue)
    put('#review-title',title);put('#review-note',note)
    get('#review-link').href='/director/work/'+slug+'/#method'
    diagnose()
  })
  reel.ontimeupdate=()=>{
    const frame=Math.floor(reel.currentTime*24+.0001)
    put('#position',[Math.floor(frame/24),frame%24].map(n=>String(n).padStart(2,'0')).join(':')+' / 24 fps')
  }
  reel.onratechange=()=>put('#slow',reel.playbackRate===.5?'Play at full speed':'Play at ½ speed')
  reel.onerror=()=>{put('#media-hint','Clip unavailable. The full breakdown below includes stills.');get('#media-hint').hidden=false}
  get('#cue').onclick=()=>{reel.pause();reel.preload='auto';reel.currentTime=(films[key][2]+.5)/24}
  get('#slow').onclick=()=>{
    reel.playbackRate=reel.playbackRate===.5?1:.5
    reel.play().catch(()=>{if(reel.error)reel.onerror();else reel.focus()})
  }
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)reel.pause()}).observe(reel)
})()
