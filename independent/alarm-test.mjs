import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const key=crypto.randomUUID()
let reads=0,notifications=0,token=''
const devices=[]
const mf=new Miniflare(convertV4MiniflareOptions({cf:false,
 modules:true,script:readFileSync(process.argv[2],'utf8'),compatibilityDate:'2026-01-01',compatibilityFlags:['nodejs_compat'],bindings:{OWNER_KEY:key},
 durableObjects:{CLOCK:{className:'Clock',useSQLite:true}},
 outboundService:async request=>{
  const u=new URL(request.url)
  if(u.hostname==='web.push.apple.com'){
   assert.equal(request.headers.get('content-encoding'),'aes128gcm');notifications++;devices.push(u.pathname);return new Response(null,{status:201})
  }
  assert.equal(u.hostname,'api.nazem-plus.com')
  if(u.pathname==='/api/csrf-cookie')return new Response(null,{headers:{'set-cookie':'XSRF-TOKEN=abc; Path=/; Secure'}})
  if(u.pathname==='/api/login'){
   const body=await request.json()
   if(body.password!=='mock')return new Response(null,{status:401})
   return new Response(null,{headers:{'set-cookie':'auth='+body.username+'; HttpOnly; Path=/; Secure'}})
  }
  const role=request.headers.get('cookie').match(/auth=(teacher|manager)/)[1]
  if(u.pathname==='/api/user')return Response.json({id:role==='manager'?1:2})
  assert.equal(u.pathname,'/api/activity-remain-students')
  reads++
  return Response.json({status:true,data:[{class_name:role,company_name:'mock',full_name:'Student '+reads}]})
 }
}))
async function call(op,body={}){
 const r=await mf.dispatchFetch('https://example.org/api/'+op,{method:'POST',headers:{'content-type':'application/json',origin:'https://example.org',cookie:token},body:JSON.stringify(body)})
 if(r.ok&&['connect','read'].includes(op))assert.match(r.headers.get('set-cookie'),/Max-Age=7776000; HttpOnly; Secure; SameSite=Strict/)
 if(op==='state')assert.equal(r.headers.has('set-cookie'),false)
 if(r.headers.has('set-cookie'))token=r.headers.get('set-cookie').split(';')[0]
 const json=await r.json();assert.equal(r.status,200,JSON.stringify(json));return json
}
try{
 await assert.rejects(call('state'),/locked/)
 const c=await call('connect',{username:'manager',password:'mock'})
 assert.equal(c.result.count,1)
 const p=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits'])
 await call('subscribe',{sub:{endpoint:'https://web.push.apple.com/mock',keys:{auth:Buffer.alloc(16,1).toString('base64url'),p256dh:Buffer.from(await crypto.subtle.exportKey('raw',p.publicKey)).toString('base64url')}}})
 const manager=token
 token=''
 const teacherReport=await call('connect',{username:'teacher',password:'mock'})
 assert.equal(teacherReport.result.groups[0].name,'teacher')
 assert.notEqual(teacherReport.publicKey,c.publicKey)
 assert.equal(teacherReport.subscribed,false)
 const teacher=token
 token=manager.split('.')[0]+'.'+teacher.split('.')[1]
 await assert.rejects(call('state'),/locked/)
 token=teacher
 await call('subscribe',{sub:{endpoint:'https://web.push.apple.com/teacher',keys:{auth:Buffer.alloc(16,2).toString('base64url'),p256dh:Buffer.from(await crypto.subtle.exportKey('raw',p.publicKey)).toString('base64url')}}})
 await call('settings',{minute:400,days:[2],enabled:false})
 token=manager
 assert.equal((await call('state')).minute,1200)
 assert.equal((await call('read',{uid:2})).result.groups[0].name,'manager')
 const when=new Date(Date.now()+10800000+62000)
 const st=await call('settings',{minute:when.getUTCHours()*60+when.getUTCMinutes(),enabled:true,days:[0,1,2,3,4,5,6]})
 assert.ok(st.at>Date.now()&&st.at<Date.now()+63000)
 console.log('Waiting for alarm without browser',st.at-Date.now())
 await sleep(st.at-Date.now()+5000)
 const s=await call('state')
 console.log({reads,notifications,status:s.last.status})
 assert.equal(s.last.status,'sent');assert.equal(reads,4);assert.equal(notifications,3);assert.deepEqual(devices,['/mock','/teacher','/mock'])
 await call('erase')
 token=teacher
 assert.equal((await call('state')).minute,400)
 assert.equal((await call('read')).result.groups[0].name,'teacher')
 await call('erase')
 console.log('Account isolation passed')
}finally{await mf.dispose()}
