/* Nazem Plus 3.2 — presents site choices and activates at most one original control. */
(() => {
  'use strict';
  if (location.origin !== 'https://nazem-plus.com' || window.top !== window.self || window.__nazemNative) return;

  const tabs = '.v-tab,[role="tab"]';
  const radios = '.epf-att,.v-radio,[role="radio"]';
  const listItems = '.v-list-item,[role="option"],[role="menuitem"],.v-list-group__header';
  const menuSelector = '.v-menu__content,.v-select-list,[role="listbox"],[role="menu"]';
  const openerSelector = '.v-select,.v-autocomplete,[aria-haspopup="listbox"],[aria-haspopup="menu"],.v-menu__activator';
  const activatorSelector = '[aria-haspopup="listbox"],[aria-haspopup="menu"]';
  const excluded = 'textarea,input:not([type="radio"]),[contenteditable]:not([contenteditable="false"]),.nz-batchbar,.nz-search,#nz-batch-lock,[data-nz-no-glass]';
  const destructive = /حذف|إزالة|تسجيل الخروج|إلغاء الحساب|اعتماد نهائي|صرف|delete|remove|sign[ -]?out|log[ -]?out/i;
  const prefix = Math.random().toString(36).slice(2);
  let serial = 0;
  let candidate = null;
  let active = null;

  const label = el => String(el.getAttribute('aria-label') || el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  function displayed(el) {
    if (!el?.isConnected || el.closest('[hidden],[aria-hidden="true"]')) return false;
    const frame = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return frame.width > 3 && frame.height > 8 && style.visibility !== 'hidden' && style.display !== 'none';
  }
  function disabled(el) {
    return !!el.closest('[disabled],[aria-disabled="true"],.v-list-item--disabled,.v-tab--disabled,.v-input--is-disabled') ||
      !!el.querySelector('input:disabled,[aria-disabled="true"]');
  }
  function committed(el) {
    return el.matches('[aria-selected="true"],[aria-checked="true"],[aria-pressed="true"],.v-tab--active,.v-list-item--active,.v-item--active,.v-radio--is-active,.v-btn--active,.v-chip--active') ||
      !!el.querySelector('input[type="radio"]:checked,input[type="checkbox"]:checked');
  }
  function normalized(el) {
    return el.closest('.epf-att') || el;
  }
  function options(container, selector) {
    return [...new Set([...container.querySelectorAll(selector)].map(normalized))].filter(displayed);
  }
  function groupFor(hit, containerSelector, itemSelector, axis) {
    const item = hit.closest(itemSelector);
    if (!item) return null;
    const target = normalized(item);
    const container = target.closest(containerSelector);
    return {target, container, selector:itemSelector, axis};
  }
  function describe(hit) {
    if (!hit?.closest || hit.closest(excluded)) return null;
    const opener = hit.closest(openerSelector);
    const popup = hit.closest(menuSelector);
    const item = groupFor(hit, '.v-tabs,.v-slide-group,[role="tablist"]', tabs, 'horizontal') ||
      groupFor(hit, '.v-radio-group,.v-input--radio-group,.epf-att-group,.epf-student,[role="radiogroup"]', radios, 'vertical') ||
      (hit.closest('.v-btn-toggle') && groupFor(hit, '.v-btn-toggle', '.v-btn,button,[role="button"]', 'horizontal')) ||
      (hit.closest('.v-chip-group') && groupFor(hit, '.v-chip-group', '.v-chip', 'horizontal')) ||
      groupFor(hit, menuSelector + ',.v-list,.v-navigation-drawer', listItems, 'vertical');
    if (item?.selector === listItems) item.container = popupRoot(popup) || hit.closest('.v-navigation-drawer') || item.container;
    if (item && (!opener || popup || opener.contains(item.target))) return item;
    if (opener) return {target:opener, opener, axis:'vertical'};
    return item;
  }
  function notify(message) {
    window.webkit?.messageHandlers?.nazemGlassTouch?.postMessage(message);
  }
  function clearCandidate() {
    candidate?.target.removeAttribute('data-nz-glass-eligible');
    candidate = null;
  }
  function releaseEligibleStyle(event) {
    if (candidate?.pointer === event.pointerId) candidate.target.removeAttribute('data-nz-glass-eligible');
  }
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    clearCandidate();
    const description = describe(event.target);
    if (!description || !displayed(description.target) || disabled(description.target) || destructive.test(label(description.target))) {
      notify({kind:'reset'});
      return;
    }
    const token = `${prefix}-${++serial}`;
    candidate = {...description, token, href:location.href, pointer:event.pointerId};
    candidate.target.setAttribute('data-nz-glass-eligible','');
    const viewport = window.visualViewport;
    notify({
      kind:'candidate', token,
      x:viewport ? event.pageX - viewport.pageLeft : event.clientX,
      y:viewport ? event.pageY - viewport.pageTop : event.clientY,
      width:viewport?.width ?? window.innerWidth,
      height:viewport?.height ?? window.innerHeight
    });
  }, {capture:true, passive:true});
  // UIKit cancels the corresponding DOM touch as it claims a recognized long press.
  // Leave its candidate available for begin(), but remove the temporary selection CSS.
  document.addEventListener('pointercancel', releaseEligibleStyle, {capture:true, passive:true});
  document.addEventListener('pointerup', releaseEligibleStyle, {capture:true, passive:true});

  function activatorFor(opener) {
    return opener.matches(activatorSelector) ? opener :
      opener.querySelector(activatorSelector) || opener.querySelector('.v-input__slot,.v-select__slot') || opener;
  }
  function popupRoot(el) {
    return el?.closest('.v-menu__content') || el;
  }
  function visibleMenus() {
    return [...new Set([...document.querySelectorAll(menuSelector)].map(popupRoot))].filter(displayed);
  }
  function ownedMenu(session, allowNew) {
    const refs = [session.activator, session.opener, session.opener.querySelector('input')].filter(Boolean);
    const ids = refs.flatMap(el => `${el.getAttribute('aria-controls') || ''} ${el.getAttribute('aria-owns') || ''}`.trim().split(/\s+/)).filter(Boolean);
    const referenced = [...new Set(ids.map(id => popupRoot(document.getElementById(id))).filter(displayed))];
    if (referenced.length === 1) return referenced[0];
    if (referenced.length > 1) return null;
    const inline = [...new Set([...session.opener.querySelectorAll(menuSelector)].map(popupRoot))].filter(displayed);
    if (inline.length === 1) return inline[0];
    if (inline.length > 1 || !allowNew) return null;
    // Vuetify can teleport a menu without an ARIA reference. Only an unambiguous
    // newly visible popup can belong to this opener.
    const appeared = visibleMenus().filter(menu => !session.previouslyOpen.has(menu));
    return appeared.length === 1 ? appeared[0] : null;
  }
  function response(session, reason) {
    const direction = session.container ? getComputedStyle(session.container).direction : null;
    return {
      reason,
      axis:session.axis,
      rtl:direction === 'rtl',
      initial:session.items.indexOf(session.target),
      items:session.items.map((el, index) => {
        const title = label(el);
        return {
          id:index, label:title.slice(0, 110) || `خيار ${index + 1}`,
          disabled:disabled(el) || destructive.test(title),
          committed:committed(el)
        };
      })
    };
  }
  const empty = reason => ({items:[], reason});
  function belongs(session) {
    return session.href === location.href && session.target.isConnected &&
      (!session.container || displayed(session.container)) && !document.hidden;
  }
  function captureMenu(session) {
    const menu = ownedMenu(session, session.openedByBridge);
    if (!menu) return empty('await-menu');
    session.container = menu;
    session.items = options(menu, listItems);
    return response(session, session.items.length ? 'ready' : 'await-menu');
  }
  function begin(token) {
    if (active) dismiss(active.token);
    if (!candidate || token !== candidate.token || candidate.href !== location.href) return empty('stale');
    const session = candidate;
    clearCandidate();
    if (!belongs(session) || disabled(session.target) || destructive.test(label(session.target))) return empty('stale');
    active = session;
    session.items = [];
    session.observer = new MutationObserver(() => {
      if (active === session && !belongs(session)) interrupt();
    });
    session.observer.observe(document.documentElement, {subtree:true, childList:true});
    if (!session.opener) {
      session.items = session.container ? options(session.container, session.selector) : [session.target];
      return response(session, 'ready');
    }
    session.activator = activatorFor(session.opener);
    session.previouslyOpen = new Set(visibleMenus());
    const current = ownedMenu(session, false);
    if (current) return captureMenu(session);
    if (session.activator.getAttribute('aria-expanded') === 'true') return empty('await-menu');
    session.openedByBridge = true;
    session.activator.click();
    return captureMenu(session);
  }
  function scan(token) {
    if (active?.token !== token || !active.opener || !belongs(active)) return empty('stale');
    return captureMenu(active);
  }
  function present(token) {
    if (active?.token !== token || !belongs(active)) return false;
    const popup = active.opener ? active.container : active.target.closest(menuSelector);
    if (popup) {
      active.hiddenMenu = popupRoot(popup);
      active.hiddenMenu.setAttribute('data-nz-glass-holding','');
    }
    return true;
  }
  function closeOriginalMenu(session, attempt = 0) {
    if (!session.openedByBridge || location.href !== session.href || !session.activator.isConnected || active || candidate) return;
    const known = session.container;
    const popup = known ? ownedMenu(session, true) : ownedMenu(session, false);
    if (!popup || (known && popup !== known)) {
      if (!known && attempt < 5) setTimeout(() => closeOriginalMenu(session, attempt + 1), 90);
      return;
    }
    const receiver = session.opener.querySelector('input') || session.activator;
    receiver.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', code:'Escape', keyCode:27, bubbles:true}));
    // Vuetify updates its menu on the next render tick. If Escape did not
    // close the same popup, use its actual activator to toggle it closed.
    requestAnimationFrame(() => {
      if (!active && !candidate && location.href === session.href && session.activator.isConnected &&
          ownedMenu(session, !!known) === popup) session.activator.click();
    });
  }
  function finish(session) {
    active = null;
    session.observer?.disconnect();
    session.hiddenMenu?.removeAttribute('data-nz-glass-holding');
  }
  function choose(token, id) {
    if (active?.token !== token) return false;
    const session = active;
    const chosen = session.items[id];
    const valid = Number.isInteger(id) && chosen && belongs(session) && displayed(chosen) &&
      (!session.container || session.container.contains(chosen)) && !disabled(chosen) && !destructive.test(label(chosen));
    finish(session);
    if (!valid) {
      closeOriginalMenu(session);
      return false;
    }
    const target = chosen.matches(radios) ? chosen.querySelector('input[type="radio"]') || chosen : chosen;
    try {
      chosen.scrollIntoView?.({block:'nearest', inline:'nearest'});
      target.click();
      return true;
    } catch (_) {
      closeOriginalMenu(session);
      return false;
    }
  }
  function dismiss(token) {
    if (candidate?.token === token) clearCandidate();
    if (active?.token !== token) return false;
    const session = active;
    finish(session);
    closeOriginalMenu(session);
    return true;
  }
  function interrupt() {
    clearCandidate();
    if (!active) return;
    const token = active.token;
    dismiss(token);
    notify({kind:'cancel', token});
  }
  window.addEventListener('pagehide', interrupt);
  window.addEventListener('popstate', interrupt);
  window.addEventListener('hashchange', interrupt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
  window.__nazemNative = {begin, scan, present, choose, dismiss, version:'3.2'};
})();
