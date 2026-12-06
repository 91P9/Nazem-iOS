from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from re import findall
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description='Run the Nazem CSS and bridge smoke tests offline.')
parser.add_argument('--source', type=Path, default=Path(__file__).resolve().parent.parent)
PROJECT = parser.parse_args().source.resolve()
ORIGIN = 'https://nazem-plus.com'
FIXTURE_URL = ORIGIN + '/__nazem_isolated_fixture__'
PAGE = """<!doctype html>
<html lang="ar" dir="rtl">
<head><meta name="viewport" content="width=1100,initial-scale=.5,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>
  [hidden] {display:none !important}
  .v-menu__content {max-height:165px;overflow:auto;}
  a {display:block}
  nav {width:220px;background:#eee;color:#999;}
  .v-card {color:#888;}
  #tabs {display:flex}
  .epf-student {min-height:75px;display:block}
  .v-list-item--disabled span {color:#777}
</style>
<title>Fixture</title></head>
<body><div id="app" class="v-application">
<nav class="v-navigation-drawer">
  <div class="v-navigation-drawer__content">
    <section class="v-sheet v-card" id="drawer-sheet">
      <header class="brand-logo" id="drawer-brand" style="background:#173d57;color:white"><span role="img" aria-label="الشعار">ناظم</span></header>
      <div class="v-list">
        <div class="v-list-item v-list-item--active" id="drawer-active"><div class="v-list-item__title"><span id="drawer-active-text">عنوان</span></div><i class="v-icon" id="drawer-icon">●</i></div>
        <div class="v-list-item v-list-item--disabled" aria-disabled="true" id="drawer-disabled"><div class="v-list-item__title"><span id="drawer-disabled-text">غير متاح</span></div></div>
      </div>
    </section>
  </div>
</nav>
<main class="v-main">
<button type="button" id="openA" aria-haspopup="listbox" aria-controls="menuA" aria-expanded="false">فتح أ</button>
<button type="button" id="openB" aria-haspopup="listbox" aria-controls="menuB" aria-expanded="true">فتح ب</button>
<div id="menuA" class="v-menu__content" role="listbox" hidden></div>
<div id="menuB" class="v-menu__content" role="listbox">
<div class="v-list-item v-list-item--active" id="selectedB" role="option" aria-selected="true"><div class="v-list-item__content"><span class="v-list-item__title"><span class="text--primary" id="activeB">نشط</span></span><i id="activeB-icon" class="v-icon">●</i></div></div>
<div class="v-list-item v-list-item--disabled" id="disabledB" role="option" aria-disabled="true"><div class="v-list-item__content"><span class="v-list-item__title"><span id="disabledB-text">معطل</span></span></div></div>
</div>
<div class="epf-page">
<div id="tabs" class="v-tabs epf-type-tabs" role="tablist"><button class="v-tab v-tab--active" role="tab" aria-selected="true" id="tab-one">الحفظ</button><button class="v-tab" role="tab" id="tab-two">المراجعة</button><button class="v-tab" role="tab" id="tab-three">التلاوة</button></div>
<section class="epf-student"><label class="epf-att"><input type="radio" checked><span class="epf-att__txt" id="att">مستأذن</span></label><label class="v-autocomplete"><input id="find" type="text" style="font-size:12px" value="اختبار" aria-label="بحث"></label></section>
</div>
<p id="fixture-scroll" style="min-height:125vh">نص قابل للتحديد</p>
</main></div>
<script>
window.fixtureMessages = [];
window.fixtureClicks = [];
window.fixtureTheme = {};
window.webkit = {messageHandlers:{nazemGlassTouch:{postMessage:value=>fixtureMessages.push(value)}}};
const $ = id => document.getElementById(id);
for (let i=0; i<52; i++) {
    const row = document.createElement('div');
    row.id = 'a-' + i;
    row.className = 'v-list-item';
    row.setAttribute('role','option');
    row.textContent = 'أ ' + i;
    row.addEventListener('click', () => {
        fixtureClicks.push(row.id);
        $('menuA').hidden = true;
        $('openA').setAttribute('aria-expanded','false');
    });
    $('menuA').appendChild(row);
}
for (const letter of ['A','B']) {
    $('open' + letter).onclick = () => {
        const menu = $('menu' + letter);
        menu.hidden = !menu.hidden;
        $('open' + letter).setAttribute('aria-expanded', String(!menu.hidden));
    };
    $('open' + letter).onkeydown = event => {
        if (event.key !== 'Escape') return;
        $('menu' + letter).hidden = true;
        $('open' + letter).setAttribute('aria-expanded','false');
    };
}
for (const id of ['selectedB','disabledB','tab-one','tab-two','tab-three']) $(id).onclick = () => fixtureClicks.push(id);
window.holdOn = id => {
    const target = $(id);
    const hit = target.getBoundingClientRect();
    target.dispatchEvent(new PointerEvent('pointerdown', {
       pointerType:'touch', isPrimary:true, bubbles:true, pointerId:1,
       clientX:hit.x+hit.width/2, clientY:hit.y+hit.height/2
    }));
    return fixtureMessages.at(-1);
};
</script></body></html>"""


