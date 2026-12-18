import {DurableObject} from 'cloudflare:workers'
import {need,day,next,summary,nazem,push,vapid,validateSub} from './core.js'
const enc=new TextEncoder()
const json=(v,status=200,headers={})=>Response.json(v,{status,headers:{'Cache-Control':'no-store',...headers}})
async function digest(x){return new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(x)))}
async function partition(secret,label){
 const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(label))),x=>x.toString(16).padStart(2,'0')).join('')
}
const sessionSeconds=90*86400
const cookie=v=>'__Host-nazem='+v+'; Path=/; Max-Age='+(v?sessionSeconds:0)+'; HttpOnly; Secure; SameSite=Strict'
const errors=['invalid','format','partial','duplicate','date','identity','source','session','revoked','push','subscription','expired','locked','setup','limit']
const safe=e=>errors.includes(e.message)?e.message:'network'
export default {
 async fetch(request,env){
  const u=new URL(request.url)
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
  if(request.method!=='POST'||request.headers.get('Origin')!==u.origin||request.headers.get('Content-Type')!=='application/json')return json({error:'invalid'},403)
  if(!env.OWNER_KEY||env.OWNER_KEY.length<24)return json({error:'setup'},503)
  if(Number(request.headers.get('content-length'))>12000)return json({error:'invalid'},413)
  try{
   const op=u.pathname.slice(5)
   const stub=name=>env.CLOCK.get(env.CLOCK.idFromName(name))
   const raw=await request.text()
   need(raw.length<=12000)
   const b=JSON.parse(raw)
   need(b&&typeof b==='object'&&!Array.isArray(b))
   const session=request.headers.get('Cookie')?.match(/(?:^|; *)__Host-nazem=([a-f0-9]{64})[.]([a-f0-9-]{72})(?:;|$)/)
   let who,token,payload
   if(op==='connect'){
    need(typeof b.username==='string'&&b.username.trim()&&b.username.length<=180&&typeof b.password==='string'&&b.password&&b.password.length<=512)
    const ip=request.headers.get('CF-Connecting-IP')||'local'
    for(const [label,max] of [['ip:'+ip,50],['login:'+b.username.trim().toLowerCase(),8]]){
     const bucket=await partition(env.OWNER_KEY,label)
     const allowed=await stub('quota:'+bucket).fetch('https://internal/quota',{method:'POST',body:String(max)})
     need(allowed.ok,'limit')
    }
    const verified={}
    const result=await nazem(verified,{username:b.username.trim(),password:b.password})
    who=await partition(env.OWNER_KEY,'account:'+verified.uid)
    token=crypto.randomUUID()+crypto.randomUUID()
    payload={verified,result}
   }else{
    need(session,'locked')
    who=session[1];token=session[2];payload=b
   }
   return await stub('account:'+who).fetch(u.origin+'/internal',{method:'POST',body:JSON.stringify({op,who,token,payload,origin:u.origin})})
  }catch(e){return json({error:safe(e)},400)}
 }
}
export class Clock extends DurableObject{
 queue=Promise.resolve()
 serial(fn){
  const op=this.queue.then(fn,fn)
  this.queue=op.catch(()=>{})
  return op
 }
 async key(){return crypto.subtle.importKey('raw',await digest('nazem-v2:'+this.ctx.id.toString()+':'+this.env.OWNER_KEY),'AES-GCM',false,['encrypt','decrypt'])}
 async load(){
  const box=await this.ctx.storage.get('vault')
  if(!box)return {days:[0,1,2,3,4,5,6],minute:1200,done:[],enabled:false}
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv},await this.key(),box.data)
  return JSON.parse(new TextDecoder().decode(data))
 }
 async save(s){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await this.key(),enc.encode(JSON.stringify(s)))
  await this.ctx.storage.transaction(async tx=>{
   await tx.put('vault',{iv,data})
   if(s.enabled&&s.at)await tx.setAlarm(s.retryAt||s.at)
   else await tx.deleteAlarm()
  })
 }
 fetch(req){return this.serial(()=>this.route(req))}
 async route(req){
  try{
   if(new URL(req.url).pathname==='/quota'){
    const cap=Number(await req.text()),now=Date.now()
    let q=await this.ctx.storage.get('quota')
    if(!q||q.until<=now)q={n:0,until:now+300000}
    if(q.n>=cap)return json({},429)
    q.n++;await this.ctx.storage.put('quota',q)
    await this.ctx.storage.setAlarm(q.until)
    return json({})
   }
   const {op,who,token,payload:b,origin}=await req.json()
   const s=await this.load()
   let headers={},result
   if(op==='connect'){
    need(!s.uid||s.uid===b.verified.uid,'identity')
    s.uid=b.verified.uid;s.jar=b.verified.jar
    result=b.result
    s.auth=Array.from(await digest(token))
    if(!s.vapid)s.vapid=await vapid(origin)
    s.last={at:Date.now(),status:'checked'}
   }else{
    need(token&&s.auth&&s.exp>Date.now()&&crypto.subtle.timingSafeEqual(await digest(token),new Uint8Array(s.auth)),'locked')
    if(op==='erase'){
     await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()
     return json({ok:true},200,{'Set-Cookie':cookie('')})
    }
    if(op==='read'){
     need(s.uid,'session')
     try{result=await nazem(s)}catch(e){await this.save(s);throw e}
    }else if(op==='subscribe'){
     const sub=validateSub(b.sub)
     await push({...s,sub},{title:'متابعة ناظم',body:'تم تفعيل إشعارات هذا الجهاز.'},'welcome')
     s.sub=sub
    }else if(op==='settings'){
     need(Number.isInteger(b.minute)&&b.minute>=0&&b.minute<1440&&Array.isArray(b.days)&&b.days.length&&b.days.every(d=>Number.isInteger(d)&&d>=0&&d<7))
     need(!b.enabled||s.sub&&s.uid,'subscription')
     Object.assign(s,{enabled:b.enabled===true,minute:b.minute,days:b.days,names:b.names===true,retry:0,retryAt:null})
     s.at=next(s,Date.now())
    }else if(op==='test'){
     need(s.sub,'subscription')
     result=await nazem(s)
     if(result.count)await push(s,{...summary(result,s.names),title:'تجربة · '+result.count},'test')
    }else need(op==='state')
   }
   // Renew only after the signed-in browser successfully reads its own live report.
   if(result && (op==='connect'||op==='read'||op==='test')){
    s.exp=Date.now()+sessionSeconds*1000
    headers={'Set-Cookie':cookie(who+'.'+token)}
   }
   if(!s.at)s.at=next(s,Date.now())
   if(op!=='state')await this.save(s)
   return json({minute:s.minute,days:s.days,enabled:s.enabled,names:s.names,connected:!!s.uid,subscribed:!!s.sub,at:s.at,last:s.last,publicKey:s.vapid.publicKey,result},200,headers)
  }catch(e){return json({error:safe(e)},400)}
 }
 alarm(){return this.serial(async()=>{
  const quota=await this.ctx.storage.get('quota')
  if(quota){if(quota.until<=Date.now())await this.ctx.storage.delete('quota');else await this.ctx.storage.setAlarm(quota.until);return}
  const s=await this.load(),t=Date.now(),at=s.at
  if(!s.enabled||!at)return
  if(t<at){await this.save(s);return}
  try{
   if(t-at>900000||day(t)!==day(at)||s.done.includes(at)){s.last={at:t,status:'expired'}}
   else{
    const r=await nazem(s)
    need(r.date===day(at),'date')
    if(r.count)await push(s,summary(r,s.names),'daily-'+at)
    s.last={at:Date.now(),status:r.count?'sent':'complete'}
   }
  }catch(e){
   const status=safe(e)
   s.last={at:Date.now(),status}
   if(!['session','identity','revoked'].includes(status)&&s.enabled&&(s.retry||0)<2&&t-at<800000){
    s.retry=(s.retry||0)+1;s.retryAt=Date.now()+s.retry*15000
    await this.save(s);return
   }
   if(status==='session'||status==='identity'){s.enabled=false;s.jar=null}
   if(s.sub&&status!=='push'){
    try{await push(s,{title:'تعذّر فحص ناظم',body:status==='session'?'جدّد تسجيل الدخول.':'تعذر تأكيد التقرير من الموقع.'},'error-'+at)}catch{}
   }
  }
  s.done=[...s.done.filter(x=>day(x)===day(at)),at]
  s.retry=0;s.retryAt=null;s.at=next(s,Date.now())
  await this.save(s)
 })}
}
