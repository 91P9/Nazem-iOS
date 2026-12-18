import {DurableObject} from 'cloudflare:workers'
import {need,day,next,summary,nazem,push,vapid,validateSub} from './core.js'
const enc=new TextEncoder()
const json=(v,status=200,headers={})=>Response.json(v,{status,headers:{'Cache-Control':'no-store',...headers}})
async function digest(x){return new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(x)))}
const same=async(a,b)=>crypto.subtle.timingSafeEqual(await digest(a),await digest(b))
const cookie=v=>'__Host-nazem='+v+'; Path=/; Max-Age='+(v?2592000:0)+'; HttpOnly; Secure; SameSite=Strict'
const errors=['invalid','format','partial','duplicate','date','identity','source','session','revoked','push','subscription','expired','locked','setup']
const safe=e=>errors.includes(e.message)?e.message:'network'
export default {
 async fetch(request,env){
  const u=new URL(request.url)
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
  if(request.method!=='POST'||request.headers.get('Origin')!==u.origin||request.headers.get('Content-Type')!=='application/json')return json({error:'invalid'},403)
  if(!env.OWNER_KEY||env.OWNER_KEY.length<24)return json({error:'setup'},503)
  if(Number(request.headers.get('content-length'))>12000)return json({error:'invalid'},413)
  try{return await env.CLOCK.get(env.CLOCK.idFromName('owner')).fetch(request)}catch{return json({error:'network'},503)}
 }
}
export class Clock extends DurableObject{
 queue=Promise.resolve()
 serial(fn){
  const op=this.queue.then(fn,fn)
  this.queue=op.catch(()=>{})
  return op
 }
 async key(){return crypto.subtle.importKey('raw',await digest('nazem-v1:'+this.env.OWNER_KEY),'AES-GCM',false,['encrypt','decrypt'])}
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
   const u=new URL(req.url),op=u.pathname.slice(5),b=await req.json()
   const s=await this.load()
   let headers={},result
   if(op==='unlock'){
    need(typeof b.key==='string'&&await same(b.key,this.env.OWNER_KEY),'locked')
    const token=crypto.randomUUID()+crypto.randomUUID()
    s.auth=Array.from(await digest(token));s.exp=Date.now()+2592000000
    headers={'Set-Cookie':cookie(token)}
    if(!s.vapid)s.vapid=await vapid(u.origin)
   }else{
    const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-nazem=([^;]+)/)?.[1]
    need(token&&s.auth&&s.exp>Date.now()&&crypto.subtle.timingSafeEqual(await digest(token),new Uint8Array(s.auth)),'locked')
    if(op==='erase'){
     await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()
     return json({ok:true},200,{'Set-Cookie':cookie('')})
    }
    if(op==='connect'){
     need(typeof b.username==='string'&&b.username&&typeof b.password==='string'&&b.password)
     const c={username:b.username,password:b.password}
     result=await nazem(s,c)
     s.recovery=b.remember===true?c:null
     s.last={at:Date.now(),status:'checked'}
    }else if(op==='read'){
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
   if(!s.at)s.at=next(s,Date.now())
   if(op!=='state')await this.save(s)
   return json({minute:s.minute,days:s.days,enabled:s.enabled,names:s.names,connected:!!s.uid,recovery:!!s.recovery,subscribed:!!s.sub,at:s.at,last:s.last,publicKey:s.vapid.publicKey,result},200,headers)
  }catch(e){return json({error:safe(e)},400)}
 }
 alarm(){return this.serial(async()=>{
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
   if(s.sub&&status!=='push'){
    try{await push(s,{title:'تعذّر فحص ناظم',body:status==='session'?'جدّد تسجيل الدخول.':'تعذر تأكيد التقرير من الموقع.'},'error-'+at)}catch{}
   }
  }
  s.done=[...s.done.filter(x=>day(x)===day(at)),at]
  s.retry=0;s.retryAt=null;s.at=next(s,Date.now())
  await this.save(s)
 })}
}
