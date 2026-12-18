import {CookieJar} from 'tough-cookie'
import {buildPushPayload} from '@block65/webcrypto-web-push'
export function need(v,code='invalid'){if(!v)throw Error(code);return v}
export const day=t=>new Date(t+10800000).toISOString().slice(0,10)
export function next(s,t){
 if(!s.enabled||!s.sub||!s.uid)return null
 const start=Date.parse(day(t)+'T00:00:00+03:00')
 for(let n=0;n<=7;n++){
  const at=start+n*86400000+s.minute*60000
  if(at>t&&s.days.includes(new Date(at+10800000).getUTCDay())&&!s.done.includes(at))return at
 }
 return null
}
export function report(data,date){
 const list=data?.data
 need([true,1,'1','success'].includes(data?.status)&&Array.isArray(list),'format')
 for(const m of [data,data.meta||{}])need((m.total==null||Number(m.total)===list.length)&&!(m.last_page>1)&&!m.next_page_url,'partial')
 const groups=new Map(),seen=new Set()
 function clean(x){need(typeof x==='string'&&x.trim()&&x.length<300,'format');return x.trim().replace(/\s+/gu,' ')}
 for(const r of list){
  if(r.date)need(String(r.date).slice(0,10).replaceAll('/','-')===date,'date')
  const name=clean(r.class_name),company=clean(r.company_name),key=JSON.stringify([company,name])
  if(r.student_id!=null){const id=key+'#'+r.student_id;need(!seen.has(id),'duplicate');seen.add(id)}
  if(!groups.has(key))groups.set(key,{name,company,students:[]})
  groups.get(key).students.push(clean(r.full_name))
 }
 return {date,count:list.length,groups:[...groups.values()].sort((a,b)=>b.students.length-a.students.length)}
}
export function summary(r,names){
 const common=new Set(r.groups.map(g=>g.company)).size===1
 const title='المتبقي '+r.count+(common?' · '+r.groups[0].company:'')
 const lines=r.groups.map(g=>g.students.length+' · '+g.name+(common?'':' — '+g.company)+(names?'\n'+g.students.slice(0,3).join('، ')+(g.students.length>3?'…':''):''))
 let body=''
 for(let i=0;i<lines.length;i++){
  if(new TextEncoder().encode(body+lines[i]).length>2300){body+='و'+(lines.length-i)+' حلقات أخرى';break}
  body+=lines[i]+'\n'
 }
 return {title,body:body.trim()}
}
export function validateSub(s){
 const u=new URL(s.endpoint)
 need(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&s.endpoint.length<2048&&(/^(?:[a-z0-9-]+\.)*push\.apple\.com$/.test(u.hostname)||['fcm.googleapis.com','updates.push.services.mozilla.com'].includes(u.hostname)),'subscription')
 need(/^[\w-]{87}$/.test(s.keys?.p256dh)&&/^[\w-]{22}$/.test(s.keys?.auth),'subscription')
 return {endpoint:u.href,keys:{auth:s.keys.auth,p256dh:s.keys.p256dh}}
}
export async function vapid(origin){
 const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])
 const k=await crypto.subtle.exportKey('jwk',pair.privateKey)
 const bytes=await crypto.subtle.exportKey('raw',pair.publicKey)
 return {publicKey:btoa(String.fromCharCode(...new Uint8Array(bytes))),privateKey:k.d,subject:origin}
}
export async function push(s,message,tag,send=fetch){
 const sub=validateSub(s.sub)
 const payload=await buildPushPayload({data:JSON.stringify({...message,tag}),options:{ttl:300}},sub,s.vapid)
 const res=await send(sub.endpoint,{...payload,redirect:'manual',signal:AbortSignal.timeout(10000)})
 if([404,410].includes(res.status)){s.enabled=false;s.sub=null;throw Error('revoked')}
 need(res.ok,'push')
}
export async function nazem(s,credentials,send=fetch,clock=Date.now){
 const jar=credentials||!s.jar?new CookieJar():CookieJar.deserializeSync(s.jar)
 async function req(path,body){
  const url='https://api.nazem-plus.com/api/'+path
  const headers={Accept:'application/json',Origin:'https://nazem-plus.com',Referer:'https://nazem-plus.com/','X-Requested-With':'XMLHttpRequest',Cookie:jar.getCookieStringSync(url)}
  if(body){
   const token=jar.getCookiesSync(url).find(c=>c.key==='XSRF-TOKEN')
   need(token,'session')
   headers['X-XSRF-TOKEN']=decodeURIComponent(token.value);headers['Content-Type']='application/json'
  }
  const res=await send(url,{headers,method:body?'POST':'GET',body:body&&JSON.stringify(body),redirect:'manual',signal:AbortSignal.timeout(12000),cache:'no-store'})
  for(const c of res.headers.getSetCookie?.()??res.headers.getAll('Set-Cookie'))jar.setCookieSync(c,url,{ignoreError:true})
  if([401,419,422].includes(res.status))throw Error('session')
  need(res.ok,'source')
  if(!body&&path!=='csrf-cookie')return res.json()
 }
 async function login(c){
  await req('csrf-cookie')
  await req('login',{username:c.username,password:c.password,remember:true})
 }
 if(credentials)await login(credentials)
 let user
 try{user=await req('user')}catch(e){
  if(credentials||e.message!=='session'||!s.recovery||s.blocked)throw e
  s.blocked=true
  await login(s.recovery);user=await req('user')
 }
 const u=user?.user??user
 const id=String(u?.id??u?.user_id??u?.employee_id??'')
 need(id&&(!s.uid||s.uid===id),'identity')
 s.uid=id;s.blocked=false
 const d=day(clock())
 const result=report(await req('activity-remain-students'),d)
 need(day(clock())===d,'date')
 s.jar=jar.serializeSync()
 return result
}
