(() => {
  'use strict';
  if (location.origin !== 'https://nazem-plus.com' || window.top !== window.self || window.__nazemUI) return;

  const root = document.documentElement;
  const style = document.createElement('style');
  style.id = 'nazem-ui-v2';
  style.textContent = `
/* Layout and theme tokens are shared across the embedded pages. */
html.nz-v2 {color-scheme:light;}
html.nz-v2[data-nz-theme="night"] {color-scheme:dark;}
html.nz-v2, html.nz-v2 body, html.nz-v2 #app, html.nz-v2 .v-application {
  box-sizing:border-box; max-width:100%; width:100%; min-width:0; overflow-x:clip;
}
html.nz-v2, html.nz-v2 body, html.nz-v2 :is(.v-application,.v-main) {
  background:var(--nz-surface)!important; color:var(--nz-ink)!important;
}
html.nz-v2 .v-application :is(.v-main,.v-main__wrap,.container,.epf-page) {
  box-sizing:border-box; max-width:100%; min-width:0;
}
html.nz-v2 .v-application .row {max-width:calc(100% + 24px);}
html.nz-v2 :is(.v-main__wrap,.epf-students,.epf-summary,.epf-student) {overflow-wrap:break-word;}
html.nz-v2 .v-application :is(.v-input,.v-select,.v-autocomplete,.v-btn,.v-tab,.v-list-item) {
  font-size:calc(.875rem * var(--nz-scale,1))!important;
}
html.nz-v2 .epf-page :is(.epf-student__name,.epf-title) {
  font-size:max(1rem, calc(1.0625rem * var(--nz-scale,1)))!important;
}

/* Ordinary surfaces exclude contextual colors supplied by the drawer and popup. */
html.nz-v2 .v-application :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day,.v-data-table,.v-sheet)
  :is(.epf-student__name,.epf-meta__value,.epf-title,.epf-student__score,.epf-field-label,.v-card__title,
  .v-card__text,.v-select__selection,.v-input input,.v-input textarea):not(:where(.v-navigation-drawer *,.v-app-bar *,.v-menu__content *)) {
  color:var(--nz-ink)!important;
}
html.nz-v2 .v-application
  :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day,.v-data-table,.v-sheet)
  :is(.epf-meta__label,.epf-student__id,.epf-day__range,.text--secondary):not(:where(.v-navigation-drawer *,.v-app-bar *,.v-menu__content *)) {
  color:var(--nz-muted)!important;
}
html.nz-v2 .v-application :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day,.v-data-table,.v-sheet)
  :is(.epf-field-label,.v-select__selection,.v-label) {line-height:1.5;}
html.nz-v2 .v-application :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day,.v-data-table,.v-sheet)
  :is(.v-select__selection,.v-input input,.v-input textarea) {opacity:1;}
html.nz-v2 .v-application :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day,.v-data-table,.v-sheet):not(:where(.v-app-bar,.v-navigation-drawer,.v-navigation-drawer *,.v-app-bar *,.v-menu__content *)) {
  background-color:var(--nz-card)!important; color:var(--nz-ink)!important;
}
html.nz-v2 .v-application :is(.v-input__slot,.v-select__slot,.v-text-field__slot) {color:var(--nz-ink);}
html.nz-v2 .v-application :is(.v-select,.v-autocomplete,.v-text-field) input::placeholder {
  color:var(--nz-muted)!important; opacity:1!important;
}
html.nz-v2 .v-application :is(.v-btn.primary,.v-chip.primary,.v-btn--active.primary) {
  background-color:var(--nz-primary)!important; border-color:var(--nz-primary)!important;
  color:var(--nz-on-primary)!important;
}
html.nz-v2 .v-application :is(.v-btn.primary,.v-chip.primary,.v-btn--active.primary)
  :is(.v-btn__content,.v-icon) {color:var(--nz-on-primary)!important;}

/* Pin navigation contrast across the nested Vuetify sheets, lists, rows and icons. */
html.nz-v2 :is(.v-navigation-drawer,.v-navigation-drawer__content,.v-app-bar),
html.nz-v2 .v-navigation-drawer :is(.v-sheet,.v-list,.v-card,.v-navigation-drawer__prepend,.v-navigation-drawer__append),
html.nz-v2 .v-app-bar .v-toolbar__content {
  background:var(--nz-drawer-bg)!important; color:var(--nz-nav-text)!important;
}
html.nz-v2 .v-navigation-drawer
  :is(.v-list-item,.v-list-group__header,.v-list-item__content,.v-list-item__title,.v-list-item__subtitle,
  .v-subheader,.v-card__title,.v-card__text,.v-icon,.v-list-item__title *,.v-list-item__subtitle *),
html.nz-v2 .v-app-bar
  :is(.v-toolbar__title,.v-btn,.v-icon,.v-btn__content,.v-toolbar__content span,.v-toolbar__content strong) {
  color:var(--nz-nav-text)!important;
}
html.nz-v2 .v-navigation-drawer .v-list-item {
  min-height:46px!important; margin:2px 7px; border-radius:14px!important;
}
html.nz-v2 .v-navigation-drawer :is(.v-list-item__title,.v-list-item__subtitle) {
  white-space:normal!important; overflow-wrap:anywhere; line-height:1.5!important;
  font-size:max(.875rem,calc(.9375rem * var(--nz-scale,1)))!important;
}
html.nz-v2 .v-navigation-drawer .v-list-item__title {font-weight:650!important;}
html.nz-v2 .v-navigation-drawer :is(.v-list-item--active,[aria-current="page"],[aria-selected="true"]) {
  background:var(--nz-nav-active)!important; box-shadow:inset 0 0 0 1px var(--nz-nav-text);
}
html.nz-v2 .v-app-bar :is(.v-app-bar__nav-icon,.v-btn[aria-label*="قائمة"],button[aria-label*="menu"]) {
  min-width:44px!important; min-height:44px!important;
}

/* Vuetify attaches menus and dialogs outside their activator components. */
html.nz-v2 :is(.v-menu__content,.v-menu__content .v-list,.v-dialog .v-card) {
  background:var(--nz-card)!important; color:var(--nz-ink)!important;
}
html.nz-v2 .v-menu__content :is(.v-list-item,[role="option"],[role="menuitem"]) {
  --nz-menu-ink:var(--nz-ink);
  color:var(--nz-menu-ink)!important; min-height:44px; line-height:1.5;
  font-size:max(.875rem,calc(.9375rem * var(--nz-scale,1)))!important;
}
html.nz-v2 .v-menu__content :is(.v-list-item--active,[aria-selected="true"],[aria-checked="true"]) {
  --nz-menu-ink:var(--nz-on-primary); background:var(--nz-primary)!important;
}
html.nz-v2 .v-menu__content
  :is(.v-list-item,[role="option"],[role="menuitem"])
  :is(.v-list-item__content,.v-list-item__title,.v-list-item__subtitle,.v-icon,.v-list-item__content *) {
  color:var(--nz-menu-ink)!important;
}
html.nz-v2 .v-menu__content :is(.v-list-item__title,.v-list-item__subtitle) {
  white-space:normal!important; overflow-wrap:anywhere; line-height:1.5!important;
}

/* Selection styling is scoped to controls, and editable fields keep ordinary touch behavior. */
html.nz-v2 :is(.v-navigation-drawer .v-list-item,.v-menu__content :is(.v-list-item,[role="option"],[role="menuitem"]),
  .epf-page :is(.v-tab,.v-radio,.epf-att,[role="tab"]),[data-nz-glass-eligible]) {
  -webkit-touch-callout:none; -webkit-user-select:none; user-select:none;
}
html.nz-v2 :is(input:not([type="radio"]):not([type="checkbox"]),textarea,[contenteditable]:not([contenteditable="false"])) {
  -webkit-touch-callout:default; -webkit-user-select:text; user-select:text;
}
html.nz-v2 [data-nz-glass-holding] {opacity:0!important; pointer-events:none!important;}
html.nz-v2 :is(.v-tab,.v-list-item,.epf-att,.nz-batchbar button,.nz-save-attendance,.nz-search):focus-visible {
  outline:2px solid currentColor!important; outline-offset:-3px;
}

/* Student, attendance, and learning-plan controls. */
html.nz-v2 .epf-page {
  --np-radius:18px; box-sizing:border-box; width:100%; max-width:100%; min-width:0;
  padding-inline:clamp(8px,3vw,20px)!important; direction:rtl;
}
html.nz-v2 .epf-page *, html.nz-v2 .epf-page *::before, html.nz-v2 .epf-page *::after {
  box-sizing:border-box;
}
html.nz-v2 .epf-page :is(.epf-summary,.epf-student,.epf-item,.epf-day,.epf-controls,.epf-field,.epf-students,.epf-meta__item,.epf-other__field) {
  min-width:0; max-width:100%;
}
html.nz-v2 .epf-page :is(.epf-summary,.epf-student) {
  border-radius:var(--np-radius)!important; box-shadow:0 5px 18px #0001;
}
html.nz-v2[data-nz-desktop="true"] .epf-page :is(.epf-student,.epf-summary) {padding:9px!important;}
html.nz-v2 .epf-page :is(.epf-student__name,.epf-title,.epf-meta__value,.epf-day__range,.epf-day__actual,.epf-week-status) {
  white-space:normal!important; overflow-wrap:anywhere; max-width:100%; text-overflow:clip;
}
html.nz-v2 .epf-page :is(.epf-student__id,.epf-item__head-info) {min-width:0; flex:1 1 auto;}
html.nz-v2 .epf-page :is(.epf-student__avatar,.epf-student__score) {flex-shrink:0;}
html.nz-v2 .epf-page .epf-field-label {display:block; margin-bottom:5px; line-height:1.5;}
html.nz-v2 .epf-page :is(.v-btn,.v-tab) {letter-spacing:normal; text-transform:none;}
html.nz-v2 .epf-page .v-btn {max-width:100%;}
html.nz-v2 .epf-page .v-btn__content {min-width:0; white-space:normal; line-height:1.4; text-align:center;}
html.nz-v2 .epf-page :is(.v-input,.v-input__control,.v-input__slot) {min-width:0; max-width:100%;}
html.nz-v2 .epf-page .v-text-field input {
  font-size:max(1rem,calc(1rem * var(--nz-scale,1)))!important;
}
html.nz-v2 .epf-page .epf-toolbar {display:flex; flex-wrap:wrap; gap:8px;}
html.nz-v2 .epf-page .epf-day__range {line-height:1.75;}
html.nz-v2 .epf-page :is(.epf-summary,.epf-item,.epf-day,.epf-student) svg text,
html.nz-v2 .epf-page :is(.epf-student__score,.epf-day__progress,.epf-summary__progress) :is(text,.percent,[class*="percent"]) {
  fill:var(--nz-ink)!important;
}
html.nz-v2 .epf-page :is(.epf-day__score,.epf-day__percent,.epf-summary__percent,.epf-student__percent,.epf-student__score .percent) {
  color:var(--nz-ink)!important; opacity:1!important;
}
html.nz-v2 .epf-page .epf-type-tabs .v-tab {
  min-height:44px!important; border-radius:14px!important; padding:6px!important;
  font-size:max(.875rem,calc(.9375rem * var(--nz-scale,1)))!important; font-weight:650!important;
  line-height:1.4; white-space:normal; overflow-wrap:anywhere; text-align:center;
  color:var(--nz-ink)!important; background:var(--nz-card)!important; border:1px solid var(--nz-outline)!important;
}
html.nz-v2 .epf-page .epf-type-tabs .v-tab:is(.v-tab--disabled,[aria-disabled="true"],[disabled]) {
  color:var(--nz-muted)!important; border-style:dashed!important; box-shadow:none!important;
}
html.nz-v2 .epf-page .epf-type-tabs
  .v-tab:is(.v-tab--active,[aria-selected="true"]):not(.v-tab--disabled,[aria-disabled="true"],[disabled]) {
  border-color:var(--nz-primary)!important; background:var(--nz-primary)!important; color:var(--nz-on-primary)!important;
}
html.nz-v2 .epf-page .epf-type-tabs .v-tab :is(span,.v-icon) {color:inherit!important;}
html.nz-v2 .epf-page .epf-att {
  min-height:48px!important; min-width:0; border:1px solid var(--nz-outline);
  border-radius:12px; background:var(--nz-card); color:var(--nz-ink);
}
html.nz-v2 .epf-page .epf-att :is(.v-radio,.v-label,.epf-att__txt) {cursor:pointer;}
html.nz-v2 .epf-page .epf-att :is(.v-label,.epf-att__txt) {
  color:var(--nz-ink)!important; white-space:normal!important; overflow-wrap:anywhere;
  font-size:max(.875rem,calc(.9375rem * var(--nz-scale,1)))!important; font-weight:650; line-height:1.5;
}
html.nz-v2 .epf-page .epf-att:has(input:checked) {
  outline:2px solid var(--nz-attendance-ring)!important; outline-offset:-2px;
  background:var(--nz-attendance-selected)!important;
}
html.nz-v2 .epf-page .epf-att:focus-within {box-shadow:0 0 0 2px var(--nz-attendance-ring);}
html.nz-v2 .epf-page .epf-att .v-input--selection-controls__input {
  flex-shrink:0; margin-inline-end:4px!important;
}

html.nz-v2 .v-data-table :is(.v-data-table-header,.v-data-footer,.v-data-table__wrapper,th,td) {
  color:var(--nz-ink)!important;
}
html.nz-v2 .v-data-table :is(.v-data-table-header,.v-data-footer) {background:var(--nz-card)!important;}
html.nz-v2 .v-data-table__wrapper {max-width:100%; overflow-x:auto!important;}
html.nz-v2 .v-data-table :is(th,td) {white-space:normal!important; min-width:0; overflow-wrap:break-word;}

html.nz-v2 .nz-batchbar {
  position:fixed!important; top:auto!important; bottom:0!important; inset-inline:0!important;
  width:100%!important; margin:0!important; padding:10px 12px!important;
  padding-bottom:max(10px,env(safe-area-inset-bottom))!important;
  border-radius:16px 16px 0 0!important; background:var(--nz-card)!important; color:var(--nz-ink)!important;
  box-shadow:0 -3px 12px #0002; z-index:30!important; display:flex; flex-wrap:wrap; gap:8px; direction:rtl;
  max-height:46vh; overflow:auto;
}
html.nz-v2 .nz-batchbar[hidden], html.nz-v2 .nz-batchbar button[hidden] {display:none!important;}
html.nz-v2 :is(.nz-batchbar button,.nz-save-attendance) {
  min-height:44px; padding:9px 13px; border-radius:12px; border:0; line-height:1.4;
  background:var(--nz-primary); color:var(--nz-on-primary);
  font-size:max(.875rem,calc(.875rem * var(--nz-scale,1))); font-weight:650; white-space:normal;
}
html.nz-v2 .nz-batchbar :is(.nz-discard,.nz-stage-mode[aria-pressed="false"]) {
  background:transparent; color:var(--nz-ink); border:1px solid var(--nz-outline);
}
html.nz-v2 .nz-batchbar select {
  max-width:min(100%,24rem); min-width:0; min-height:44px; padding-inline:8px;
  background:var(--nz-card); color:var(--nz-ink); border:1px solid var(--nz-outline);
  border-radius:12px; font:inherit; font-size:1rem;
}
html.nz-v2 .nz-batchbar button:disabled {opacity:.55;}
html.nz-v2 .nz-batchstatus {flex:1 0 100%; color:var(--nz-muted); font-size:.875rem; line-height:1.5;}
html.nz-v2 .epf-page.nz-has-batch {padding-bottom:var(--nz-batch-reserve,170px)!important;}
html.nz-v2 .nz-pending {
  display:inline-block; border-radius:12px; background:var(--nz-warning); color:var(--nz-on-warning)!important;
  padding:4px 9px; font-size:.875rem; font-weight:650;
}
html.nz-v2 .nz-search {
  color:var(--nz-primary); background:var(--nz-card); border:1px solid var(--nz-outline);
  border-radius:8px; min-width:44px; min-height:44px; flex:none; font-size:1.125rem;
}
html.nz-v2 .nz-has-search {position:relative;}

@media (max-width:640px) {
  html.nz-v2 .v-data-table__wrapper {overscroll-behavior-x:contain!important;}
  html.nz-v2 .v-data-table__wrapper table {width:max-content!important; min-width:100%!important;}
  html.nz-v2 .v-data-table__wrapper :is(th,td) {min-width:100px; max-width:215px;}
}
@media (max-width:600px) {
  html.nz-v2 .v-application .container {padding:8px!important;}
  html.nz-v2 .v-navigation-drawer {width:min(84vw,350px)!important; max-width:min(84vw,350px)!important;}
  html.nz-v2 .epf-page .epf-students {grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));}
  html.nz-v2 .epf-page :is(.epf-summary,.epf-student,.epf-item,.epf-day) {padding-inline:10px!important;}
  html.nz-v2 .epf-page .epf-summary__head {flex-wrap:wrap; gap:8px;}
  html.nz-v2 .epf-page .epf-meta {display:grid!important; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px;}
  html.nz-v2 .epf-page .epf-student__head {display:flex; flex-wrap:wrap; gap:8px; align-items:center;}
  html.nz-v2 .epf-page .epf-student__avatar {width:44px!important; height:44px!important; min-width:44px!important;}
  html.nz-v2 .epf-page .epf-student__id {flex:1 1 120px;}
  html.nz-v2 .epf-page .epf-att-group .v-input--radio-group__input > .col {
    display:grid!important; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px!important;
    width:100%; max-width:100%;
  }
  html.nz-v2 .epf-page .epf-att-group .epf-att {margin:0!important; padding:7px 6px!important; display:flex; align-items:center;}
  html.nz-v2 .epf-page .epf-att .v-radio {margin:0!important; width:100%; min-width:0;}
  html.nz-v2 .epf-page .epf-type-tabs .v-slide-group__wrapper {overflow:visible!important; contain:none!important;}
  html.nz-v2 .epf-page .epf-type-tabs :is(.v-slide-group__prev,.v-slide-group__next,.v-tabs-slider-wrapper) {display:none!important;}
  html.nz-v2 .epf-page .epf-type-tabs .v-slide-group__content {
    display:grid!important; grid-template-columns:repeat(3,minmax(0,1fr)); width:100%;
    min-width:0!important; max-width:100%; transform:none!important; gap:6px;
  }
  html.nz-v2 .epf-page .epf-type-tabs .v-tabs-bar {height:auto!important;}
  html.nz-v2 .epf-page .epf-type-tabs .v-tab {min-width:0!important; max-width:100%!important;}
  html.nz-v2 .epf-page .epf-item__head {flex-wrap:wrap; gap:8px;}
  html.nz-v2 .epf-page .epf-item__pills {display:flex; flex-wrap:wrap; gap:5px;}
  html.nz-v2 .epf-page .epf-late__row {display:flex; flex-wrap:wrap; gap:6px;}
  html.nz-v2 .epf-page :is(.epf-day__metrics,.epf-day__inputs,.epf-day__actions) .row {margin-inline:0;}
  html.nz-v2 .epf-page .epf-day__radios .v-input--radio-group__input {flex-wrap:wrap; gap:6px;}
  html.nz-v2 .epf-page .epf-day__actions .v-btn {min-height:44px;}
}
@media (max-width:350px) {
  html.nz-v2 .epf-page .epf-meta {grid-template-columns:minmax(0,1fr);}
  html.nz-v2 .epf-page .epf-student__score {flex-basis:100%;}
}
@media (prefers-reduced-motion:reduce) {
  html.nz-v2 .v-navigation-drawer .v-list-item {transition:none!important;}
}
`;
  (document.head || root).appendChild(style);
  root.classList.add('nz-v2');

  const sharedColors = {
    'nav-text': '#FFFFFF',
    'on-primary': '#FFFFFF',
    warning: '#FFF1BE',
    'on-warning': '#654700',
  };
  const palettes = {
    original: {
      surface: '#F2F4F7', card: '#FFFFFF', ink: '#142B40', muted: '#526779', primary: '#174460',
      'drawer-bg': '#173D57', 'nav-active': '#315774', outline: '#CAD2D9',
      'attendance-ring': '#174460', 'attendance-selected': '#E7EFF5',
    },
    sand: {
      surface: '#EDE5D8', card: '#FCF9F4', ink: '#32291F', muted: '#655444', primary: '#795D43',
      'drawer-bg': '#594330', 'nav-active': '#6D5542', outline: '#C9BEAE',
      'attendance-ring': '#795D43', 'attendance-selected': '#F1E7DA',
    },
    night: {
      surface: '#101114', card: '#202226', ink: '#F4F4F5', muted: '#C8CBD1', primary: '#424C58',
      'drawer-bg': '#202226', 'nav-active': '#3B3E43', outline: '#68707C',
      'attendance-ring': '#AFC4D9', 'attendance-selected': '#333D48',
    },
  };
  let prefs = { theme:'original', desktop:false, keyboard:true, scale:1 };

  function apply(patch) {
    prefs = {...prefs, ...patch};
    const theme = Object.hasOwn(palettes, prefs.theme) ? prefs.theme : 'original';
    root.dataset.nzTheme = theme;
    root.dataset.nzDesktop = String(prefs.desktop);
    for (const [key, value] of Object.entries({...sharedColors, ...palettes[theme]})) {
      root.style.setProperty('--nz-' + key, value);
    }
    root.style.setProperty('--nz-scale', String(Math.max(.5, Math.min(1.2, Number(prefs.scale) || 1))));

    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const preservedOptions = viewport.content.split(',').map(option => option.trim()).filter(option => {
        const key = option.split('=')[0].trim().toLowerCase();
        return key === 'viewport-fit' || key === 'interactive-widget';
      });
      const content = ['width=device-width', 'initial-scale=1', ...preservedOptions].join(',');
      if (viewport.content !== content) viewport.content = content;
    }
    enhance();
    scheduleBatch();
  }

  const managedInputs = new WeakMap();
  const searchInput = box => box.querySelector('input:not([type=hidden]):not([disabled]):not([readonly])');

  function enhance() {
    document.querySelectorAll('.v-autocomplete').forEach(box => {
      const input = searchInput(box);
      let button = box.querySelector('.nz-search');
      if (!prefs.keyboard || !input) {
        if (button) button.remove();
        box.classList.remove('nz-has-search');
        const state = input && managedInputs.get(input);
        if (state?.enabled) {
          state.enabled = false;
          delete input.dataset.nzSearching;
          if (state.mode === null) input.removeAttribute('inputmode');
          else input.setAttribute('inputmode', state.mode);
        }
        return;
      }

      let state = managedInputs.get(input);
      if (!state) {
        state = {enabled:false, mode:null};
        managedInputs.set(input, state);
        input.addEventListener('blur', () => {
          delete input.dataset.nzSearching;
          if (state.enabled) input.setAttribute('inputmode', 'none');
        });
      }
      if (!state.enabled) {
        state.mode = input.getAttribute('inputmode');
        state.enabled = true;
      }
      if (input.dataset.nzSearching !== '1' && input.getAttribute('inputmode') !== 'none') {
        input.setAttribute('inputmode', 'none');
      }
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'nz-search';
        button.textContent = '⌕';
        button.setAttribute('aria-label', 'البحث في الخيارات');
        button.addEventListener('pointerdown', event => event.stopPropagation());
        button.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          const current = searchInput(box);
          if (!current) return;
          if (current === document.activeElement) current.blur();
          current.dataset.nzSearching = '1';
          current.setAttribute('inputmode', 'text');
          current.focus();
        });
        box.appendChild(button);
        box.classList.add('nz-has-search');
      }
    });
  }

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      enhance();
      scheduleBatch();
    });
  }).observe(document.body || root, {childList:true, subtree:true});
  // Use the existing site handlers for explicit saves and the site's loader for readback.
  const names=['saveAttendance','saveDay','saveOther','completeLate'];
  const queues=new Map();
  const installed=new WeakMap();
  const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj||{},key);
  const copy=value=>JSON.parse(JSON.stringify(value));
  let busy=false, batchStatus='', batchTimer=null, stagingKey=null, restoreScroll=null, activeBar=null;

  function getVue(){
    const page=document.querySelector('.epf-page');
    if(!page)return null;
    const candidates=[];
    for(let node=page;node;node=node.parentElement){
      if(node.__vue__)candidates.push(node.__vue__);
    }
    const app=document.querySelector('#app')?.__vue__;
    if(app)candidates.push(app);
    const seen=new Set();
    for(let index=0;index<candidates.length&&seen.size<2500;index++){
      const candidate=candidates[index];
      if(!candidate||seen.has(candidate))continue;
      seen.add(candidate);
      if(candidate.followUp?.students&&names.every(name=>typeof candidate[name]==='function')&&
        typeof candidate.loadFollowUp==='function')return candidate;
      candidates.push(...(candidate.$children||[]));
    }
    return null;
  }

  function account(){
    let user=null, logged=false;
    try{
      const getters=document.querySelector('#app')?.__vue__?.$store?.getters;
      if(getters&&has(getters,'auth/authenticated')){
        logged=!!getters['auth/authenticated'];
        user=getters['auth/currentUser'];
      }else{
        logged=JSON.parse(localStorage.getItem('loggedIn')||'false')===true;
        user=JSON.parse(localStorage.getItem('currentUser')||'null');
      }
    }catch(_){}
    if(/\/login(?:\/|$)/.test(location.pathname)||document.querySelector('input[type=password]'))logged=false;
    return logged&&user?user:null;
  }

  function identifier(value){
    if(typeof value==='number')return Number.isSafeInteger(value)?String(value):null;
    return typeof value==='string'&&value.trim()&&value.length<=150?value.trim():null;
  }

  function contextKey(vm){
    const user=account();
    const identity=identifier(user?.id??user?.user_id??user?.employee_id??user?.user?.id??user?.employee?.id);
    const profile=identifier(prefs.profileId);
    const plan=identifier(vm?.planId), date=identifier(vm?.selectedDate);
    return identity&&profile&&plan&&date?JSON.stringify([profile,identity,location.pathname,plan,date]):null;
  }

  function snapshot(vm,key){
    return {key, attendance:copy(vm.attendanceStatus||{}), day:copy(vm.dayForms||{}), other:copy(vm.otherForms||{})};
  }

  function normalizeForm(form){
    if(Array.isArray(form))return form.map(normalizeForm);
    if(!form||typeof form!=='object')return form;
    return Object.fromEntries(Object.keys(form).sort().map(key=>[key,normalizeForm(form[key])]));
  }

  function stableForm(form){
    const {saving,loading,...fields}=form||{};
    return JSON.stringify(normalizeForm(fields));
  }

  function matchesOriginal(vm){
    const methods=vm.$options?.methods;
    const source=name=>typeof methods?.[name]==='function'?Function.prototype.toString.call(methods[name]):'';
    return names.every(name=>source(name).includes('.data.status')&&source(name).includes('$toast.success'))&&
      source('saveDay').includes('dayMetricsPayload')&&source('saveAttendance').includes('attendanceOf')&&
      source('saveOther').includes('otherForm')&&source('completeLate').includes('loadFollowUp')&&
      typeof vm.$set==='function';
  }

  function totalPending(){
    let count=0;
    for(const queue of queues.values())count+=queue.size;
    return count;
  }

  function put(key,entry){
    if(!queues.has(key))queues.set(key,new Map());
    queues.get(key).set(entry.key,entry);
  }

  function remove(key,entry){
    const queue=queues.get(key);
    if(queue?.get(entry.key)!==entry)return;
    queue.delete(entry.key);
    if(!queue.size)queues.delete(key);
  }

  function makeEntry(vm,kind,args){
    const [student,item,day]=args;
    const sid=identifier(student?.student_id);
    if(kind==='completeLate'){
      const lateId=identifier(student?.id);
      return lateId===null?null:{key:'late:'+lateId,kind,sid,args:copy(args)};
    }
    if(sid===null)return null;
    if(kind==='saveAttendance'){
      const attendance=String(vm.attendanceOf(student));
      return ['2','3','4','5'].includes(attendance)?{key:'attendance:'+sid,kind,sid,attendance,args:copy(args)}:null;
    }
    if(kind==='saveDay'&&identifier(day?.id)!==null&&vm.canSaveDay(item,day)){
      return {key:'day:'+sid+':'+day.id,kind,sid,dayId:day.id,form:copy(vm.dayForm(day)),args:copy(args)};
    }
    if(kind==='saveOther'&&vm.canSaveOther(student)){
      return {key:'other:'+sid,kind,sid,form:copy(vm.otherForm(student)),args:copy(args)};
    }
    return null;
  }

  function observed(base,entry,compareAttendance=true){
    if(!base)return false;
    if(entry.kind==='saveAttendance')return has(base.attendance,entry.sid)&&String(base.attendance[entry.sid])===entry.attendance;
    if(entry.kind==='saveDay')return has(base.day,entry.dayId)&&stableForm(base.day[entry.dayId])===stableForm(entry.form);
    if(entry.kind==='saveOther'){
      // This site handler may also record attendance. Only acknowledge that side of
      // the operation when the official readback contains the value sent.
      return has(base.other,entry.sid)&&stableForm(base.other[entry.sid])===stableForm(entry.form)&&
        (!compareAttendance||!entry.attendanceEffect||
          (has(base.attendance,entry.sid)&&String(base.attendance[entry.sid])===entry.attendanceEffect));
    }
    return false;
  }

  function stage(vm,key,entry){
    if(!entry||!key||busy)return;
    const existing=queues.get(key)?.get(entry.key);
    if(existing?.uncertain){
      batchStatus='تحقق من نتيجة الحفظ السابق أولاً.';
    }else if(observed(baselinesFor(installed.get(vm),key),entry,false)){
      if(existing)remove(key,existing);
      batchStatus='';
    }else{
      put(key,entry);
      batchStatus='تغييرات محلية لم تُرسل.';
    }
    scheduleBatch();
  }

  function applyEntry(vm,entry){
    if(entry.kind==='saveAttendance')vm.$set(vm.attendanceStatus,entry.sid,entry.attendance);
    if(entry.kind==='saveDay')vm.$set(vm.dayForms,entry.dayId,{...copy(entry.form),saving:false});
    if(entry.kind==='saveOther')vm.$set(vm.otherForms,entry.sid,copy(entry.form));
  }

  function replayDrafts(vm,key){
    for(const entry of queues.get(key)?.values()||[]){
      if(!entry.uncertain)applyEntry(vm,entry);
    }
  }

  function active(vm,key){
    return getVue()===vm&&contextKey(vm)===key;
  }

  function baselinesFor(state,key){
    return state.baseline?.key===key?state.baseline:null;
  }

  function watchLoad(vm,state,args){
    const key=contextKey(vm), previous=vm.followUp;
    const serial=++state.readSerial;
    const request=Promise.resolve(state.load.apply(vm,args)).then(result=>{
      if(key&&state.readSerial===serial&&active(vm,key)&&result!==false&&
        !vm.fetchFollowUpApiError?.status&&vm.followUp?.students&&vm.followUp!==previous){
        try{
          state.baseline=snapshot(vm,key);
          state.readVersion++;
          if(!busy)replayDrafts(vm,key);
        }catch(_){
          showStatus('تعذر تجهيز القيم المحدثة من سجل الموقع.');
        }
      }
      return result;
    });
    state.read=request;
    function finish(){if(state.read===request)state.read=null;scheduleBatch();}
    request.then(finish,finish);
    return request;
  }

  async function refresh(vm,key){
    if(!active(vm,key))return false;
    const state=installed.get(vm), version=state.readVersion;
    try{
      await (state.read||vm.loadFollowUp());
      return active(vm,key)&&state.readVersion!==version&&!!baselinesFor(state,key);
    }catch(_){
      return false;
    }
  }

  function install(vm,key){
    if(installed.has(vm))return true;
    if(!key||!matchesOriginal(vm))return false;
    let baseline;
    try{baseline=snapshot(vm,key);}catch(_){return false;}
    const state={
      original:Object.fromEntries(names.map(name=>[name,vm[name]])),
      load:vm.loadFollowUp, baseline,
      executingKey:null, executingKind:null, read:null, readSerial:0, readVersion:0
    };
    installed.set(vm,state);
    vm.loadFollowUp=function(...args){return watchLoad(vm,state,args);};
    for(const name of names){
      vm[name]=function(...args){
        const currentKey=contextKey(vm);
        if(state.executingKey){
          if(currentKey===state.executingKey&&state.executingKind==='saveOther'&&name==='saveAttendance'){
            return state.original[name].apply(this,args);
          }
          return;
        }
        if(busy)return;
        if(!currentKey){
          showStatus('تعذر تأكيد الحساب والخطة قبل الحفظ. حدّث الصفحة بعد استعادة الجلسة.');
          return;
        }
        let entry;
        try{entry=makeEntry(vm,name,args);}catch(_){}
        // Vuetify may invoke the attendance method from a radio change.
        // Only the dedicated save controls commit a staged attendance value.
        if(stagingKey===currentKey||name==='saveAttendance'){
          stage(vm,currentKey,entry);
          return;
        }
        if(!entry)return state.original[name].apply(this,args);
        return saveOne(vm,currentKey,entry,args);
      };
    }
    const originalSet=vm.setAttendanceStatus;
    if(typeof originalSet==='function'){
      vm.setAttendanceStatus=function(student,status){
        if(busy&&!state.executingKey)return;
        const currentKey=contextKey(vm);
        if(state.executingKey&&state.executingKey!==currentKey)return;
        if(!currentKey||state.executingKey)return originalSet.call(this,student,status);
        const stageAttendance=()=>{
          if(active(vm,currentKey)){
            try{stage(vm,currentKey,makeEntry(vm,'saveAttendance',[student]));}catch(_){}
          }
        };
        const result=originalSet.call(this,student,status);
        if(result&&typeof result.then==='function')return Promise.resolve(result).then(value=>{
          stageAttendance();
          return value;
        });
        stageAttendance();
        return result;
      };
    }
    if(vm.$router?.beforeEach){
      const unguard=vm.$router.beforeEach((to,from,next)=>{
        const current=queues.get(contextKey(vm));
        if(busy||current?.size){
          batchStatus='احفظ التغييرات أو تحقق منها أو ألغها قبل الانتقال.';
          renderBatch();
          next(false);
        }else next();
      });
      vm.$once?.('hook:beforeDestroy',()=>unguard?.());
    }
    return true;
  }

  async function executeEntry(vm,key,entry,args){
    const state=installed.get(vm);
    const version=state.readVersion;
    if(entry.kind==='saveOther'){
      const attendance=String(vm.attendanceOf(args[0]));
      if(['2','5'].includes(attendance))entry.attendanceEffect=attendance;
    }
    entry.uncertain=true;
    put(key,entry);
    state.executingKey=key;
    state.executingKind=entry.kind;
    let result, failure, failed=false;
    try{
      result=await state.original[entry.kind].apply(vm,args);
    }catch(error){
      failed=true;
      failure=error;
    }finally{
      state.executingKey=null;
      state.executingKind=null;
    }
    try{
      if(active(vm,key)){
        if(state.readVersion===version)await refresh(vm,key);
        if(state.readVersion!==version&&observed(baselinesFor(state,key),entry))remove(key,entry);
        replayDrafts(vm,key);
      }
    }catch(_){
      showStatus('تعذر تجهيز نتيجة الحفظ. تحقق من السجل.');
    }
    return {result,failure,failed,confirmed:queues.get(key)?.get(entry.key)!==entry};
  }

  function showStatus(message){
    batchStatus=message;
    scheduleBatch();
  }

  async function saveOne(vm,key,entry,args){
    if(busy||!active(vm,key))return;
    if(queues.get(key)?.get(entry.key)?.uncertain){
      showStatus('تحقق من نتيجة الحفظ السابق أولاً.');
      return;
    }
    busy=true;
    const pos=position();
    try{
      const outcome=await executeEntry(vm,key,entry,args);
      batchStatus=outcome.confirmed?'تحقق الحفظ من سجل الموقع.':'توجد نتيجة حفظ تحتاج إلى التحقق.';
      if(outcome.failed)throw outcome.failure;
      return outcome.result;
    }finally{
      busy=false;
      if(active(vm,key))restore(pos);
      renderBatch();
    }
  }

  async function saveAll(){
    const vm=getVue(), key=contextKey(vm), queue=queues.get(key);
    if(busy||!queue||[...queue.values()].some(entry=>entry.uncertain))return;
    const entries=[...queue.values()].sort((a,b)=>(a.kind==='saveAttendance')-(b.kind==='saveAttendance'));
    if(!confirm(`إرسال ${entries.length} تغييرًا إلى خادم الجمعية للحساب والخطة المفتوحين؟`))return;
    busy=true;
    const pos=position();
    let confirmed=0;
    try{
      for(const entry of entries){
        if(!active(vm,key))break;
        applyEntry(vm,entry);
        const outcome=await executeEntry(vm,key,entry,entry.args);
        if(!outcome.confirmed)break;
        confirmed++;
      }
      const remaining=queues.get(key)?.size||0;
      batchStatus=`تحقق الحفظ لعدد ${confirmed}. التغييرات المعلقة: ${remaining}.`;
    }catch(_){
      batchStatus='تعذر إكمال الحفظ الجماعي. راجع السجل والتغييرات المعلقة.';
    }finally{
      busy=false;
      if(active(vm,key))restore(pos);
      renderBatch();
    }
  }

  async function reconcilePending(){
    const vm=getVue(), key=contextKey(vm);
    const entries=[...queues.get(key)?.values()||[]].filter(entry=>entry.uncertain);
    if(busy||!entries.length)return;
    busy=true;
    for(const entry of entries)delete entry.reviewedVersion;
    try{
      if(!await refresh(vm,key)){
        batchStatus='تعذر تحديث السجل من الموقع؛ بقيت النتائج المعلقة للتحقق.';
        return;
      }
      const base=baselinesFor(installed.get(vm),key);
      const remaining=[];
      for(const entry of entries){
        if(observed(base,entry))remove(key,entry);
        else remaining.push(entry);
      }
      // Reveal the refreshed page before asking the user to accept unmatched results.
      // A separate explicit click is required after reviewing the records.
      for(const entry of remaining)entry.reviewedVersion=installed.get(vm).readVersion;
      replayDrafts(vm,key);
      batchStatus=remaining.length?'راجع السجل المحدّث، ثم اعتمد القيم المعروضة. لم تُعد المحاولة.':'طابقت التغييرات السجل بعد التحديث.';
    }finally{
      busy=false;
      renderBatch();
    }
  }

  function acceptReadback(){
    const vm=getVue(), key=contextKey(vm), state=installed.get(vm);
    if(!state||!baselinesFor(state,key))return;
    const entries=[...queues.get(key)?.values()||[]].filter(entry=>entry.uncertain&&entry.reviewedVersion===state?.readVersion);
    if(busy||!entries.length||!confirm('اعتماد القيم الحالية في سجل الموقع وإنهاء التحقق دون إعادة الإرسال؟'))return;
    for(const entry of entries)remove(key,entry);
    showStatus('أُنهي التحقق وفق القيم الحالية في سجل الموقع.');
  }

  async function discardPending(skipConfirmation=false){
    if(busy)return false;
    if(!totalPending())return true;
    const vm=getVue(), key=contextKey(vm), queue=queues.get(key);
    if(!queue||totalPending()!==queue.size){
      showStatus('توجد مسودات في حساب أو خطة أو تاريخ آخر. ارجع إلى سياقها أولاً.');
      return false;
    }
    if([...queue.values()].some(entry=>entry.uncertain)){
      showStatus('تحقق من نتيجة الحفظ السابقة قبل الإلغاء.');
      return false;
    }
    if(!skipConfirmation&&!confirm('إلغاء المسودات واستعادة سجل الموقع؟'))return false;
    busy=true;
    const pos=position();
    try{
      if(!await refresh(vm,key)){
        batchStatus='تعذر استعادة السجل. بقيت المسودات المحلية.';
        if(active(vm,key))replayDrafts(vm,key);
        return false;
      }
      queues.delete(key);
      batchStatus='أُلغيت المسودات وعُرض سجل الموقع.';
      restore(pos);
      return true;
    }finally{
      busy=false;
      renderBatch();
    }
  }

  function scheduleBatch(){
    if(batchTimer!==null)return;
    batchTimer=setTimeout(()=>{
      batchTimer=null;
      renderBatch();
    },70);
  }

  const popupElements='.v-menu__content.menuable__content__active,.v-dialog__content--active,.v-navigation-drawer--is-mobile.v-navigation-drawer--open:not(.v-navigation-drawer--close),[role="dialog"][aria-modal="true"],[role="listbox"]';

  function popup(){
    if(document.querySelector('[data-nz-glass-holding]'))return true;
    return [...document.querySelectorAll(popupElements)].some(element=>{
      if(element.closest('[hidden],[aria-hidden="true"]'))return false;
      const bounds=element.getBoundingClientRect();
      const style=getComputedStyle(element);
      return bounds.width>0&&bounds.height>0&&style.visibility!=='hidden'&&
        style.display!=='none'&&style.opacity!=='0';
    });
  }

  function setText(element,text){
    if(element.textContent!==text)element.textContent=text;
  }

  function batchButton(className,title,action){
    const button=document.createElement('button');
    button.type='button';
    button.className=className;
    button.textContent=title;
    button.addEventListener('click',action);
    return button;
  }

  function toggleStaging(){
    const key=contextKey(getVue());
    if(!key||busy)return;
    stagingKey=stagingKey===key?null:key;
    showStatus(stagingKey?'التجهيز الجماعي مفعّل. تضيف أزرار الحفظ مسودات حتى ترسلها من الشريط.':'الحفظ الفردي مفعّل.');
  }

  function makeBar(page){
    const bar=document.createElement('section');
    bar.id='nz-batchbar';
    bar.className='nz-batchbar';
    const mode=batchButton('nz-stage-mode','تجهيز للحفظ الجماعي',toggleStaging);
    const save=batchButton('nz-save-all','حفظ جميع التغييرات',saveAll);
    const discard=batchButton('nz-discard','إلغاء المعلق',()=>{void discardPending();});
    const reconcile=batchButton('nz-reconcile','التحقق من سجل الموقع',reconcilePending);
    const accept=batchButton('nz-reconcile-accept','اعتماد السجل المعروض',acceptReadback);
    const attendance=document.createElement('select');
    attendance.setAttribute('aria-label','اختر طالبًا لحفظ حضوره');
    const single=batchButton('nz-save-attendance','حفظ الحضور',()=>{
      const vm=getVue(), key=contextKey(vm), entry=queues.get(key)?.get(attendance.value);
      if(entry?.kind==='saveAttendance'&&!entry.uncertain){
        return saveOne(vm,key,entry,entry.args).catch(()=>{});
      }
    });
    const hint=document.createElement('span');
    hint.className='nz-batchstatus';
    hint.setAttribute('role','status');
    bar.append(mode,save,discard,reconcile,accept,attendance,single,hint);
    bar.controls={mode,save,discard,reconcile,accept,attendance,single,hint};
    page.append(bar);
    activeBar=bar;
    if(typeof ResizeObserver==='function'){
      bar.resizeObserver=new ResizeObserver(()=>{
        const height=bar.getBoundingClientRect().height;
        if(height>0)page.style.setProperty('--nz-batch-reserve',`${Math.ceil(height)+8}px`);
      });
      bar.resizeObserver.observe(bar);
    }
    return bar;
  }

  function removeBar(bar){
    if(!bar)return;
    bar.resizeObserver?.disconnect();
    bar.parentElement?.classList.remove('nz-has-batch');
    bar.remove();
    if(activeBar===bar)activeBar=null;
  }

  function renderAttendance(control,entries){
    const selected=control.value;
    let index=0;
    for(const entry of entries){
      const student=entry.args[0];
      const name=student.full_name||student.student_name||student.name||student.student?.name||`الطالب ${entry.sid}`;
      let option=control.options[index++];
      if(!option){
        option=document.createElement('option');
        control.append(option);
      }
      if(option.value!==entry.key)option.value=entry.key;
      setText(option,name);
    }
    while(control.options.length>index)control.options[control.options.length-1].remove();
    if(entries.some(entry=>entry.key===selected))control.value=selected;
  }

  function renderPendingLabels(page,vm,entries){
    const byStudent=new Map();
    for(const entry of entries){
      if(entry.sid!==null)byStudent.set(entry.sid,!!entry.uncertain||!!byStudent.get(entry.sid));
    }
    const cards=[...page.querySelectorAll('.epf-student')];
    const students=vm.filteredStudents||[];
    cards.forEach((card,index)=>{
      const sid=identifier(card.dataset.studentId??card.__vue__?.student?.student_id??
        (students.length===cards.length?students[index]?.student_id:null));
      let label=card.querySelector('.nz-pending');
      if(!byStudent.has(sid)){
        label?.remove();
        return;
      }
      if(!label){
        label=document.createElement('span');
        label.className='nz-pending';
        (card.querySelector('.epf-student__id')||card).append(label);
      }
      setText(label,byStudent.get(sid)?'يتطلب التحقق':'قيد الانتظار');
    });
  }

  function renderBatch(){
    const page=document.querySelector('.epf-page'), vm=getVue(), key=contextKey(vm);
    let bar=activeBar;
    if(!page||!vm){
      removeBar(bar);
      return;
    }
    const ok=install(vm,key)&&!!key;
    if(bar&&bar.parentElement!==page){removeBar(bar);bar=null;}
    if(!bar)bar=makeBar(page);
    const entries=[...queues.get(key)?.values()||[]];
    const uncertain=entries.some(entry=>entry.uncertain);
    const reviewed=entries.some(entry=>entry.uncertain&&entry.reviewedVersion===installed.get(vm)?.readVersion);
    const other=totalPending()-entries.length;
    const {mode,save,discard,reconcile,accept,attendance,single,hint}=bar.controls;
    mode.disabled=!ok||busy;
    mode.setAttribute('aria-pressed',String(!!key&&stagingKey===key));
    setText(mode,key&&stagingKey===key?'إنهاء التجهيز الجماعي':'تجهيز للحفظ الجماعي');
    setText(save,`حفظ جميع التغييرات (${entries.length})`);
    save.disabled=!ok||busy||!entries.length||uncertain;
    discard.disabled=busy||!entries.length||!!other||uncertain;
    reconcile.hidden=!uncertain;
    reconcile.disabled=busy;
    accept.hidden=!reviewed;
    accept.disabled=busy;
    const attendanceEntries=entries.filter(entry=>entry.kind==='saveAttendance'&&!entry.uncertain);
    renderAttendance(attendance,attendanceEntries);
    attendance.hidden=single.hidden=!attendanceEntries.length||stagingKey===key;
    attendance.disabled=single.disabled=busy;
    setText(hint,busy?'جارٍ الاتصال بسجل الموقع…':
      !ok?(installed.has(vm)?'تعذر تأكيد سياق الجلسة. استعد الجلسة قبل الحفظ.':
        'الحفظ في الموقع متاح. تعذر التحقق من سياق التجهيز الجماعي.'):
      batchStatus||(other?'توجد مسودات في سياق آخر.':''));
    bar.hidden=popup();
    page.classList.add('nz-has-batch');
    renderPendingLabels(page,vm,entries);
  }

  function blockWhileSaving(event){
    if(busy){
      event.preventDefault();
      event.stopImmediatePropagation();
      return true;
    }
    return false;
  }

  document.addEventListener('beforeinput',blockWhileSaving,true);
  document.addEventListener('submit',blockWhileSaving,true);
  document.addEventListener('click',event=>{
    if(blockWhileSaving(event))return;
    const target=event.target;
    const vm=getVue();
    if(vm)install(vm,contextKey(vm));
    const control=target.closest?.('a,[role="menuitem"],button,.v-list-item');
    if(totalPending()&&control&&/تسجيل الخروج|logout|sign out/i.test(control.textContent||'')){
      event.preventDefault();
      event.stopImmediatePropagation();
      showStatus('احفظ التغييرات أو تحقق منها أو ألغها قبل تسجيل الخروج.');
    }
  },true);

  // The surrounding tile forwards to its own radio without inferring student identity from its position.
  document.addEventListener('click',event=>{
    const target=event.target;
    const tile=target.closest?.('.epf-att');
    const radio=tile?.querySelector('input[type="radio"]');
    if(radio&&!radio.disabled&&!target.closest('input,label,button,a,.v-radio,.v-input--selection-controls__input')){
      event.preventDefault();
      event.stopImmediatePropagation();
      radio.click();
    }
  },true);

  const popupObserver=new MutationObserver(records=>{
    if(records.some(({target,attributeName})=>attributeName==='data-nz-glass-holding'||target.matches?.(popupElements)||
      target.classList?.contains('v-menu__content')||target.classList?.contains('v-dialog__content')||
      target.classList?.contains('v-navigation-drawer'))){
      const bar=document.getElementById('nz-batchbar');
      if(bar)bar.hidden=popup();
    }
  });
  popupObserver.observe(document.body||root,{subtree:true,attributes:true,
    attributeFilter:['class','style','aria-hidden','hidden','data-nz-glass-holding']});

  window.addEventListener('beforeunload',event=>{
    if(totalPending()||busy){event.preventDefault();event.returnValue='';}
  });

  function position(){
    const vm=getVue();
    return {path:location.pathname,plan:identifier(vm?.planId),date:identifier(vm?.selectedDate),y:window.scrollY};
  }

  function restore(pos){
    restoreScroll?.();
    if(!pos||pos.path!==location.pathname||!Number.isFinite(pos.y))return;
    let tries=0;
    function stop(){
      clearInterval(timer);
      window.removeEventListener('touchstart',stop);
      restoreScroll=null;
    }
    const timer=setInterval(()=>{
      if(location.pathname!==pos.path||++tries>20){stop();return;}
      const vm=getVue();
      if(pos.plan===identifier(vm?.planId)&&pos.date===identifier(vm?.selectedDate)){
        window.scrollTo(0,pos.y);
        stop();
      }
    },150);
    restoreScroll=stop;
    window.addEventListener('touchstart',stop,{once:true,passive:true});
  }

  function accountInfo(){
    const user=account();
    const text=value=>typeof value==='string'&&value.trim().length>1&&value.length<150?value.trim():'';
    const name=text(user?.full_name)||text(user?.fullName)||text(user?.name)||
      text(user?.employee?.full_name)||text(user?.employee?.name)||text(user?.user?.name);
    const group=text(user?.halaqa?.name)||text(user?.halaqa_name)||text(user?.circle?.name)||text(user?.classroom?.name);
    return {authenticated:!!user,name,group,pending:totalPending()+(busy?1:0)};
  }

  function loginHints(){
    if(!/\/login(?:\/|$)/.test(location.pathname))return;
    const password=document.querySelector('input[type=password]');
    if(!password)return;
    password.setAttribute('autocomplete','current-password');
    const form=password.closest('form')||password.closest('.v-card');
    form?.querySelector('input[type=text],input[type=email],input[type=tel]')?.setAttribute('autocomplete','username');
  }

  window.__nazemUI={apply,position,restore,pendingCount:()=>totalPending()+(busy?1:0),discardPending,accountInfo,glassActive:()=>false};
  apply(prefs);
  loginHints();
})();
