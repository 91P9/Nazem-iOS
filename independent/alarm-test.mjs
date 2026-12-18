import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const key=crypto.randomUUID()
let reads=0,notifications=0,token=''
const mf=new Miniflare(convertV4MiniflareOptions({cf:false,
 modules:true,script:readFileSync(process.argv[2],'utf8'),compatibilityDate:'2026-01-01',compatibilityFlags:['nodejs_compat'],bindings:{OWNER_KEY:key},
 durableObjects:{CLOCK:{className:'Clock',useSQLite:true}},
 outboundService:async request=>{
  const u=new URL(request.url)
  if(u.hostname==='web.push.apple.com'){
   assert.equal(request.headers.get('content-encoding'),'aes128gcm');notifications++;return new Response(null,{status:201})
  }
  assert.equal(u.hostname,'api.nazem-plus.com')
  if(u.pathname==='/api/csrf-cookie')return new Response(null,{headers:{'set-cookie':'XSRF-TOKEN=abc; Path=/; Secure'}})
  if(u.pathname==='/api/login')return new Response(null,{headers:{'set-cookie':'auth=mock; HttpOnly; Path=/; Secure'}})
  assert.match(request.headers.get('cookie'),/auth=mock/)
  if(u.pathname==='/api/user')return Response.json({id:1})
  assert.equal(u.pathname,'/api/activity-remain-students')
  reads++
  return Response.json({status:true,data:[{class_name:'class A',company_name:'mock',full_name:'Student '+reads}]})
 }
}))
async function call(op,body={}){
 const r=await mf.dispatchFetch('https://example.org/api/'+op,{method:'POST',headers:{'content-type':'application/json',origin:'https://example.org',cookie:token},body:JSON.stringify(body)})
 if(r.headers.has('set-cookie'))token=r.headers.get('set-cookie').split(';')[0]
 const json=await r.json();assert.equal(r.status,200,JSON.stringify(json));return json
}
try{
 await call('unlock',{key})
 const c=await call('connect',{username:'mock',password:'mock'})
 assert.equal(c.result.count,1)
 const p=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits'])
 await call('subscribe',{sub:{endpoint:'https://web.push.apple.com/mock',keys:{auth:Buffer.alloc(16,1).toString('base64url'),p256dh:Buffer.from(await crypto.subtle.exportKey('raw',p.publicKey)).toString('base64url')}}})
 const when=new Date(Date.now()+10800000+62000)
 const st=await call('settings',{minute:when.getUTCHours()*60+when.getUTCMinutes(),enabled:true,days:[0,1,2,3,4,5,6]})
 assert.ok(st.at>Date.now()&&st.at<Date.now()+63000)
 console.log('Waiting for alarm without browser',st.at-Date.now())
 await sleep(st.at-Date.now()+5000)
 const s=await call('state')
 console.log({reads,notifications,status:s.last.status})
 assert.equal(s.last.status,'sent');assert.equal(reads,2);assert.equal(notifications,2)
 await call('erase')
}finally{await mf.dispose()}
