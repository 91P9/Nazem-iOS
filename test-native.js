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

const fixture = load();
const {bridge} = fixture;
const list = fixture.root.add(element('', ['.v-list']));
const items = Array.from({length:52}, (_, i) => list.add(element(`الخيار ${i + 1}`, ['.v-list-item'])));
items[0].setAttribute('aria-selected', 'true');
items[1].setAttribute('aria-disabled', 'true');
items[2].innerText = 'حذف الحساب';

let token = fixture.press(items[0]);
assert.equal(items[0].getAttribute('data-nz-glass-eligible'), '');
let menu = bridge.begin(token);
assert.equal(menu.initial, 0);
assert.equal(menu.items.length, 52);
assert.equal(menu.items[0].committed, true);
assert.equal(menu.items[1].disabled, true);
assert.equal(menu.items[2].disabled, true);
assert.equal(bridge.choose(token, 44), true);
assert.equal(items[44].clicked, 1);
assert.equal(items[44].scrolled, 0, 'the bridge never scrolls the original page to the option');
assert.equal(bridge.choose(token, 44), false);
assert.equal(items[44].clicked, 1);

token = fixture.press(items[0]);
bridge.begin(token);
assert.equal(bridge.choose(token, 1), false);
assert.equal(bridge.choose(token, 0), false, 'a rejected release retires the whole gesture');
assert.equal(items[1].clicked, 0);
token = fixture.press(items[0]);
bridge.begin(token);
assert.equal(bridge.choose(token, 2), false);
assert.equal(items[2].clicked, 0);

const rail = fixture.root.add(element('', ['[role="tablist"]']));
const tab = rail.add(element('التلاوة', ['[role="tab"]']));
token = fixture.press(tab);
menu = bridge.begin(token);
assert.equal(menu.axis, 'horizontal');
assert.equal(menu.rtl, true);
assert.equal(bridge.dismiss(token), true);

const attendance = fixture.root.add(element('', ['.epf-student']));
const tile = attendance.add(element('الحضور', ['.epf-att']));
const radio = tile.add(element('', ['.v-radio','input[type="radio"]']));
token = fixture.press(radio);
menu = bridge.begin(token);
assert.equal(menu.items.length, 1, 'nested radio and tile are one choice');
assert.equal(bridge.choose(token, menu.items[0].id), true);
assert.equal(radio.clicked, 1);
assert.equal(tile.clicked, 0);

const popupFixture = load();
const unrelated = popupFixture.root.add(element('', ['.v-menu__content']));
const otherItem = unrelated.add(element('خيار قائمة أخرى', ['.v-list-item']));
const target = popupFixture.root.add(element('', ['.v-menu__content'], {id:'options'}));
target.visible = false;
const targetItem = target.add(element('أحد الخيارات', ['.v-list-item']));
const opener = popupFixture.root.add(element('', ['.v-select'], {'aria-controls':'options'}));
opener.clickHandler = () => { target.visible = !target.visible; };
token = popupFixture.press(opener);
menu = popupFixture.bridge.begin(token);
assert.equal(menu.items[0].label, 'أحد الخيارات');
assert.equal(popupFixture.bridge.present(token), true);
assert.equal(target.getAttribute('data-nz-glass-holding'), '');
assert.equal(unrelated.getAttribute('data-nz-glass-holding'), null);
assert.equal(popupFixture.bridge.choose(token, 8), false);
assert.equal(target.getAttribute('data-nz-glass-holding'), null);

const tapped = load();
const tappedMenu = tapped.root.add(element('', ['.v-menu__content'], {id:'tap-options'}));
tappedMenu.visible = false;
tappedMenu.add(element('الخطة الأولى', ['.v-list-item']));
const tappedOpener = tapped.root.add(element('', ['.v-select'], {'aria-controls':'tap-options'}));
tappedOpener.clickHandler = () => { tappedMenu.visible = true; };
token = tapped.press(tappedOpener);
let prevented = false, stopped = false;
tapped.docEvents.get('click')({isTrusted:true,target:tappedOpener,preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;}});
assert.equal(prevented, true, 'the first real tap is claimed before the site opens its popup');
assert.equal(stopped, true);
assert.equal(tappedOpener.clicked, 0);
assert.equal(tapped.messages.at(-1).kind, 'activate');
menu = tapped.bridge.begin(token);
assert.equal(menu.items[0].label, 'الخطة الأولى');
assert.equal(tappedOpener.clicked, 1, 'the bridge opens the site control programmatically to read its options');
assert.deepEqual(opener.events, ['keydown']);
popupFixture.flush();
assert.equal(target.visible, false, 'fallback toggles only its own popup');
assert.equal(unrelated.visible, true);
assert.equal(otherItem.clicked, 0);
assert.equal(targetItem.clicked, 0);

