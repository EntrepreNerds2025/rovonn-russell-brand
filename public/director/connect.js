(() => {
  const video = document.querySelector('#connect-reel')
  const button = document.querySelector('#connect-play')
  if (!video || !button) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const saveData = navigator.connection && navigator.connection.saveData
  let intentionalPause = false
  const sync = () => { button.textContent = video.paused ? 'Play reel' : 'Pause reel'; button.setAttribute('aria-pressed', String(!video.paused)) }
  if (reduced.matches || saveData) video.pause()
  else video.play().catch(sync)
  button.onclick = () => {
    intentionalPause = !video.paused
    if (video.paused) video.play().catch(sync)
    else video.pause()
    sync()
  }
  video.onplay = video.onpause = sync
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) video.pause()
    else if (!intentionalPause && !reduced.matches && !saveData) video.play().catch(sync)
  }).observe(video)
  sync()
})()
