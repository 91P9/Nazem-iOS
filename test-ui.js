'use strict';
// Exercise the entire browser-side script against an offline DOM and a fake site.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname+'/nazem-ui.js','utf8');

class Element {
  constructor(tag,vars={}) {
    this.tag = tag;
    this.children = [];
    this.handlers = new Map();
    this.attributes = new Map();
    this.dataset = {};
    const classes=new Set();
    this.classList = {
      add:name=>classes.add(name),contains:name=>classes.has(name),remove:name=>classes.delete(name),
      toggle(name,enabled){if(enabled)classes.add(name);else classes.delete(name);}
    };
    this.style = {setProperty:(key,value)=>vars[key]=value};
    this.textContent = '';
    this.value = '';
  }

  get options() { return this.children; }

  append(...children) {
    children.forEach(child=>{
      this.children.push(child);
      child.parentElement = this;
    });
    if(this.tag==='select'&&!this.value)this.value=this.children[0]?.value||'';
  }

  appendChild(child) { this.append(child); }
  addEventListener(name,fn) { this.handlers.set(name,fn); }
  setAttribute(name,value) { this.attributes.set(name,value); }
  querySelectorAll(selector) {
    const children=this.children.flatMap(child=>[child,...child.querySelectorAll('*')]);
    return selector==='*'?children:children.filter(child=>child.className?.split(' ').includes(selector.slice(1)));
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0]||null; }
  closest() { return null; }
  getBoundingClientRect() { return {width:100,height:50}; }

  remove() {
    if(!this.parentElement)return;
    const siblings=this.parentElement.children;
    siblings.splice(siblings.indexOf(this),1);
    this.parentElement=null;
  }

  click() {
    if(!this.disabled&&!this.hidden)return this.handlers.get('click')?.();
  }
}

