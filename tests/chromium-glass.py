from os import environ
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

fixture = 'https://nazem-plus.com/__local_glass_fixture__'
page_content = '''<!doctype html><html lang="ar" dir="rtl"><body>
<div class="v-list-item"><div class="v-select" id="field"><div class="v-select__slot" id="slot">
<input id="readonly" readonly role="combobox" aria-controls="menu" aria-expanded="false" value="السنوات">
</div></div></div>
<div class="v-menu__content" role="listbox" id="menu" hidden></div>
<div role="menu" id="another"></div>
<input id="editable" role="combobox" aria-haspopup="listbox">
<button id="nav" class="v-app-bar__nav-icon">القائمة</button>
<nav class="v-navigation-drawer" id="drawer" hidden><div class="v-list-item">الخطط</div></nav>
<select id="html-select"><option value="1">الأول</option><option value="2">الثاني</option></select>
<script>
const node = id => document.getElementById(id);
window.messages = [];
window.clicks = [];
window.webkit = {messageHandlers:{nazemGlassTouch:{postMessage:msg=>messages.push(msg)}}};
for (let i = 0; i < 61; i++) {
  const row = document.createElement('div');
  row.className = 'v-list-item';
  row.textContent = 'خيار ' + i;
  row.onclick = () => { clicks.push(i); node('menu').hidden = true; };
  node('menu').append(row);
}
node('slot').onclick = () => {
  clicks.push('open');
  node('menu').hidden = false;
  node('readonly').setAttribute('aria-expanded','true');
};
node('nav').onclick = () => { node('drawer').hidden = !node('drawer').hidden; clicks.push('drawer'); };
node('html-select').onchange = event => clicks.push(event.target.value);
window.press = id => {
  node(id).dispatchEvent(new PointerEvent('pointerdown', {pointerType:'touch',isPrimary:true,bubbles:true,pointerId:1,clientX:15,clientY:25}));
  return messages.at(-1);
};
</script></body></html>'''

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get('CHROMIUM_EXECUTABLE') or which('chromium'), args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND'])
    context = browser.new_context(offline=True, service_workers='block', viewport={'width': 390, 'height': 844}, has_touch=True)
    context.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=page_content) if route.request.url == fixture else route.abort())
    page = context.new_page()
    page.goto(fixture)
    page.add_style_tag(content='[data-nz-glass-holding] { opacity: 0 !important; }')
    page.add_script_tag(path=str(Path(__file__).resolve().parents[1] / 'native-glass-bridge.js'))
    assert page.evaluate("""() => {
      const t = press('readonly').token, gl = window.__nazemNative;
      const model = gl.begin(t);
      if (model.items.length !== 61 || clicks.join(',') !== 'open') return false;
      if (!gl.present(t) || document.querySelector('#menu').getAttribute('data-nz-glass-holding') === null ||
          document.querySelector('#another').getAttribute('data-nz-glass-holding') !== null) return false;
      if (!gl.choose(t, 51) || gl.choose(t, 51) || clicks.join(',') !== 'open,51') throw new Error('commit '+clicks);
      if (document.querySelector('#menu').getAttribute('data-nz-glass-holding') !== null) return false;
      if (press('editable').kind !== 'reset') return false;
      const d = press('nav').token;
      const drawerModel=gl.begin(d), drawerPresent=gl.present(d), drawerFallback=gl.fallback(d); if (drawerModel.items[0]?.label !== 'الخطط' || !drawerPresent || !drawerFallback) throw new Error('drawer '+JSON.stringify({drawerModel,drawerPresent,drawerFallback}));
      if (document.querySelector('#drawer').hidden || document.querySelector('#drawer').hasAttribute('data-nz-glass-holding')) return false;
      const s = press('html-select').token;
      if (! (gl.begin(s).items.length === 2 && gl.choose(s, 1) && clicks.join(',') === 'open,51,drawer,2')) throw new Error('select '+clicks); return true;
    }""")
    print('PASS: offline Chromium first-press readonly Vuetify slot, 61 options, single commit, native dropdown, drawer and visible fallback.')
