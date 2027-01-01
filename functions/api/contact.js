// Cloudflare Pages only. Do not expose bindings or visitor data in the client build.
const topics = new Map([
  ['general', 'General inquiry'], ['consulting', 'Creative consulting'],
  ['speaking', 'Speaking engagement'], ['workshop', 'Team workshop'],
  ['partnership', 'Brand partnership'], ['film', 'Video production']
])
const reply = (status, value = {}) => Response.json(value, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
})
const email = value => typeof value === 'string' && value.length <= 254 &&
  /^[^\s@<>,;\x00-\x1f]+@[^\s@<>,;\x00-\x1f]+\.[^\s@<>,;\x00-\x1f]+$/.test(value)

async function readBody(request) {
  const reader = request.body?.getReader()
  if (!reader) throw Error()
  const bytes = new Uint8Array(16384)
  let offset = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    if (offset + value.length > bytes.length) {
      await reader.cancel()
      throw Error()
    }
    bytes.set(value, offset)
    offset += value.length
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)))
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url)
  if (env.CONTACT_ENABLED !== 'true' || url.protocol !== 'https:' ||
      url.origin !== env.CONTACT_ORIGIN || !env.INQUIRIES || !env.TURNSTILE_SITE_KEY ||
      !env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !email(env.CONTACT_FROM) ||
      !email(env.CONTACT_TO)) return reply(503)
  if (request.method === 'GET') return reply(200, { siteKey: env.TURNSTILE_SITE_KEY })
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('Origin') !== url.origin) return reply(403)
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415)
  let body
  try { body = await readBody(request) } catch { return reply(400) }
  if (!body || body.consent !== true || body.website !== '' || !topics.has(body.topic) ||
      typeof body.id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(body.id) ||
      typeof body.token !== 'string' || !body.token || body.token.length > 2048 ||
      !email(body.email) || typeof body.name !== 'string' || !body.name.trim() ||
      body.name.length > 100 || /[\r\n]/.test(body.name) ||
      typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2500) return reply(400)
  const { id, topic } = body
  const address = body.email.toLowerCase()
  const name = body.name.trim()
  const message = body.message.trim()
  const db = env.INQUIRIES
  try {
    const challenge = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: body.token })
    })
    if (!challenge.ok) return reply(503)
    const result = await challenge.json()
    if (result.success !== true || result.action !== 'inquiry' || result.hostname !== url.hostname) return reply(403)
    // One atomic insert enforces limits across isolates. Retries reuse the original id.
    const inserted = await db.prepare(`INSERT INTO inquiries (id, topic, name, email, message)
      SELECT ?, ?, ?, ?, ?
      WHERE (SELECT count(*) FROM inquiries WHERE created_at > unixepoch()-86400) < 40
      AND (SELECT count(*) FROM inquiries WHERE email=? AND created_at > unixepoch()-86400) < 4
      ON CONFLICT(id) DO NOTHING`).bind(id, topic, name, address, message, address).run()
    if (!inserted.success) return reply(503)
    if (!inserted.meta.changes) {
      const existing = await db.prepare('SELECT * FROM inquiries WHERE id=?').bind(id).first()
      if (!existing) return reply(429)
      if (existing.email !== address || existing.topic !== topic || existing.name !== name ||
          existing.message !== message) return reply(409)
      return reply(202, { saved: true })
    }
  } catch { return reply(503) }

  // Delivery is independent of storage. Pending rows remain available to the owner.
  try {
    const recipient = topic === 'partnership' && env.PARTNERSHIPS_MAIL_READY === 'true'
      ? 'partnerships@rovonnrussell.com' : env.CONTACT_TO
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6500),
      headers: { Authorization: 'Bearer '+env.RESEND_API_KEY, 'Content-Type': 'application/json',
        'Idempotency-Key': 'rr-inquiry-'+id },
      body: JSON.stringify({ from: env.CONTACT_FROM, to: [recipient], reply_to: address,
        subject: 'Rovonn Russell | '+topics.get(topic), text: [name, address, topics.get(topic), '', message].join('\n') })
    })
    if (sent.ok && (await sent.json()).id) {
      await db.prepare("UPDATE inquiries SET notification='accepted' WHERE id=?").bind(id).run()
    }
  } catch { /* Keep the row pending. Never log the form or provider response. */ }
  return reply(202, { saved: true })
}