function fixture(){
  const vars={}, timers=new Map(), observers=[], operations=[];
  let timerId=0, popup=null, currentUser={id:'teacher-a',name:'Test Teacher',halaqa:{name:'Test Group'}};
  const viewport={content:'width=900,user-scalable=no,maximum-scale=1,viewport-fit=cover'};
  const root=new Element('html',vars), head=new Element('head'), body=new Element('body');
  const page=new Element('main');
  body.append(page);
  const student={student_id:101,name:'Test Student'};
  const secondStudent={student_id:102,name:'Second Test Student'};
  const card=new Element('section');
  card.className='epf-student';
  card.dataset.studentId=101;
  page.append(card);
  const day={id:7}, recitationDay={id:8}, masteryDay={id:9};
  const secondDay={id:7};
  const item={id:21,type:'revision'}, recitation={id:22,type:'recitation'}, mastery={id:23,type:'mastery'};
  const secondItem={id:24,type:'mastery'};
  let rejectDay=false, rejectDayId=7, readAvailable=true, readCount=0, otherAlsoAttendance=false;
  const dayResult={accepted:true};
  const failure=new Error('simulated lost response');
  const records=new Map();
  function record(){
    const key=currentUser.id+'/'+app.selectedHalaqaId+'/'+app.selectedDate;
    if(!records.has(key))records.set(key,{attendance:'2',secondAttendance:'2',verses:{7:2,8:3,9:4},secondVerses:{},other:5});
    return records.get(key);
  }

  const app={
    followUp:{students:[student,secondStudent]}, filteredStudents:[student,secondStudent], planId:9, selectedHalaqaId:41, selectedDate:'2000-01-02',
    attendanceStatus:{101:'2',102:'2'}, dayForms:{7:{verse:2,saving:false},8:{verse:3,saving:false},9:{verse:4,saving:false}}, otherForms:{101:{3:5}},
    $set:(object,key,value)=>object[key]=value,
    attendanceOf(value){return this.attendanceStatus[value.student_id];},
    dayForm(value){return this.dayForms[value.id];},
    otherForm(value){return this.otherForms[value.student_id];},
    dayMetricsPayload(){return {};},
    canSaveDay(){return true;},
    canSaveOther(){return true;},
    async loadFollowUp(){
      readCount++;
      if(!readAvailable){
        this.fetchFollowUpApiError={status:true};
        return false;
      }
      const server=record();
      this.fetchFollowUpApiError=null;
      this.followUp={students:[student,secondStudent]};
      this.attendanceStatus={101:server.attendance,102:server.secondAttendance};
      this.dayForms=Object.fromEntries(Object.entries({...server.verses,...server.secondVerses}).map(([id,verse])=>[id,{verse,saving:false}]));
      this.otherForms={101:{3:server.other}};
    },
    $toast:{success(){}},
    $options:{methods:{
      async saveAttendance(value){
        const reply={data:{status:true}};
        if(reply.data.status){
          const attendance=this.attendanceOf(value);
          operations.push(['attendance',attendance,currentUser.id]);
          if(value.student_id===101)record().attendance=attendance;
          else record().secondAttendance=attendance;
          this.$toast.success();
          await this.loadFollowUp();
        }
      },
      async saveDay(person,planItem,value){
        assert.equal(this,app);
        const reply={data:{status:true}};
        if(reply.data.status){
          this.dayMetricsPayload(planItem,value);
          operations.push(['day',person.student_id,value.id,this.dayForm(value).verse,currentUser.id]);
          if(value.id===rejectDayId&&rejectDay===true)throw failure;
          (person.student_id===101?record().verses:record().secondVerses)[value.id]=this.dayForm(value).verse;
          if(value.id===rejectDayId&&rejectDay==='after-commit')throw failure;
          this.$toast.success();
          await this.loadFollowUp();
          return dayResult;
        }
      },
      async saveOther(value){
        const reply={data:{status:true}};
        if(reply.data.status){
          operations.push(['other',this.otherForm(value)[3],currentUser.id]);
          record().other=this.otherForm(value)[3];
          if(otherAlsoAttendance)await this.saveAttendance(value);
          this.$toast.success();
          await this.loadFollowUp();
        }
      },
      async completeLate(value){
        const reply={data:{status:true}};
        if(reply.data.status){
          operations.push(['late',value.id,currentUser.id]);
          this.$toast.success();
          await this.loadFollowUp();
          return reply;
        }
      }
    }},
    $router:{beforeEach(guard){app.routeGuard=guard;}},
    async setAttendanceStatus(person,status){
      this.attendanceStatus[person.student_id]=status;
      await Promise.resolve();
      return this.saveAttendance(person);
    }
  };
  for(const [name,fn] of Object.entries(app.$options.methods))app[name]=fn.bind(app);
  page.__vue__=app;
  const site={__vue__:{$store:{getters:{
    'auth/authenticated':true,
    get ['auth/currentUser'](){return currentUser;}
  }}}};
  const document={
    documentElement:root, head, body,
    createElement:tag=>new Element(tag),
    querySelector(selector){
      if(selector.startsWith('meta'))return viewport;
      if(selector==='.epf-page')return page;
      if(selector==='#app')return site;
      if(selector==='[data-nz-glass-holding]')return popup?.holding?popup:null;
      return null;
    },
    querySelectorAll(selector){
      if(selector.startsWith('meta'))return [viewport];
      return selector.includes('[role="listbox"]')&&popup?[popup]:[];
    },
    getElementById(id){return page.children.find(child=>child.id===id);},
    addEventListener(){}
  };
  const window={scrollY:0,addEventListener(){},removeEventListener(){},scrollTo(){}};
  window.top=window.self=window;
  const sandbox={
    window,document,location:{origin:'https://nazem-plus.com',pathname:'/test'},
    MutationObserver:class {
      constructor(callback){observers.push(callback);}
      observe(){}
    },
    getComputedStyle:()=>({visibility:'visible',display:'block'}),
    requestAnimationFrame:fn=>fn(), setTimeout(fn,delay){timers.set(++timerId,{fn,delay});return timerId;},
    clearTimeout:id=>timers.delete(id),setInterval:()=>1,clearInterval(){},confirm:()=>true
  };
  vm.runInNewContext(source,sandbox);
  const api=window.__nazemUI;
  api.apply({profileId:'device-a'});
  function render(){
    for(const [id,{fn,delay}] of [...timers]){
      if(delay>1000)continue;
      timers.delete(id);
      fn();
    }
    return document.getElementById('nz-batchbar').controls;
  }

  return {
    api,app,student,secondStudent,item,day,recitation,recitationDay,mastery,masteryDay,secondItem,secondDay,operations,record,dayResult,render,vars,viewport,card,
    get bar(){return document.getElementById('nz-batchbar');},
    setReadAvailable(value){readAvailable=value;},
    rejectDay(value,id=7){rejectDay=value;rejectDayId=id;},
    setOtherAlsoAttendance(value){otherAlsoAttendance=value;},
    reads(){return readCount;},
    expireStatus(){
      for(const [id,timer] of [...timers])if(timer.delay===4200){timers.delete(id);timer.fn();}
    },
    individual(title){return card.querySelectorAll('.nz-save-one').find(button=>button.textContent===title);},
    setUser(id){currentUser={...currentUser,id};},
    setPopup(open,holding=false){
      const target=new Element('div');
      target.holding=holding;
      target.matches=()=>true;
      popup=open?target:null;
      observers.at(-1)([{target,attributeName:'class'}]);
    }
  };
}