def values(page, selector, background_at):
    return page.eval_on_selector(selector, "(node, selector) => {const own = getComputedStyle(node); const back = getComputedStyle(document.querySelector(selector)); return [own.color, back.backgroundColor, own.fontSize, own.userSelect]}", background_at)


def ratio(a, b):
    def luminance(color):
        values = [int(value) / 255 for value in findall(r'\d+', color)[:3]]
        return sum(weight * (value/12.92 if value < .04045 else ((value+.055)/1.055)**2.4)
                   for weight, value in zip([.2126, .7152, .0722], values))
    return (max(luminance(a), luminance(b)) + .05) / (min(luminance(a), luminance(b)) + .05)


with sync_playwright() as playwright:
    binary = environ.get('CHROMIUM_EXECUTABLE') or which('chromium')
    browser = playwright.chromium.launch(executable_path=binary, args=[
        '--disable-background-networking', '--disable-component-update',
        '--host-resolver-rules=MAP * ~NOTFOUND',
    ])
    context = browser.new_context(
        viewport={'width': 393, 'height': 852}, device_scale_factor=2,
        is_mobile=True, has_touch=True, offline=True, service_workers='block',
    )
    requests = []
    def intercept(route):
        requests.append(route.request.url)
        if route.request.url == FIXTURE_URL:
            route.fulfill(status=200, content_type='text/html; charset=utf-8', body=PAGE)
        else:
            route.abort('blockedbyclient')
    context.route('**/*', intercept)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(FIXTURE_URL)
    page.add_script_tag(path=str(PROJECT / 'nazem-ui.js'))
    page.add_script_tag(path=str(PROJECT / 'native-glass-bridge.js'))

    for theme in ['original', 'night', 'sand']:
        page.evaluate("theme => window.__nazemUI.apply({theme})", theme)
        assert page.locator('html').get_attribute('data-nz-theme') == theme
        selectors = [
            ('#drawer-active-text', '#drawer-active'), ('#drawer-icon', '#drawer-active'),
            ('#drawer-disabled-text', '#drawer-sheet'), ('#activeB', '#selectedB'),
            ('#activeB-icon', '#selectedB'), ('#disabledB-text', '#menuB'),
            ('#tab-one', '#tab-one'), ('#att', '.epf-att'), ('#drawer-brand', '#drawer-brand'),
        ]
        measured = [(sel, round(ratio(*values(page, sel, back)[:2]), 2)) for sel, back in selectors]
        assert min(r for _, r in measured) >= 4.5, (theme, measured)
        print(f"{theme} contrast: " + ', '.join(f'{selector} {value}' for selector, value in measured))
    assert values(page, '#drawer-brand', '#drawer-brand')[1] == 'rgb(89, 67, 48)'
    assert page.eval_on_selector('#att', '(node) => getComputedStyle(node).wordBreak') == 'normal'
    viewport = page.locator('meta[name=viewport]').get_attribute('content')
    for token in ('maximum-scale=5', 'minimum-scale=1', 'user-scalable=yes', 'viewport-fit=cover'):
        assert token in viewport, viewport
    page.locator('#find').fill('نص عربي للتجربة')
    assert page.locator('#find').input_value() == 'نص عربي للتجربة'
    page.locator('#find').blur()
    assert page.eval_on_selector('#find', "(node) => getComputedStyle(node).userSelect") == 'text'
    assert page.eval_on_selector('#find', "(node) => parseFloat(getComputedStyle(node).fontSize)") >= 16
    assert page.eval_on_selector('#openA', "(node) => getComputedStyle(node).userSelect") == 'none'
    assert page.eval_on_selector('#fixture-scroll', "(node) => getComputedStyle(node).userSelect") != 'none'
    page.evaluate("""() => {
        const old = document.querySelector('meta[name=viewport]');
        old.content = 'width=1600,maximum-scale=5,viewport-fit=cover';
        const replacement = document.createElement('meta');
        replacement.name = 'viewport';
        replacement.content = 'width=500,initial-scale=.7,user-scalable=yes';
        document.head.appendChild(replacement);
    }""")
    assert page.locator('meta[name=viewport]').count() == 2
    assert all('maximum-scale=5' in content and 'user-scalable=yes' in content
               for content in page.locator('meta[name=viewport]').evaluate_all('nodes => nodes.map(node => node.content)'))
    cdp = context.new_cdp_session(page)
    cdp.send('Input.synthesizePinchGesture', {
        'x': 175, 'y': 400, 'scaleFactor': 2, 'gestureSourceType': 'touch',
    })
    page.touchscreen.tap(350, 750)
    page.touchscreen.tap(350, 750)
    assert page.evaluate('visualViewport.scale') > 1
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 350, 'y': 750}]})
    for y in range(695, 380, -50):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': 350, 'y': y}]})
    page.wait_for_function('scrollY > 0')
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    page.evaluate('scrollTo(0, 0)')
    assert page.evaluate("holdOn('find').kind") == 'reset'
    assert page.evaluate("holdOn('disabledB').kind") == 'reset'
    print('zoom guard, viewport replacement, ordinary touch scrolling and editable Arabic text')

    result = page.evaluate("""() => {
        const candidate = holdOn('openA');
        const token = candidate.token;
        const r = __nazemNative.begin(token);
        const presented = __nazemNative.present(token);
        return {
            token, reason:r.reason, count:r.items.length, axis:r.axis, presented,
            picked:r.items[46],
            hideOwned:getComputedStyle(document.querySelector('#menuA')).opacity,
            hideOther:getComputedStyle(document.querySelector('#menuB')).opacity,
            clicks:fixtureClicks.slice()
        };
    }""")
    assert result['count'] == 52 and result['axis'] == 'vertical' and result['presented']
    assert result['hideOwned'] == '0' and result['hideOther'] == '1' and not result['clicks'], result
    assert page.evaluate("r => __nazemNative.choose(r.token, r.picked.id)", result)
    assert not page.evaluate("r => __nazemNative.choose(r.token, r.picked.id)", result)
    assert page.evaluate("fixtureClicks") == ['a-46']
    assert page.locator('#menuB').is_visible()
    assert page.locator('[data-nz-glass-holding]').count() == 0
    print('owned vertical menu with 52 options, hold preview then one commit')

    result = page.evaluate("""() => {
        const {token} = holdOn('tab-one');
        const result = __nazemNative.begin(token);
        __nazemNative.present(token);
        return {token, result, clicks:fixtureClicks.slice()};
    }""")
    assert result['result']['axis'] == 'horizontal' and result['result']['rtl']
    assert result['clicks'] == ['a-46']
    picked = next(row['id'] for row in result['result']['items'] if row['label'] == 'التلاوة')
    assert page.evaluate("([token,id]) => __nazemNative.choose(token,id)", [result['token'], picked])
    assert page.evaluate("fixtureClicks") == ['a-46','tab-three']
    print('horizontal RTL tab group, deferred commit')

    for action in ['invalidated','cancelled']:
        result = page.evaluate("""action => {
            const {token} = holdOn('openA');
            const r = __nazemNative.begin(token);
            __nazemNative.present(token);
            if (action === 'invalidated') {
                document.querySelector('#a-20').remove();
                return __nazemNative.choose(token,r.items[20].id);
            }
            return __nazemNative.dismiss(token);
        }""", action)
        assert result == (action == 'cancelled')
        assert page.locator('[data-nz-glass-holding]').count() == 0
        assert not page.locator('#menuA').is_visible()
        assert page.locator('#menuB').is_visible()
        assert page.evaluate("fixtureClicks") == ['a-46','tab-three']
    print('invalidated and cancelled selections clear hold without a click')
    assert requests == [FIXTURE_URL], requests
    assert not errors, errors
    browser.close()
