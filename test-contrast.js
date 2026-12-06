'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, 'nazem-ui.js'), 'utf8');
const tokens = {};
const viewport = {content:'width=1100, maximum-scale=1, user-scalable=no, viewport-fit=cover'};
const secondaryViewport = {content:'width=1600, interactive-widget=resizes-content'};
const headChildren = [viewport, secondaryViewport];
const observers = [];
const root = {
  dataset:{},
  classList:{add(){}},
  style:{setProperty(name, value){tokens[name] = value;}},
};
const style = {textContent:''};
const document = {
  documentElement:root,
  body:{},
  head:{appendChild(element){headChildren.push(element);}},
  createElement:tag=>tag === 'style' ? style : {content:''},
  querySelector:()=>null,
  querySelectorAll:selector=>selector.startsWith('meta[') ? headChildren.filter(element=>element !== style) : [],
  addEventListener(){},
};
const window = {addEventListener(){}};
window.top = window.self = window;
vm.runInNewContext(source, {
  document, window,
  location:{origin:'https://nazem-plus.com', pathname:'/fixture'},
  MutationObserver:class {
    constructor(callback){this.callback = callback;}
    observe(target){observers.push({target, callback:this.callback});}
  },
  requestAnimationFrame(){}, setTimeout(){}, clearTimeout(){}, setInterval(){}, clearInterval(){},
});

function luminance(hex) {
  assert.match(hex, /^#[a-f\d]{6}$/i);
  const channels = hex.slice(1).match(/../g).map(channel => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}

function contrast(foreground, background) {
  const light = luminance(tokens['--nz-' + foreground]);
  const dark = luminance(tokens['--nz-' + background]);
  return (Math.max(light, dark) + .05) / (Math.min(light, dark) + .05);
}

const colors = {original:'#F2F4F7', sand:'#EDE5D8', night:'#101114'};
for (const [theme, surface] of Object.entries(colors)) {
  window.__nazemUI.apply({theme});
  assert.equal(root.dataset.nzTheme, theme);
  assert.equal(tokens['--nz-surface'], surface);

  const textPairs = [
    ['ink', 'card'], ['muted', 'card'], ['ink', 'surface'],
    ['nav-text', 'drawer-bg'], ['nav-text', 'nav-active'], ['on-primary', 'primary'],
    ['ink', 'attendance-selected'], ['on-warning', 'warning'],
  ];
  for (const [foreground, background] of textPairs) {
    assert.ok(contrast(foreground, background) >= 4.5, `${theme}: ${foreground}/${background}`);
  }
  assert.ok(contrast('attendance-ring', 'attendance-selected') >= 3, `${theme}: selected attendance outline`);
}

window.__nazemUI.apply({theme:'retired', desktop:true, scale:1.2});
assert.equal(root.dataset.nzTheme, 'original');
assert.equal(root.dataset.nzDesktop, 'true');
assert.equal(tokens['--nz-scale'], '1.2');
const lockedViewport = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no';
assert.equal(viewport.content, lockedViewport + ',viewport-fit=cover');
assert.equal(secondaryViewport.content, lockedViewport + ',interactive-widget=resizes-content');
headChildren.splice(0, 2);
observers.find(observer=>observer.target === document.head).callback([{type:'childList'}]);
assert.equal(headChildren.at(-1).name, 'viewport');
assert.equal(headChildren.at(-1).content, lockedViewport);
assert.match(style.textContent, /touch-action:pan-x pan-y/);
assert.match(style.textContent, /font-size:max\(16px,/);
assert.doesNotMatch(style.textContent, /backdrop-filter|data-nz-glass-holding|data-nz-glass-eligible/);
assert.match(style.textContent, /epf-students \{grid-template-columns:minmax\(0,1fr\)!important/);
assert.match(style.textContent, /min-height:50px!important/);
console.log('PASS: palette contrast, accessible student cards, text scaling, zoom and native site menus');
