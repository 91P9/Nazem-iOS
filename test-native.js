'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync(__dirname + '/native-glass-bridge.js', 'utf8');

function element(text = '', selectorNames = [], attributes = {}) {
  const classes = new Set(selectorNames);
  const attrs = new Map(Object.entries(attributes));
  return {
    innerText:text,
    textContent:text,
    tagName:'DIV',
    direction:'rtl',
    parentElement:null,
    children:[],
    isConnected:true,
    visible:true,
    clicked:0,
    scrolled:0,
    events:[],
    getAttribute(name) { return attrs.get(name) ?? null; },
    setAttribute(name, value) { attrs.set(name, value); },
    removeAttribute(name) { attrs.delete(name); },
    matches(selectors) {
      return selectors.split(',').some(selector => {
        if (classes.has(selector)) return true;
        if (selector === this.tagName.toLowerCase()) return true;
        const tagSelector = selector.match(/^([a-z]+)(\[.*\])$/);
        if (tagSelector) return this.tagName.toLowerCase() === tagSelector[1] && this.matches(tagSelector[2]);
        const match = selector.match(/^\[([^=\]]+)(?:="([^"]+)")?\]$/);
        return match ? attrs.has(match[1]) && (match[2] === undefined || match[2] === attrs.get(match[1])) : false;
      });
    },
    closest(selectors) {
      for (let el = this; el; el = el.parentElement) if (el.matches(selectors)) return el;
      return null;
    },
    add(child) { child.parentElement = this; this.children.push(child); return child; },
    appendChild(child) { return this.add(child); },
    contains(el) { return el === this || this.children.some(child => child.contains(el)); },
    getBoundingClientRect() {
      const width = this.visible ? 100 : 0, height = this.visible ? 40 : 0;
      return {width,height,left:0,right:width,top:0,bottom:height};
    },
    querySelectorAll(selectors) {
      return this.children.flatMap(child => [
        ...(child.matches(selectors) ? [child] : []),
        ...child.querySelectorAll(selectors)
      ]);
    },
    querySelector(selectors) { return this.querySelectorAll(selectors)[0] || null; },
    click() { this.clicked++; this.clickHandler?.(); },
    scrollIntoView() { this.scrolled++; },
    dispatchEvent(event) { this.events.push(event.type); this.eventHandler?.(event); }
  };
}

function load({origin = 'https://nazem-plus.com', topLevel = true} = {}) {
  const docEvents = new Map();
  const windowEvents = new Map();
  const messages = [];
  const frames = [];
  const timers = [];
  const root = element();
  const document = {
    documentElement:root,
    createElement() { return element(); },
    addEventListener(name, fn) { docEvents.set(name, fn); },
    querySelectorAll:selector => root.querySelectorAll(selector),
    getElementById:id => root.querySelector(`[id="${id}"]`),
    hidden:false
  };
  const window = {
    addEventListener(name, fn) { windowEvents.set(name, fn); },
    webkit:{messageHandlers:{nazemGlassTouch:{postMessage(message) { messages.push(message); }}}},
    innerWidth:390,
    innerHeight:780
  };
  window.self = window;
  window.top = topLevel ? window : {};
  const location = {origin, href:origin + '/test'};
  vm.runInNewContext(script, {
    window, document, location, getComputedStyle:el => ({display:'block', visibility:'visible', direction:el.direction}),
    MutationObserver:class { observe() {} disconnect() {} },
    KeyboardEvent:class { constructor(type) { this.type = type; } },
    Event:class { constructor(type) { this.type = type; } },
    requestAnimationFrame(fn) { frames.push(fn); },
    setTimeout(fn) { timers.push(fn); }
  });
  const bridge = window.__nazemNative;
  return {
    root, bridge, messages, windowEvents, docEvents, location,
    flush() { for (const frame of frames.splice(0)) frame(); },
    tick() { for (const timer of timers.splice(0)) timer(); },
    touch(el) {
      const point = {pageX:15,pageY:25,clientX:15,clientY:25};
      const event = {target:el,changedTouches:[point],prevented:false,stopped:false,
        preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;}};
      docEvents.get('touchstart')(event);
      this.lastTouch = event;
      return messages.at(-1)?.token;
    },
    press(el) {
      const event = {pointerType:'touch', pointerId:1, isPrimary:true, target:el, clientX:15, clientY:25,
        prevented:false, stopped:false, preventDefault(){this.prevented=true;}, stopImmediatePropagation(){this.stopped=true;}};
      docEvents.get('pointerdown')(event);
      this.lastPointer = event;
      return messages.at(-1)?.token;
    }
  };
}

