self.addEventListener('push',e=>{
 let data={}
 try{data=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(data.title||'متابعة ناظم',{body:data.body||'تحقق من التقرير',dir:'rtl',lang:'ar',tag:data.tag,icon:'/icon.png'}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
  for(const c of await clients.matchAll({type:'window',includeUncontrolled:true})){
   if(new URL(c.url).origin===location.origin){await c.focus();c.postMessage('refresh');return}
  }
  await clients.openWindow('/')
 })())
})