async function check(){
  const f=fixture();
  const {api,app,student,item,day,recitation,recitationDay,mastery,masteryDay,operations,render}=f;
  render();
  assert.equal(f.bar.hidden,true,'no empty draft bar');
  api.apply({desktop:true,scale:0.5,theme:'night',dark:true});
  assert.equal(f.vars['--nz-scale'],'0.5');
  assert.equal(f.vars['--nz-card'],'#202226');
  assert.equal(f.vars['--nz-drawer-bg'],'#202226');
  assert.match(f.viewport.content,/width=device-width/);
  assert.match(f.viewport.content,/maximum-scale=1/);
  assert.match(f.viewport.content,/user-scalable=no/);
  assert.match(f.viewport.content,/viewport-fit=cover/);
  f.api.apply({pinchZoom:true});
  assert.match(f.viewport.content,/maximum-scale=5/);
  assert.match(f.viewport.content,/user-scalable=yes/);
  f.api.apply({pinchZoom:false});
  assert.match(f.viewport.content,/maximum-scale=1/);
  assert.match(f.viewport.content,/user-scalable=no/);
  api.apply({desktop:false,scale:1.2,theme:'sand'});
  assert.equal(f.vars['--nz-scale'],'1.2');
  assert.equal(f.vars['--nz-drawer-bg'],'#594330');
  assert.equal(api.accountInfo().name,'Test Teacher');
  assert.equal(api.accountInfo().group,'Test Group');
  assert.equal(api.accountInfo().id,undefined);

  app.dayForms[7].verse=6;
  await app.saveDay(student,item,day);
  app.dayForms[8].verse=7;
  await app.saveDay(student,recitation,recitationDay);
  app.dayForms[9].verse=8;
  await app.saveDay(student,mastery,masteryDay);
  app.otherForms[101][3]=10;
  await app.saveOther(student);
  for(const attendance of ['3','4','5','2','4'])await app.setAttendanceStatus(student,attendance);
  assert.equal(api.pendingCount(),5);
  assert.equal(f.reads(),0,'default staging never refreshes');
  assert.equal(operations.length,0,'default staging never writes');
  assert.match(render().label.textContent,/طالب واحد.*5 عمليات/);
  assert.equal(f.bar.hidden,false);
  assert.equal(render().details.hidden,true,'the batch sheet stays compact until opened');
  render().toggle.click();
  assert.equal(render().details.hidden,false,'the full report opens on demand');
  assert.ok(render().report.children.some(row=>/Test Student.*المراجعة/.test(row.textContent)));
  assert.ok(render().report.children.some(row=>/الحضور: حالة الحضور المحددة/.test(row.textContent)));
  assert.ok(f.card.querySelector('.nz-pending').textContent.includes('الحضور: حالة الحضور المحددة'));
  await app.setAttendanceStatus(student,'5');
  assert.ok(render().report.children.some(row=>/الحضور: حالة الحضور المحددة/.test(row.textContent)),
    'the overlay does not guess an attendance label from a numeric status code');
  await app.setAttendanceStatus(student,'4');
  await app.setAttendanceStatus(student,'4');
  f.setPopup(true);
  assert.equal(f.bar.hidden,true);
  f.setPopup(false);
  assert.equal(f.bar.hidden,false);

  // The new independent action submits only the named draft and blocks a fast second press.
  const immediate=f.individual('حفظ المراجعة الآن');
  assert.ok(immediate);
  const saving=immediate.click();
  assert.equal(api.isSaving(),true);
  await immediate.click();
  await saving;
  assert.equal(api.isSaving(),false);
  assert.deepEqual(operations,[['day',101,7,6,'teacher-a']]);
  assert.equal(api.pendingCount(),4);
  assert.equal(f.reads(),1);

  let navigation;
  app.routeGuard({path:'/other'}, {}, value=>navigation=value);
  assert.equal(navigation,false);
  await render().save.click();
  assert.deepEqual(operations.slice(1),[
    ['day',101,8,7,'teacher-a'],['day',101,9,8,'teacher-a'],['other',10,'teacher-a'],['attendance','4','teacher-a']
  ]);
  assert.equal(api.pendingCount(),0);
  assert.equal(f.reads(),5,'batch verifies each independent write against a fresh site readback');

  // An official cascading attendance write counts as the same attempt.
  f.setOtherAlsoAttendance(true);
  app.otherForms[101][3]=14;
  app.saveOther(student);
  await app.setAttendanceStatus(student,'5');
  let start=operations.length;
  await render().save.click();
  assert.deepEqual(operations.slice(start),[['other',14,'teacher-a'],['attendance','5','teacher-a']]);
  assert.equal(api.pendingCount(),0);
  f.setOtherAlsoAttendance(false);

  // A failed row stays uncertain, while independent students/forms still submit.
  f.rejectDay(true,8);
  app.dayForms[7].verse=12;
  app.saveDay(student,item,day);
  app.dayForms[8].verse=13;
  app.saveDay(student,recitation,recitationDay);
  app.otherForms[101][3]=15;
  app.saveOther(student);
  start=operations.length;
  await render().save.click();
  assert.deepEqual(operations.slice(start),[
    ['day',101,7,12,'teacher-a'],['day',101,8,13,'teacher-a'],['other',15,'teacher-a']
  ]);
  assert.equal(api.pendingCount(),1);
  assert.equal(render().save.disabled,true);
  assert.equal(await api.discardPending(true),false);
  f.setReadAvailable(false);
  await render().reconcile.click();
  assert.equal(render().accept.hidden,true);
  f.setReadAvailable(true);
  await render().reconcile.click();
  assert.equal(app.dayForms[8].verse,7);
  assert.equal(operations.length,start+3);
  render().accept.click();
  assert.equal(api.pendingCount(),0);
  assert.equal(f.record().other,15);

  // A lost response after commit can be resolved without posting a second write.
  f.rejectDay('after-commit');
  app.dayForms[7].verse=11;
  app.saveDay(student,item,day);
  start=operations.length;
  await render().save.click();
  assert.equal(f.record().verses[7],11);
  assert.equal(api.pendingCount(),0);
  assert.equal(operations.length,start+1);

  // Reverting the visible value removes the draft and offline cancel restores a known baseline.
  app.otherForms[101][3]=19;
  app.saveOther(student);
  assert.equal(api.pendingCount(),1);
  app.otherForms[101][3]=15;
  f.api.apply({});
  render();
  assert.equal(api.pendingCount(),0);
  await app.setAttendanceStatus(student,'2');
  f.setReadAvailable(false);
  assert.equal(await api.refreshPreservingDrafts(),false);
  assert.equal(api.pendingCount(),1);
  assert.equal(await api.discardPending(true),true);
  assert.equal(app.attendanceStatus[101],'5');

  // A successful refresh updates the visible baseline while retaining queued draft values.
  f.setReadAvailable(true);
  await app.setAttendanceStatus(student,'2');
  f.record().attendance='4';
  assert.equal(await api.refreshPreservingDrafts(),true);
  assert.equal(app.attendanceStatus[101],'2');
  assert.equal(api.pendingCount(),1);

  // Same plan/record in another group, date, account or device cannot use that draft.
  const combinations=[
    {enter(){app.selectedHalaqaId=42;},leave(){app.selectedHalaqaId=41;}},
    {enter(){app.selectedDate='2000-01-03';},leave(){app.selectedDate='2000-01-02';}},
    {enter(){f.setUser('teacher-b');},leave(){f.setUser('teacher-a');}},
    {enter(){api.apply({profileId:'device-b'});},leave(){api.apply({profileId:'device-a'});}}
  ];
  for(const {enter,leave} of combinations){
    enter();
    await app.loadFollowUp();
    assert.equal(render().save.hidden,true);
    assert.equal(f.individual('حفظ الحضور الآن'),undefined);
    assert.equal(await api.discardPending(true),false);
    leave();
    await app.loadFollowUp();
    render();
    assert.ok(f.individual('حفظ الحضور الآن'));
    assert.equal(app.attendanceStatus[101],'2');
  }
  assert.equal(await api.discardPending(true),true);
  assert.equal(app.attendanceStatus[101],'4');

  // A batch can contain different students and an explicit late-completion action.
  f.setOtherAlsoAttendance(false);
  await app.setAttendanceStatus(student,'3');
  await app.setAttendanceStatus(f.secondStudent,'4');
  app.completeLate({id:303,student_id:101});
  assert.equal(api.pendingCount(),3);
  start=operations.length;
  await render().save.click();
  assert.deepEqual(operations.slice(start),[
    ['late',303,'teacher-a'],['attendance','3','teacher-a'],['attendance','4','teacher-a']
  ]);
  assert.equal(f.record().attendance,'3');
  assert.equal(f.record().secondAttendance,'4');
  assert.equal(api.pendingCount(),0);

  // Attendance is a valid save on its own, even when that student has no plan rows.
  await app.setAttendanceStatus(f.secondStudent,'3');
  start=operations.length;
  await render().save.click();
  assert.deepEqual(operations.slice(start),[['attendance','3','teacher-a']]);
  assert.equal(f.record().secondAttendance,'3');
  assert.equal(api.pendingCount(),0);

  // A plan and attendance for a second student are saved as separate rows,
  // and the completed report names each row instead of showing one toast only.
  f.app.dayForms[7].verse=16;
  await f.app.saveDay(f.secondStudent,f.secondItem,f.secondDay);
  await f.app.setAttendanceStatus(f.secondStudent,'5');
  start=operations.length;
  await render().save.click();
  assert.deepEqual(operations.slice(start),[
    ['day',102,7,16,'teacher-a'],['attendance','5','teacher-a']
  ]);
  assert.equal(f.record().secondVerses[7],16);
  assert.equal(f.record().secondAttendance,'5');
  assert.equal(api.pendingCount(),0);
  assert.ok(render().report.children.some(row=>/Second Test Student.*الحضور: حالة الحضور المحددة.*تم حفظ/.test(row.textContent)));
  f.expireStatus();
  render();
  assert.equal(f.bar.hidden,true,'the completed results panel disappears after its brief confirmation');
  assert.equal(render().report.children.length,0,'completed student rows are not retained indefinitely');

  const many=fixture();
  const classList=Array.from({length:30},(_,index)=>({student_id:1000+index,name:`Student ${index+1}`}));
  many.app.filteredStudents=classList;
  many.render();
  await many.app.loadFollowUp();
  for(const person of classList)await many.app.setAttendanceStatus(person,'4');
  assert.equal(many.api.pendingCount(),30,'each distinct student has one staged attendance update');
  const manyControls=many.render();
  assert.equal(manyControls.save.hidden,false,'bulk save remains visible for a 30-student queue');
  assert.match(manyControls.label.textContent,/30 طالباً.*30 عملية/);
  assert.equal(manyControls.details.hidden,true,'a large queue does not cover the student page by default');
  manyControls.toggle.click();
  assert.equal(many.render().report.children.length,30,'all students remain reachable in the expanded scrollable report');

  // An unsupported session keeps the site's handlers. A previously wrapped
  // component can no longer execute stale writes after identity disappears.
  f.setUser(null);
  const beforeStale=operations.length;
  await app.saveDay(student,item,day);
  assert.equal(operations.length,beforeStale);
  const unsupported=fixture();
  unsupported.setUser(null);
  assert.equal(unsupported.render().save.hidden,true);
  assert.equal(await unsupported.app.saveDay(unsupported.student,unsupported.item,unsupported.day),unsupported.dayResult);
  assert.equal(unsupported.operations.length,1);

  console.log('PASS: separate multi-student batch writes, per-row site readback and report, independent save, partial and lost responses, scoped refresh and rollback');
}
check().catch(error=>{console.error(error);process.exitCode=1;});