const search = opener.add(element());
search.tagName = 'INPUT';
assert.equal(popupFixture.press(search), undefined, 'text editing retains its original interaction');

const nativeSelectFixture = load();
const nativeSelect = nativeSelectFixture.root.add(element('', [], {id:'native-select'}));
nativeSelect.tagName = 'SELECT';
nativeSelect.selectedIndex = 0;
nativeSelect.options = [element('الحسابية', ['OPTION']), element('بطاقة الموظف', ['OPTION'])];
nativeSelect.options.forEach((option, index) => { option.index = index; option.value = String(index); nativeSelect.add(option); });
const selectToken = nativeSelectFixture.touch(nativeSelect);
assert.equal(nativeSelectFixture.lastTouch.prevented, false, 'allow a page scroll that starts on a select');
assert.equal(nativeSelectFixture.lastTouch.stopped, false);
assert.equal(nativeSelectFixture.messages.at(-1).kind, 'candidate', 'track the native touch without blocking scroll');
const duplicateSelectToken = nativeSelectFixture.press(nativeSelect);
assert.equal(duplicateSelectToken, selectToken, 'touchstart and pointerdown share one candidate');
assert.equal(nativeSelectFixture.lastPointer.prevented, true, 'cancel iOS WebKit’s opaque native select sheet at pointerdown');
assert.equal(nativeSelectFixture.lastPointer.stopped, true);
assert.equal(nativeSelectFixture.messages.at(-1).kind, 'activate', 'open glass on the actual select tap');
assert.equal(nativeSelectFixture.messages.filter(message => message.kind === 'activate').length, 1, 'do not activate a duplicate candidate');
const selectModel = nativeSelectFixture.bridge.begin(selectToken);
assert.equal(selectModel.items.length, 2);
nativeSelectFixture.docEvents.get('pointerup')({pointerId:1});
assert.equal(nativeSelectFixture.messages.at(-1).kind, 'released', 'the original select-opening tap is retired before the next choice');
assert.equal(nativeSelectFixture.bridge.choose(selectToken, 1), true);
assert.equal(nativeSelect.selectedIndex, 1);
assert.deepEqual(nativeSelect.events, ['input', 'change']);

const drawerFixture = load();
const drawer = drawerFixture.root.add(element('', ['.v-navigation-drawer']));
drawer.visible = false;
const drawerItem = drawer.add(element('الخطط التعليمية', ['.v-list-item']));
const drawerButton = drawerFixture.root.add(element('☰', ['.v-app-bar__nav-icon']));
drawerButton.tagName = 'BUTTON';
drawerButton.clickHandler = () => { drawer.visible = !drawer.visible; };
const drawerToken = drawerFixture.press(drawerButton);
const drawerModel = drawerFixture.bridge.begin(drawerToken);
assert.equal(drawerModel.items[0].label, 'الخطط التعليمية');
assert.equal(drawerFixture.bridge.present(drawerToken), true);
assert.equal(drawer.getAttribute('data-nz-glass-holding'), '');
assert.equal(drawerItem.clicked, 0, 'the site drawer remains unchanged until a glass item is selected');

const slot = opener.add(element('', ['.v-select__slot']));
const readonlyInput = slot.add(element('', [], {'readonly':''}));
readonlyInput.tagName = 'INPUT';
slot.clickHandler = () => { target.visible = true; };
token = popupFixture.press(readonlyInput);
assert.ok(token, 'a Vuetify readonly display field is eligible on the first press');
menu = popupFixture.bridge.begin(token);
assert.equal(slot.clicked, 1, 'use the wrapper slot rather than clicking the display input');
assert.equal(readonlyInput.clicked, 0);
assert.equal(menu.items[0].label, 'أحد الخيارات');
assert.equal(popupFixture.bridge.present(token), true);
assert.equal(popupFixture.bridge.fallback(token), true);
assert.equal(target.visible, true, 'a non-presentable native panel leaves the site popup usable');
assert.equal(target.getAttribute('data-nz-glass-holding'), null);

