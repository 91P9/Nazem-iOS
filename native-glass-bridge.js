/* Nazem Plus 3.2 — presents site choices and activates at most one original control. */
(() => {
  'use strict';
  if (location.origin !== 'https://nazem-plus.com' || window.top !== window.self || window.__nazemNative) return;

  const tabs = '.v-tab,[role="tab"]';
  const radios = '.epf-att,.v-radio,[role="radio"]';
  const listItems = '.v-list-item,[role="option"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],.v-list-group__header';
  const menuSelector = '.v-menu__content,.v-select-list,.v-overlay__content,[role="listbox"],[role="menu"]';
  const popupSelector = menuSelector + ',.v-navigation-drawer';
  const activatorSelector = '[aria-haspopup="listbox"],[aria-haspopup="menu"],[aria-haspopup="true"],[role="combobox"]';
  const openerSelector = '.v-select,.v-autocomplete,.v-combobox,.v-overflow-btn,.v-menu__activator,' + activatorSelector;
  const excluded = 'textarea,[contenteditable]:not([contenteditable="false"]),.nz-batchbar,.nz-search,#nz-batch-lock,[data-nz-no-glass]';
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
  function visiblePopup(el) {
    if (!displayed(el)) return false;
    if (getComputedStyle(el).opacity === '0' && el.getAttribute('data-nz-glass-holding') === null) return false;
    const rect = el.getBoundingClientRect();
    return !(rect.right <= 0 || rect.bottom <= 0 || rect.left >= window.innerWidth || rect.top >= window.innerHeight);
  }
  function openingPopup(el) {
    if (visiblePopup(el) || !displayed(el)) return visiblePopup(el);
    // Vuetify mounts its menu before its opacity transition finishes. Treat an
    // active, referenced popup as owned during that short window so it can be
    // hidden before the first painted frame instead of flashing above the glass.
    const active = el.matches('.v-menu__content.menuable__content__active,.v-menu__content--active,.v-overlay__content--active,.v-navigation-drawer--open,[role="menu"][aria-hidden="false"],[role="listbox"][aria-hidden="false"]') ||
      !!el.parentElement?.closest?.('.v-overlay--active');
    const rect = el.getBoundingClientRect();
    return active && !(rect.right <= 0 || rect.bottom <= 0 || rect.left >= window.innerWidth || rect.top >= window.innerHeight);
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
    return el.closest('.epf-att,.v-list-item') || el;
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
  function referencedPopups(elements) {
    const ids = elements.filter(Boolean).flatMap(el =>
      [el.getAttribute('aria-controls'), el.getAttribute('aria-owns')]
        .filter(Boolean).flatMap(value => value.trim().split(/\s+/))
    );
    return [...new Set(ids.map(id => popupRoot(document.getElementById(id))).filter(Boolean))];
  }
  function describe(hit) {
    if (!hit?.closest || hit.closest(excluded)) return null;
    const controlled = hit.closest('button[aria-controls],[role="button"][aria-controls],[aria-controls][aria-expanded]');
    const drawerToggle = hit.closest('.v-app-bar__nav-icon,.v-toolbar__nav-icon,[data-nz-drawer-toggle],[aria-label="القائمة"],[aria-label="فتح القائمة"],[title="القائمة"],button[aria-label*="menu" i],button[title*="menu" i]');
    const controlledDrawers = controlled ? referencedPopups([controlled]).filter(menu => menu.matches('.v-navigation-drawer')) : [];
    const pageDrawers = drawerToggle ? [...document.querySelectorAll('.v-navigation-drawer')] : [];
    const expectedPopup = controlledDrawers.length === 1 ? controlledDrawers[0] :
      (pageDrawers.length === 1 ? pageDrawers[0] : null);
    const opener = hit.closest(openerSelector) ||
      (controlled && referencedPopups([controlled]).length === 1 ? controlled : null) ||
      (expectedPopup ? drawerToggle : null);
    const input = hit.closest('input');
    if (input && !input.matches('input[type="radio"],input[type="checkbox"]') &&
        !(opener && (input.readOnly || input.getAttribute('readonly') !== null))) return null;
    const select = hit.closest('select');
    if (select) return select.multiple || select.size > 1 ? null : {target:select, select, axis:'vertical'};
    const popup = hit.closest(menuSelector);
    const plainAction = popup?.matches('[role="menu"]') && hit.closest('button,a[href]');
    const item = groupFor(hit, '.v-tabs,.v-slide-group,[role="tablist"]', tabs, 'horizontal') ||
      groupFor(hit, '.v-radio-group,.v-input--radio-group,.epf-att-group,.epf-student,[role="radiogroup"]', radios, 'vertical') ||
      (hit.closest('.v-btn-toggle') && groupFor(hit, '.v-btn-toggle', '.v-btn,button,[role="button"]', 'horizontal')) ||
      (hit.closest('.v-chip-group') && groupFor(hit, '.v-chip-group', '.v-chip', 'horizontal')) ||
      groupFor(hit, menuSelector + ',.v-list,.v-navigation-drawer', listItems, 'vertical') ||
      (plainAction ? {target:plainAction, container:popup, selector:'button,a[href]', axis:'vertical'} : null);
    if (item?.selector === listItems) item.container = popupRoot(popup) || hit.closest('.v-navigation-drawer') || item.container;
    // A select can be rendered inside a list row. Pressing the select owns
    // that interaction; pressing an option in an open popup still owns the option.
    if (opener && !popup) {
      const hitButton = hit.closest('button,[role="button"]');
      return {target:opener, opener, expectedPopup, axis:'vertical',
        hitButton:hitButton && opener.contains(hitButton) ? hitButton : null};
    }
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
  function hitElement(target) {
    return target?.nodeType === 1 || typeof target?.closest === 'function' ? target : target?.parentElement || null;
  }
  function captureTouch(event, source) {
    let point = event;
    if (source === 'touch') {
      if (!event.changedTouches || event.changedTouches.length !== 1) return;
      point = event.changedTouches[0];
    } else if (event.pointerType !== 'touch' || !event.isPrimary) return;

    const hit = hitElement(event.target);
    const description = describe(hit);
    if (!description || !displayed(description.target) || disabled(description.target) ||
        (!description.select && destructive.test(label(description.target)))) {
      if (source !== 'pointer' || !candidate) notify({kind:'reset'});
      return;
    }
    const now = Date.now();
    const duplicate = candidate?.target === description.target && candidate.href === location.href && now - candidate.createdAt < 350;
    if (duplicate) {
      if (source === 'pointer') candidate.pointer = event.pointerId;
    } else {
      clearCandidate();
      const token = `${prefix}-${++serial}`;
      candidate = {...description, token, href:location.href, pointer:source === 'pointer' ? event.pointerId : null, createdAt:now};
      candidate.target.setAttribute('data-nz-glass-eligible','');
    }
    const session = candidate;
    const viewport = window.visualViewport;
    if (!duplicate) notify({
      kind:'candidate', token:session.token,
      x:viewport ? point.pageX - viewport.pageLeft : point.clientX,
      y:viewport ? point.pageY - viewport.pageTop : point.clientY,
      width:viewport?.width ?? window.innerWidth,
      height:viewport?.height ?? window.innerHeight
    });
    // Record touchstart without cancelling it: cancelling here also cancels
    // vertical scrolling when a swipe begins on a select. Claim only the
    // actual pointerdown tap; the native tap recognizer handles WebKit versions
    // that do not deliver that pointer event.
    if (session.select && source === 'pointer') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!session.activated) {
        session.activated = true;
        notify({kind:'activate',token:session.token});
      }
    }
  }
  document.addEventListener('touchstart', event => captureTouch(event, 'touch'), {capture:true, passive:false});
  document.addEventListener('pointerdown', event => captureTouch(event, 'pointer'), {capture:true, passive:false});
  // UIKit cancels the corresponding DOM touch as it claims a recognized long press.
  // Leave its candidate available for begin(), but remove the temporary selection CSS.
  document.addEventListener('pointercancel', releaseEligibleStyle, {capture:true, passive:true});
  document.addEventListener('pointerup', event => {
    const openSelect = [candidate, active].find(session => session?.pointer === event.pointerId && session.select);
    if (openSelect) notify({kind:'released',token:openSelect.token});
    if (candidate?.pointer !== event.pointerId) return;
    const pending = candidate;
    // Let UIKit's tap recognizer claim the touch first. When it does, WebKit
    // sends pointercancel and the normal click never reaches the site. If this
    // was an ordinary/non-supported interaction, retire the candidate shortly.
    pending.target.removeAttribute('data-nz-glass-eligible');
    setTimeout(() => {
      if (candidate === pending) {
        clearCandidate();
        notify({kind:'reset'});
      }
    }, 180);
  }, {capture:true, passive:true});
  // Claim the user's first tap at the DOM boundary. This is more reliable than
  // waiting for a native long-press recognizer and prevents the site popup from
  // becoming the first visible menu. The native picker still commits the site's
  // own option, so Vue and the original page state remain authoritative.
  document.addEventListener('click', event => {
    const pending = candidate;
    if (!event.isTrusted || active || !pending || pending.href !== location.href ||
        !pending.target.isConnected || disabled(pending.target) ||
        (!pending.select && destructive.test(label(pending.target)))) return;
    const hit = event.target;
    if (!(pending.target === hit || pending.target.contains?.(hit) ||
          pending.opener?.contains?.(hit) || pending.target.contains?.(hit?.closest?.('input')))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    pending.target.removeAttribute('data-nz-glass-eligible');
    notify({kind:'activate',token:pending.token});
  }, true);
  document.addEventListener('selectstart', event => {
    if (event.target.closest?.('[data-nz-glass-eligible]') &&
        !event.target.closest(excluded) &&
        !event.target.closest('input:not([readonly]):not([type="radio"]):not([type="checkbox"])')) event.preventDefault();
  }, true);

  function activatorFor({opener, hitButton}) {
    if (opener.matches('button,[role="button"]')) return opener;
    // Vuetify puts the pointer click listener on the slot. An inner
    // readonly input can describe ownership without being the activator.
    return opener.querySelector('.v-input__slot,.v-select__slot') ||
      hitButton || opener.querySelector(activatorSelector) || opener;
  }
  function popupRoot(el) {
    return el?.closest('.v-menu__content,.v-overlay__content,.v-overlay,.v-navigation-drawer') || el?.closest(menuSelector) || null;
  }
  function visibleMenus() {
    return [...new Set([...document.querySelectorAll(popupSelector)].map(popupRoot))].filter(visiblePopup);
  }
  function ownedMenu(session, allowNew) {
    if (session.expectedPopup) return openingPopup(session.expectedPopup) ? session.expectedPopup : null;
    const refs = [session.activator, session.opener, session.opener.querySelector('input')];
    const references = referencedPopups(refs);
    const referenced = references.filter(openingPopup);
    if (referenced.length === 1) return referenced[0];
    // An explicitly controlled menu still opening must not get confused
    // with an unrelated popup that became visible during its transition.
    if (references.length) return null;
    const inline = [...new Set([...session.opener.querySelectorAll(menuSelector)].map(popupRoot))].filter(openingPopup);
    if (inline.length === 1) return inline[0];
    if (inline.length > 1 || !allowNew) return null;
    // Vuetify can teleport a menu without an ARIA reference. Only an unambiguous
    // newly visible popup can belong to this opener.
    const appeared = [...new Set([...document.querySelectorAll(popupSelector)].map(popupRoot))]
      .filter(menu => !session.previouslyOpen.has(menu) && openingPopup(menu));
    if (appeared.length !== 1 || appeared[0].matches('.v-navigation-drawer')) return null;
    const expanded = refs.some(el => el?.getAttribute('aria-expanded') === 'true') ||
      session.opener.matches('.v-select--is-menu-active');
    return expanded ? appeared[0] : null;
  }
  function response(session, reason) {
    const direction = session.container ? getComputedStyle(session.container).direction : null;
    session.identities = session.items.map(identity);
    return {
      reason,
      axis:session.axis,
      rtl:direction === 'rtl',
      initial:session.items.indexOf(session.target),
      items:session.items.map((el, index) => {
        const title = label(el);
        return {
          id:index, label:title.slice(0, 110) || `خيار ${index + 1}`,
          disabled:el.disabled === true || disabled(el) || destructive.test(title),
          committed:session.select ? el.selected : committed(el)
        };
      })
    };
  }
  const empty = reason => ({items:[], reason});
  function identity(el) {
    return JSON.stringify([label(el), el.getAttribute('href'), el.getAttribute('data-value'), el.value]);
  }
  function belongs(session) {
    return session.href === location.href && session.target.isConnected &&
      (!session.container || (session.opener ? visiblePopup(session.container) : displayed(session.container))) &&
      !document.hidden;
  }
  function captureMenu(session) {
    const menu = ownedMenu(session, session.openedByBridge);
    if (!menu) return empty('await-menu');
    session.container = menu;
    // Hide the site's popup as soon as ownership is known, before returning
    // choices to Swift. This prevents the original menu flashing underneath.
    session.hiddenMenu = popupRoot(menu);
    session.hiddenMenu?.setAttribute('data-nz-glass-holding','');
    session.items = options(menu, listItems);
    if (!session.items.length && menu.matches('[role="menu"]')) session.items = options(menu, 'button,a[href]');
    return response(session, session.items.length ? 'ready' : 'await-menu');
  }
  function begin(token) {
    if (active) dismiss(active.token);
    if (!candidate || token !== candidate.token || candidate.href !== location.href) return empty('stale');
    const session = candidate;
    candidate = null;
    if (!belongs(session) || disabled(session.target) || (!session.select && destructive.test(label(session.target)))) {
      session.target.removeAttribute('data-nz-glass-eligible');
      return empty('stale');
    }
    active = session;
    session.target.setAttribute('data-nz-glass-eligible','');
    session.items = [];
    session.observer = new MutationObserver(() => {
      if (active === session && !belongs(session)) interrupt();
    });
    session.observer.observe(document.documentElement, {subtree:true, childList:true});
    if (session.select) {
      session.items = [...session.select.options].filter(option => !option.hidden && !option.closest('optgroup[hidden]'));
      return response(session, 'ready');
    }
    if (!session.opener) {
      session.items = session.container ? options(session.container, session.selector) : [session.target];
      return response(session, 'ready');
    }
    session.activator = activatorFor(session);
    session.previouslyOpen = new Set(visibleMenus());
    const current = ownedMenu(session, false);
    if (current) return captureMenu(session);
    if ([session.activator, session.opener, session.opener.querySelector('input')].some(el =>
      el?.getAttribute('aria-expanded') === 'true')) return empty('await-menu');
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
    if (active.opener && ownedMenu(active, active.openedByBridge) !== active.container) return false;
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
    session.target.removeAttribute('data-nz-glass-eligible');
  }
  function choose(token, id) {
    if (active?.token !== token) return false;
    const session = active;
    const chosen = session.items[id];
    const valid = Number.isInteger(id) && chosen && belongs(session) &&
      (session.select ? session.select.contains(chosen) && !chosen.hidden : displayed(chosen)) &&
      (!session.container || session.container.contains(chosen)) && !chosen.disabled && !disabled(chosen) &&
      (!session.opener || ownedMenu(session, session.openedByBridge) === session.container) &&
      session.identities[id] === identity(chosen) && !destructive.test(label(chosen));
    finish(session);
    if (!valid) {
      closeOriginalMenu(session);
      return false;
    }
    const target = chosen.matches(radios) ? chosen.querySelector('input[type="radio"]') || chosen : chosen;
    try {
      if (session.select) {
        if (session.select.selectedIndex !== chosen.index) {
          session.select.selectedIndex = chosen.index;
          session.select.dispatchEvent(new Event('input', {bubbles:true}));
          session.select.dispatchEvent(new Event('change', {bubbles:true}));
        }
      } else target.click();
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
  function fallback(token) {
    if (candidate?.token === token) clearCandidate();
    if (active?.token !== token) return false;
    // The original popup remains a normal, visible site control.
    finish(active);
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
  window.__nazemNative = {begin, scan, present, choose, dismiss, fallback, version:'3.2'};
})();
