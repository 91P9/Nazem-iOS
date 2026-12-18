import test from 'node:test'
import assert from 'node:assert/strict'
import {next,day,nazem,report,summary,push,vapid,validateSub} from './core.js'
const now=Date.parse('2026-12-18T19:59:59+03:00'),date=day(now)
const rows=Array.from({length:130},(_,i)=>({class_name:'حلقة '+i%8,company_name:'السادة',full_name:'طالب '+i,student_id:i,date}))
const s={uid:'1',enabled:true,minute:1200,days:[5],sub:true,done:[]}
test('Riyadh time, changing time, no repeats and disabled days',()=>{
 const at=next(s,now)
 assert.equal(at,now+1000)
 assert.equal(next({...s,done:[at]},now),at+7*86400000)
 assert.equal(next({...s,minute:1230,done:[at]},at),at+1800000)
 assert.equal(next({...s,enabled:false},now),null)
 assert.equal(next({...s,days:[]},now),null)
})
test('130 students 8 groups, hidden names, invalid response and no students',()=>{
 const r=report({status:true,data:rows},date)
 assert.equal(r.count,130);assert.equal(r.groups.length,8)
 assert.ok(!summary(r,false).body.includes('طالب'))
 assert.ok(summary(r,true).body.includes('طالب'))
 assert.equal(report({status:true,data:[]},date).count,0)
 for(const x of [{status:false,data:[]},{status:true,data:rows,total:131},{status:1,data:[rows[0],rows[0]]},{status:true,data:[{...rows[0],date:'2000-01-01'}]}])assert.throws(()=>report(x,date))
})
test('cookie rotation and account binding with mock API',async()=>{
 const state={}
 const mock=async(url,init)=>{
  const p=new URL(url).pathname.split('/').pop()
  if(p==='csrf-cookie')return new Response(null,{headers:{'Set-Cookie':'XSRF-TOKEN=abc; Path=/; Secure'}})
  if(p==='login'){assert.equal(init.headers['X-XSRF-TOKEN'],'abc');return new Response(null,{headers:{'Set-Cookie':'auth=dummy; HttpOnly; Path=/; Secure'}})}
  assert.match(init.headers.Cookie,/auth=dummy/)
  return Response.json(p==='user'?{id:1}:{status:true,data:rows})
 }
 const r=await nazem(state,{username:'test',password:'dummy'},mock,()=>now)
 assert.equal(r.count,130);assert.equal(state.uid,'1')
 assert.equal((await nazem(state,null,mock,()=>now)).count,130)
 state.uid='2'
 await assert.rejects(nazem(state,null,mock,()=>now),/identity/)
})
test('encrypt before push and reject off-provider endpoints',async()=>{
 const keys=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits'])
 const sub={endpoint:'https://web.push.apple.com/mock',keys:{auth:Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64url'),p256dh:Buffer.from(await crypto.subtle.exportKey('raw',keys.publicKey)).toString('base64url')}}
 const state={sub,vapid:await vapid('https://example.org')}
 await push(state,{title:'test',body:'private-data'},'slot',async(url,payload)=>{
  assert.equal(payload.headers['content-encoding'],'aes128gcm')
  assert.ok(!Buffer.from(payload.body).includes('private-data'))
  assert.match(payload.headers.authorization,/^vapid /)
  return new Response(null,{status:201})
 })
 assert.throws(()=>validateSub({...sub,endpoint:'https://web.push.apple.com.example.org/test'}))
 await assert.rejects(push(state,{},'slot',async()=>new Response(null,{status:410})),/revoked/)
 assert.equal(state.enabled,false)
})