// This fixture mirrors the DOM shape observed in the actual plans filter:
// a Vuetify v-select, a role=combobox slot with aria-owns, and a teleported menu.
function fixture() {
  const f = load();
  const opener = f.root.add(element('', ['.v-select']));
  const slot = opener.add(element('', ['.v-input__slot'], {'role':'combobox','aria-owns':'list-1'}));
  const input = slot.add(element('', [], {'inputmode':'none'})); input.tagName = 'INPUT';
  const menu = f.root.add(element('', ['.v-menu__content'], {id:'list-1'})); menu.visible = false;
  const options = Array.from({length:61}, (_,i)=>menu.add(element('اختيار '+i,['.v-list-item'])));
  slot.clickHandler = () => { menu.visible = !menu.visible; slot.setAttribute('aria-expanded',String(menu.visible)); };
  return {...f,opener,slot,input,menu,options};
}
{
  const f=fixture();
  assert.ok(f.bridge);
  f.press(f.slot);
  assert.equal(f.messages.length,0,'disabled by default: no native messages');
  assert.equal(f.opener.getAttribute('data-nz-glass-eligible'),null);
  assert.equal(f.lastPointer.prevented,false,'disabled mode never blocks input');
  assert.equal(f.bridge.setEnabled(true),true);
  let token=f.touch(f.input);
  assert.ok(token,'select field that suppresses keyboard is recognized');
  assert.equal(f.lastTouch.prevented,false,'touchstart never blocks scrolling');
  assert.equal(f.press(f.input),token,'touch and pointer share one token');
  assert.equal(f.lastPointer.prevented,false,'pointerdown on a Vue selector does not block scrolling');
  let model=f.bridge.begin(token);
  assert.equal(model.reason,'ready');
  assert.equal(model.items.length,61,'all choices are represented');
  assert.equal(f.slot.clicked,1,'the real site opener runs once');
  assert.equal(f.bridge.present(token),true);
  assert.equal(f.menu.getAttribute('data-nz-glass-holding'),'');
  assert.equal(f.bridge.choose(token,51),true);
  assert.equal(f.options[51].clicked,1,'only the real selected option receives the action');
  assert.equal(f.bridge.choose(token,51),false,'duplicate commit is refused');
  assert.equal(f.menu.getAttribute('data-nz-glass-holding'),null);
}
{
  const f=fixture(); f.bridge.setEnabled(true);
  const token=f.press(f.input);let prevented=false,stopped=false;
  f.docEvents.get('click')({isTrusted:true,target:f.input,preventDefault(){prevented=true},stopImmediatePropagation(){stopped=true}});
  assert.equal(prevented,true,'an enabled eligible first tap is claimed');
  assert.equal(stopped,true);
  assert.equal(f.messages.at(-1).kind,'activate');
  assert.equal(f.messages.at(-1).token,token);
  assert.equal(f.bridge.begin(token).items.length,61);
  assert.equal(f.bridge.fallback(token),true);
}
{
  const f=fixture(); f.bridge.setEnabled(true);
  const token=f.press(f.slot); f.bridge.begin(token); f.bridge.present(token);
  f.bridge.setEnabled(false);
  assert.equal(f.menu.getAttribute('data-nz-glass-holding'),null,'disabling always reveals the original menu');
  assert.equal(f.bridge.choose(token,0),false,'disabled session cannot commit');
  assert.equal(f.options[0].clicked,0);
  f.press(f.slot);
  assert.equal(f.lastPointer.prevented,false,'the original site is not intercepted after disabling');
}
{
  const f=fixture(); f.bridge.setEnabled(true);
  const token=f.press(f.slot); f.bridge.begin(token); f.bridge.present(token);
  f.options[2].innerText='محتوى تغيّر'; f.options[2].textContent='محتوى تغيّر';
  assert.equal(f.bridge.choose(token,2),false,'a stale or replaced choice is never committed');
  assert.equal(f.options[2].clicked,0);
  assert.equal(f.menu.getAttribute('data-nz-glass-holding'),null);
}
{
  const f=fixture(); f.bridge.setEnabled(true);
  const token=f.press(f.slot); f.bridge.begin(token); f.bridge.present(token);
  assert.equal(f.bridge.fallback(token),true);
  assert.equal(f.menu.visible,true,'fallback leaves the original menu available');
  assert.equal(f.menu.getAttribute('data-nz-glass-holding'),null);
}
{
  const f=fixture(); f.bridge.setEnabled(true);
  f.input.setAttribute('inputmode','text'); f.press(f.input);
  assert.equal(f.messages.at(-1).kind,'reset','editable search input remains untouched');
  const before=f.messages.length;
  const select=f.root.add(element('',[]));select.tagName='SELECT';f.press(select);
  assert.equal(f.lastPointer.prevented,false,'native HTML select remains owned by iOS');
  assert.equal(f.messages.length,before+1);
  const nav=f.root.add(element('قائمة',['.v-navigation-drawer']));f.press(nav);
  assert.equal(f.lastPointer.prevented,false,'navigation is not intercepted');
  const tab=f.root.add(element('خطة',['[role="tab"]']));f.press(tab);
  assert.equal(f.lastPointer.prevented,false,'tabs are not intercepted');
  const tile=f.root.add(element('حاضر',['.epf-att']));f.press(tile);
  assert.equal(f.lastPointer.prevented,false,'attendance buttons are not intercepted');
  const clear=f.slot.add(element('مسح',[]));clear.tagName='BUTTON';f.press(clear);
  assert.equal(f.lastPointer.prevented,false,'clear and other field buttons are not intercepted');
  f.opener.setAttribute('multiple','');f.press(f.slot);
  assert.equal(f.lastPointer.prevented,false,'multi-selects remain original');
}
{
  assert.equal(load({origin:'https://example.com'}).bridge,undefined,'only the official origin runs the bridge');
  assert.equal(load({topLevel:false}).bridge,undefined,'subframes cannot run the bridge');
}
console.log('PASS: opt-in bridge, 61 choices, owned popup, safe single commit, stale/fallback recovery, editable input and unsupported controls');
