'use strict';
const {webkit}=require('playwright');
const path=require('path');
(async()=>{
 const browser=await webkit.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const pageHtml=`<!doctype html><html class="nz-v2" data-nz-desktop="false" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
 :root{--nz-outline:#ccd5db;--nz-card:#fff;--nz-ink:#123;--nz-primary:#345;--nz-muted:#667;--nz-on-primary:#fff}
 *{box-sizing:border-box}body{margin:0;font:16px sans-serif}.v-tabs-bar{display:flex;width:320px}.v-slide-group__wrapper{overflow:hidden;width:260px}.v-slide-group__content{display:flex;width:max-content}.v-tab{width:110px;flex:0 0 110px;height:48px;display:flex;align-items:center}.v-slide-group__prev,.v-slide-group__next{width:30px}.v-data-table__mobile-row{height:48px}.v-data-table__mobile-row__header,.v-data-table__mobile-row__cell{max-width:50%}table{width:100%}
 </style></head><body><div class="v-application"><div class="v-tabs"><div class="v-tabs-bar"><button class="v-slide-group__prev">‹</button><div class="v-slide-group__wrapper"><div class="v-slide-group__content"><div class="v-tab v-tab--active" role="tab" aria-selected="true">عرض الخطط</div><div class="v-tab" role="tab">إضافة خطة</div><div class="v-tab" role="tab">متابعة الخطط</div><div class="v-tab" role="tab">إيقاف الخطط</div><div class="v-tab" role="tab">تفاصيل خطط الحفظ</div></div></div><button class="v-slide-group__next">›</button></div></div><div class="v-data-table"><div class="v-data-table__wrapper"><table><tbody><tr><td class="v-data-table__mobile-row"><div class="v-data-table__mobile-row__header">اسم الطالب</div><div class="v-data-table__mobile-row__cell">أحمد محمد</div></td><td class="v-data-table__mobile-row"><div class="v-data-table__mobile-row__header">عدد الأجزاء الموجودة في الخطة التعليمية وغير موجودة بالاختبارات</div><div class="v-data-table__mobile-row__cell">1</div></td><td class="v-data-table__mobile-row"><div class="v-data-table__mobile-row__header">الحلقة</div><div class="v-data-table__mobile-row__cell">النور</div></td></tr></tbody></table></div></div></div><script>document.querySelectorAll('.v-tab').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('.v-tab').forEach(x=>{x.classList.remove('v-tab--active');x.setAttribute('aria-selected','false')});t.classList.add('v-tab--active');t.setAttribute('aria-selected','true')}));</script></body></html>`;
 await page.route('https://nazem-plus.com/**',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:pageHtml}));
 await page.goto('https://nazem-plus.com/educational-plans');
 await page.addScriptTag({path:path.resolve('nazem-v39.js')});
 await page.waitForTimeout(1000);if(!await page.locator('.nz-liquid-planbar').count())throw Error('lens missing: '+JSON.stringify({errors, origin:await page.evaluate(()=>location.origin), path:await page.evaluate(()=>location.pathname), classes:await page.locator('.v-tabs').getAttribute('class'), style:await page.locator('#nazem-v39-layout').count(),labels:await page.locator('.v-tab').allTextContents(), flag:await page.evaluate(()=>window.__nazem39),student:await page.locator('.nz-student-card').count()}));await page.waitForSelector('.nz-student-card');
 const size=await page.locator('.nz-student-card .v-data-table__mobile-row').nth(1).evaluate(e=>({height:e.getBoundingClientRect().height,header:e.querySelector('.v-data-table__mobile-row__header').getBoundingClientRect().width,total:e.getBoundingClientRect().width}));
 if(size.height>180||size.header<size.total*.35)throw new Error('Student field cramped: '+JSON.stringify(size));
 const start=await page.locator('.v-tab--active').boundingBox(), wrap=await page.locator('.v-slide-group__wrapper').boundingBox();
 const emit=async(type,x,y)=>page.evaluate(({type,x,y})=>{const t={identifier:7,target:window.targetTab,clientX:x,clientY:y,pageX:x,pageY:y};const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperties(e,{touches:{value:type==='touchend'?[]:[t]},changedTouches:{value:[t]},targetTouches:{value:type==='touchend'?[]:[t]}});window.targetTab.dispatchEvent(e);},{type,x,y});
 await page.evaluate(()=>window.targetTab=document.querySelector('.v-tab--active'));
 await emit('touchstart',start.x+start.width/2,start.y+start.height/2);await page.waitForTimeout(220);
 await emit('touchmove',wrap.x+2,start.y+start.height/2);await page.waitForTimeout(700);
 const during=await page.locator('.v-slide-group__wrapper').evaluate(e=>e.scrollLeft);
 if(Math.abs(during)<5)throw Error('Tab bar did not scroll at edge: '+during);
 await emit('touchend',wrap.x+2,start.y+start.height/2);await page.waitForTimeout(350);
 const after=await page.locator('.v-slide-group__wrapper').evaluate(e=>e.scrollLeft);
 if(Math.abs(after)<5)throw Error('Tab scroll reset on release: '+after);
 console.log('PASS: WebKit student spacing and persistent edge scrolling',JSON.stringify({size,during,after}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
