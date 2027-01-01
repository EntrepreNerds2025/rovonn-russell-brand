// Node 22.13+ integration test for the Pages handler. Uses no network or credentials.
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { onRequest } from '../functions/api/contact.js'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('../contact-schema.sql',import.meta.url),'utf8'))
const origin='https://personal.test'
const env={
  CONTACT_ENABLED:'true', CONTACT_ORIGIN:origin,
  CONTACT_TO:'owner@example.test', CONTACT_FROM:'site@example.test',
  TURNSTILE_SITE_KEY:'public-test', TURNSTILE_SECRET:'mock', RESEND_API_KEY:'mock',
  INQUIRIES:{prepare(sql){
    const stmt=db.prepare(sql)
    return {bind(...args){return {
      run:()=>({success:true,meta:stmt.run(...args)}), first:()=>stmt.get(...args)
    }}}
  }}
}
let count=0, mailFails=false, expectedRecipient=env.CONTACT_TO
const sample={id:crypto.randomUUID(),name:'Morgan',email:'person@example.test',message:'Test only',
  topic:'speaking',website:'',consent:true,token:'pass'}
globalThis.fetch=async (url,opts)=>{
  if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
    const token=opts.body.get('response')
    return Response.json({success:token!=='fail',hostname:token==='wrong'?'other.test':'personal.test',action:'inquiry'})
  }
  if(url!=='https://api.resend.com/emails') throw Error('Unrecognized endpoint')
  const data=JSON.parse(opts.body)
  assert.deepEqual(data.to,[expectedRecipient])
  assert.equal(data.reply_to,sample.email)
  count++
  return mailFails?new Response(null,{status:503}):Response.json({id:'accepted'})
}
const make=(delta={},from=origin)=>onRequest({env,request:new Request(origin+'/api/contact',{
  method:'POST',headers:{'Content-Type':'application/json',Origin:from},body:JSON.stringify({...sample,...delta})})})
const config=()=>onRequest({env,request:new Request(origin+'/api/contact')})
assert.deepEqual(await (await config()).json(),{siteKey:env.TURNSTILE_SITE_KEY})
env.CONTACT_ENABLED='false'
assert.equal((await config()).status,503)
env.CONTACT_ENABLED='true'
assert.equal((await make({},'https://elsewhere.test')).status,403)
for(const bad of [{topic:'unknown'},{website:'bot'},{consent:false},{message:'   '},{message:'a'.repeat(3000)},{email:'x@bad'},{id:'bad'}])
  assert.equal((await make(bad)).status,400)
for(const token of ['wrong','fail']) assert.equal((await make({token})).status,403)
assert.equal(count,0)
assert.equal((await make()).status,202)
assert.equal((await make()).status,202)
assert.equal((await make({topic:'film'})).status,409)
assert.equal(count,1)
assert.equal(db.prepare('SELECT notification FROM inquiries').get().notification,'accepted')
mailFails=true
for(const topic of ['partnership','general','workshop']) assert.equal((await make({id:crypto.randomUUID(),topic})).status,202)
assert.equal(db.prepare("SELECT count(*) AS n FROM inquiries WHERE notification='pending'").get().n,3)
assert.equal((await make({id:crypto.randomUUID()})).status,429)
assert.equal(count,4)
assert.equal((await make()).status,202)
// A new sender exercises the optional partnership route without crossing the prior cap.
mailFails=false
sample.email='new@example.test'
for (const [topic,ready] of [['partnership',false],['partnership',true],['general',true]]) {
  env.PARTNERSHIPS_MAIL_READY=String(ready)
  expectedRecipient=ready && topic==='partnership' ? 'partnerships@rovonnrussell.com' : env.CONTACT_TO
  const id=crypto.randomUUID()
  assert.equal((await make({id,topic})).status,202)
  assert.equal(db.prepare('SELECT notification FROM inquiries WHERE id=?').get(id).notification,'accepted')
}
assert.equal(count,7)
db.close()
console.log('PASS configuration, origin, spam, validation, duplicate protection, rate limit, storage, email outage and partnership routing')