const delayed = load();
const delayedMenu = delayed.root.add(element('', ['.v-menu__content'], {id:'deferred'}));
delayedMenu.visible = false;
const delayedOpener = delayed.root.add(element('', ['.v-select'], {'aria-controls':'deferred'}));
delayedOpener.clickHandler = () => { if (delayedOpener.clicked > 1) delayedMenu.visible = false; };
token = delayed.press(delayedOpener);
assert.equal(delayed.bridge.begin(token).reason, 'await-menu');
assert.equal(delayed.bridge.dismiss(token), true);
delayedMenu.visible = true;
delayed.tick();
delayed.flush();
assert.equal(delayedMenu.visible, false, 'a menu that opens after cancellation is closed by its own opener');

const pending = load();
const old = pending.root.add(element('', ['.v-menu__content']));
old.add(element('موجود سابقًا', ['.v-list-item']));
const teleported = pending.root.add(element('', ['.v-menu__content']));
teleported.visible = false;
teleported.add(element('وصل بعد فتح القائمة', ['.v-list-item']));
const detachedOpener = pending.root.add(element('', ['.v-select']));
detachedOpener.clickHandler = () => detachedOpener.setAttribute('aria-expanded','true');
token = pending.press(detachedOpener);
assert.equal(pending.bridge.begin(token).reason, 'await-menu', 'another open menu cannot satisfy an opener');
teleported.visible = true;
assert.equal(pending.bridge.scan(token).items[0].label, 'وصل بعد فتح القائمة');
assert.equal(pending.bridge.present(token), true);
pending.location.href += '/next';
pending.windowEvents.get('popstate')();
assert.equal(teleported.getAttribute('data-nz-glass-holding'), null);
assert.equal(pending.messages.at(-1).kind, 'cancel');
assert.equal(pending.bridge.choose(token, 0), false);

const unrelatedArrival = load();
const owned = unrelatedArrival.root.add(element('', ['.v-menu__content'], {id:'explicit-owner'}));
owned.visible = false;
owned.add(element('الخيار الصحيح', ['.v-list-item']));
const innocent = unrelatedArrival.root.add(element('', ['.v-menu__content']));
innocent.visible = false;
innocent.add(element('قائمة غير مرتبطة', ['.v-list-item']));
const owner = unrelatedArrival.root.add(element('', ['.v-select'], {'aria-controls':'explicit-owner'}));
owner.clickHandler = () => owner.setAttribute('aria-expanded','true');
token = unrelatedArrival.press(owner);
assert.equal(unrelatedArrival.bridge.begin(token).reason, 'await-menu');
innocent.visible = true;
assert.equal(unrelatedArrival.bridge.scan(token).reason, 'await-menu', 'never substitute another popup for an explicit owner');
owned.visible = true;
assert.equal(unrelatedArrival.bridge.scan(token).items[0].label, 'الخيار الصحيح');
assert.equal(unrelatedArrival.bridge.present(token), true);
owned.children[0].innerText = 'محتوى آخر أُعيد استخدام العنصر له';
assert.equal(unrelatedArrival.bridge.choose(token, 0), false, 'reject a recycled option that differs from the visible label');
assert.equal(owned.children[0].clicked, 0);
assert.equal(owned.getAttribute('data-nz-glass-holding'), null);

const browserSelect = load();
const dropdown = browserSelect.root.add(element());
dropdown.tagName = 'SELECT';
dropdown.selectedIndex = 0;
dropdown.options = ['الحلقة الأولى', 'الحلقة الثانية'].map((title,index) => {
  const option = dropdown.add(element(title));
  option.index = index;
  option.selected = index === 0;
  return option;
});
token = browserSelect.press(dropdown);
menu = browserSelect.bridge.begin(token);
assert.equal(menu.items.length, 2);
assert.equal(menu.items[0].committed, true);
assert.equal(browserSelect.bridge.choose(token, 1), true);
assert.equal(dropdown.selectedIndex, 1);
assert.deepEqual(dropdown.events, ['input','change']);
assert.equal(browserSelect.bridge.choose(token, 1), false);
assert.deepEqual(dropdown.events, ['input','change']);
token = browserSelect.press(dropdown);
browserSelect.docEvents.get('pointerup')({pointerId:1});
assert.equal(browserSelect.bridge.begin(token).items.length, 2, 'a normal tap keeps its candidate long enough to open the glass picker');

assert.equal(load({origin:'https://example.invalid'}).bridge, undefined);
assert.equal(load({topLevel:false}).bridge, undefined);
console.log('PASS: first-press readonly fields, scoped and delayed menus, long lists, tabs, attendance, native selects, stale choices, single commit and fallback');
