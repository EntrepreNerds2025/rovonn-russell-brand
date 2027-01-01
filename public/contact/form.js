(() => {
  const form = document.querySelector('#enquiry')
  const topic = form.elements.topic
  const send = form.querySelector('[type=submit]')
  const status = document.querySelector('#status')
  const protection = document.querySelector('#protection')
  const copyButton = document.querySelector('#copyDraft')
  const directEmail = document.querySelector('#directEmail')
  const general = directEmail.textContent
  const hints = {
    general: 'A few sentences are plenty.',
    consulting: 'What are you working on, and where would you like a second opinion?',
    speaking: 'Include the date, audience and location if you know them.',
    workshop: 'What would you like your team to learn?',
    partnership: 'Tell me about your brand and what you’d like to make together.',
    film: 'Tell me what you want to show and where the video will run.'
  }
  const type = new URLSearchParams(location.search).get('type')
  if (Object.hasOwn(hints, type)) topic.value = type
  function hint() {
    const address = topic.value === 'partnership' ? directEmail.dataset.partnerships || general : general
    directEmail.textContent = address
    directEmail.href = 'mailto:' + address
    document.querySelector('#topicHint').textContent = hints[topic.value]
  }
  topic.addEventListener('change', hint)
  hint()
  let mode = 'waiting', token = '', widget, id, previous, busy = false
  function draft() {
    const data = new FormData(form)
    return [topic.selectedOptions[0].textContent, '', data.get('message').trim(), '',
      data.get('name').trim(), data.get('email').trim()].join('\n')
  }
  copyButton.onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft())
      status.textContent = 'Copied. Paste the message into an email and send it to the address below.'
    } catch { window.prompt('Copy your message', draft()) }
  }
  function fallback() {
    mode = 'email'
    form.elements.consent.required = false
    protection.hidden = true
    send.textContent = 'Open email app ↗'
    send.disabled = false
    copyButton.hidden = false
    status.textContent = 'This opens a draft. Press Send in your email app to finish.'
  }
  async function init() {
    if (location.hostname.endsWith('.lovable.app')) return fallback()
    try {
      const res = await fetch('/api/contact', { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(6000) })
      if (!res.ok || !res.headers.get('Content-Type')?.includes('application/json')) return fallback()
      const { siteKey } = await res.json()
      if (!siteKey) return fallback()
      await new Promise((resolve, reject) => {
        const script = document.createElement('script')
        const timer = setTimeout(reject, 10000)
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.onload = () => { clearTimeout(timer); resolve() }
        script.onerror = () => { clearTimeout(timer); reject() }
        document.head.append(script)
      })
      mode = 'direct'
      protection.hidden = false
      form.elements.consent.required = true
      send.textContent = 'Send message'
      status.textContent = 'Complete the spam check to send.'
      widget = window.turnstile.render('#challenge', {
        sitekey: siteKey, action: 'inquiry', size: 'flexible',
        callback: value => {
          if (mode !== 'direct' || busy) return
          token = value
          send.disabled = !token
          if (!previous) status.textContent = ''
        },
        'error-callback': () => { if (!busy && mode === 'direct') fallback() },
        'expired-callback': () => {
          if (mode !== 'direct' || busy) return
          token = ''
          send.disabled = true
          status.textContent = 'Complete the spam check again.'
        }
      })
    } catch { fallback() }
  }
  form.oninput = e => e.target.setCustomValidity?.('')
  form.onsubmit = async e => {
    e.preventDefault()
    if (busy || mode === 'waiting') return
    for (const field of [form.elements.name, form.elements.message]) {
      if (!field.value.trim()) {
        field.setCustomValidity('Please fill in this field.')
        field.reportValidity()
        return
      }
    }
    if (mode === 'email') {
      const link = directEmail.href + '?subject=' + encodeURIComponent('Rovonn Russell | '+topic.selectedOptions[0].textContent) +
        '&body=' + encodeURIComponent(draft())
      if (link.length > 1900) {
        status.textContent = 'This draft is long. Copy your message, then use the email address below.'
        copyButton.focus()
      } else location.href = link
      return
    }
    if (!token || mode !== 'direct') return
    const { name, email, message, website } = Object.fromEntries(new FormData(form))
    const data = { name: name.trim(), email: email.trim(), topic: topic.value, message: message.trim(), website,
      consent: form.elements.consent.checked }
    const fingerprint = JSON.stringify(data)
    if (previous !== fingerprint) id = crypto.randomUUID()
    previous = fingerprint
    busy = true
    form.querySelector('fieldset').disabled = true
    status.textContent = 'Sending…'
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, token, id }), redirect: 'error', signal: AbortSignal.timeout(19000)
      })
      if (res.status !== 202 || !(await res.json()).saved) throw Error(String(res.status))
      mode = 'saved'
      form.reset()
      form.querySelector('fieldset').hidden = true
      status.textContent = 'Thank you. Your message has been saved for Rovonn.'
      status.classList.add('success')
      copyButton.hidden = true
    } catch (error) {
      busy = false
      token = ''
      form.querySelector('fieldset').disabled = false
      send.disabled = true
      copyButton.hidden = false
      status.textContent = error.message === '429' ? 'Too many requests. Please email me directly.' :
        'I couldn’t confirm the submission. Try again or copy your message and email me below.'
      window.turnstile.reset(widget)
    }
  }
  form.hidden = false
  init()
})()
