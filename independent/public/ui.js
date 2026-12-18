'use strict'
const $=id=>document.getElementById(id)
const messages={limit:'محاولات كثيرة. انتظر خمس دقائق ثم أعد المحاولة.',locked:'سجّل الدخول من جديد.',setup:'يحتاج مسؤول الاستضافة إكمال الإعداد.',session:'تحقق من تسجيل دخول ناظم أو جدّد الجلسة.',identity:'الحساب مختلف. احذف الربط قبل تغيير الحساب.',partial:'وصل جزء من التقرير فقط.',date:'تعذرت مطابقة التاريخ.',source:'تعذر الاتصال بموقع ناظم.',format:'تعذر التحقق من صيغة التقرير.',revoked:'أعد تفعيل الإشعارات.',duplicate:'تكرّر طالب في الحلقة.',subscription:'اربط الحساب وفعّل الإشعارات أولًا.',push:'لم تقبل خدمة الإشعارات الطلب.',network:'تعذر إكمال الاتصال. أعد المحاولة.',sent:'قبلت خدمة الإشعارات التقرير',complete:'لا يوجد متبقون في التقرير',checked:'تم التحقق من الحساب',expired:'تجاوز الفحص الوقت المحدد',invalid:'تحقق من الوقت والأيام.'}
let state,registration
function say(s=''){$('msg').textContent=s;$('msg').hidden=!s}
function tab(settings){$('report').hidden=settings;$('settings').hidden=!settings;$('today').classList.toggle('selected',!settings);$('prefs').classList.toggle('selected',settings)}
function time(t){return new Date(t).toLocaleString('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',weekday:'long',hour:'numeric',minute:'2-digit'})}
function el(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function btn(text,fn){const b=el('button',text);b.className='secondary';b.onclick=fn;return b}
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map((n,i)=>{
 const l=el('label',n),c=document.createElement('input');c.type='checkbox';l.prepend(c);$('days').append(l);return c
})
function render(r){
 $('groups').replaceChildren()
 $('hero').textContent=r.count+' متبقٍ · '+r.groups.length+' حلقات'
 $('status').textContent=r.date+' · '+(r.count?'آخر تحديث '+time(Date.now()):'لم يُرجع الموقع طلابًا متبقين لهذا التاريخ.')
 for(const g of r.groups){
  const card=el('section',''),head=el('div',''),badge=el('b',g.students.length)
  head.className='line';badge.className='count';head.append(el('h2',g.name),badge);card.append(head,el('small',g.company))
  const list=el('ol','');let all=false
  const draw=()=>{list.replaceChildren(...g.students.slice(0,all?undefined:3).map(n=>el('li',n)))}
  draw();card.append(list)
  if(g.students.length>3){
   const title='عرض البقية ('+(g.students.length-3)+')'
   const toggle=btn(title,()=>{all=!all;draw();toggle.textContent=all?'إخفاء البقية':title})
   card.append(toggle)
  }
  const msg='السلام عليكم ورحمة الله وبركاته\nمتبقي من التنفيذ اليومي لحلقة '+g.name+' ('+g.students.length+')\n'+g.students.map((n,i)=>i+1+'. '+n).join('\n')+'\nنأمل إكمال الإدخال، جزاكم الله خيرًا.'
  const tools=el('div','');tools.className='tools'
  const copy=btn('نسخ الرسالة',async()=>{try{await navigator.clipboard.writeText(msg);copy.textContent='تم النسخ'}catch{say('تعذر النسخ')}})
  const share=btn('مشاركة مع المعلم',async()=>{try{await navigator.share({text:msg})}catch(e){if(e.name!=='AbortError')say('تعذرت المشاركة')}})
  tools.append(copy);if(navigator.share)tools.append(share);card.append(tools);$('groups').append(card)
 }
}
function update(s){
 state=s;$('login').hidden=true;$('app').hidden=false
 $('next').textContent=s.enabled&&s.at?'الفحص القادم · '+time(s.at)+' بتوقيت الرياض':'التذكير متوقف'
 $('sub').textContent=s.subscribed?'يوجد جهاز مرتبط. التفعيل هنا يستبدل الجهاز السابق.':'اضغط للتفعيل ثم اختر السماح.'
 $('enabled').checked=s.enabled;$('names').checked=!!s.names
 $('clock').value=[Math.floor(s.minute/60),s.minute%60].map(n=>String(n).padStart(2,'0')).join(':')
 days.forEach((c,i)=>c.checked=s.days.includes(i))
 $('last').textContent=s.last?time(s.last.at)+' · '+(messages[s.last.status]||'تعذر التحقق'):'لم يبدأ الفحص بعد.'
 if(s.result){render(s.result);tab(false)}
}
async function api(path,body={}){
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await res.json()
 if(data.error==='locked'){$('next').textContent='بتوقيت الرياض';$('login').hidden=false;$('app').hidden=true;$('groups').replaceChildren();$('hero').textContent='متابعة اليوم';state=null}
 if(data.error==='session'||data.error==='identity'){
  $('app').hidden=true;$('login').hidden=false;$('groups').replaceChildren();$('hero').textContent='متابعة اليوم';$('next').textContent='بتوقيت الرياض'
 }
 if(data.error)throw Error(data.error)
 if(path!=='erase')update(data)
 return data
}
async function act(fn){
 say('جارٍ التحقق…')
 try{const text=await fn();say(text||'')}catch(e){say(messages[e.message]||'تعذر إتمام الطلب. تحقق من الاتصال والإذن.')}
}
async function start(){
 const installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches
 if(!installed&&/iPhone|iPad|iPod/.test(navigator.userAgent)){$('install').hidden=false;return}
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(r=>registration=r).catch(()=>say('تعذر تجهيز الإشعارات'))
  navigator.serviceWorker.addEventListener('message',()=>act(async()=>{await api('read')}))
 }
 await act(async()=>{try{await api('state')}catch(e){if(e.message==='locked')return;throw e}
  tab(!state.connected);if(state.connected)await api('read')
 })
}
$('today').onclick=()=>tab(false);$('prefs').onclick=()=>tab(true)
$('login').onsubmit=e=>{
 e.preventDefault()
 const form=e.target,data=Object.fromEntries(new FormData(form))
 form.elements.password.value=''
 const button=form.querySelector('button')
 button.disabled=true
 act(async()=>{
  await api('connect',data)
  form.reset()
  if(!state.enabled)tab(true)
  return 'تم تسجيل الدخول.'
 }).finally(()=>{button.disabled=false})
}
$('allow').onclick=()=>act(async()=>{
 if(!registration||!window.PushManager||!window.Notification)return 'افتح التطبيق من أيقونة الشاشة الرئيسية في متصفح يدعم الإشعارات.'
 if(await Notification.requestPermission()!=='granted')return 'فعّل إذن الإشعارات في إعدادات الجهاز.'
 const k=Uint8Array.from(atob(state.publicKey),c=>c.charCodeAt(0))
 let sub=await registration.pushManager.getSubscription()
 if(sub&&new Uint8Array(sub.options.applicationServerKey).toString()!==k.toString()){await sub.unsubscribe();sub=null}
 sub=sub||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})
 await api('subscribe',{sub:sub.toJSON()})
 $('enabled').checked=true
 $('clock').focus()
 return 'أُرسل إشعار التفعيل. اختر الوقت واضغط حفظ الموعد.'
})
$('time').onsubmit=e=>{e.preventDefault();const [h,m]=$('clock').value.split(':').map(Number)
 act(async()=>{await api('settings',{minute:h*60+m,days:days.flatMap((c,i)=>c.checked?[i]:[]),names:$('names').checked,enabled:$('enabled').checked});return state.enabled?'حُفظ الموعد.':'التذكير متوقف.'})}
$('refresh').onclick=()=>act(async()=>{await api('read')})
$('test').onclick=()=>act(async()=>{const r=await api('test');return r.result.count?'قُبل طلب إرسال التجربة.':'لا يوجد متبقون. لم يُرسل إشعار.'})
$('erase').onclick=()=>{if(confirm('حذف بيانات الربط وإيقاف الفحص نهائيًا لهذا الحساب؟'))act(async()=>{await api('erase');try{const sub=await registration?.pushManager.getSubscription();await sub?.unsubscribe()}catch{}location.reload()})}
start()
