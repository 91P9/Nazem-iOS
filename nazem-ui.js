(() => {
  'use strict';
  if (location.origin !== 'https://nazem-plus.com' || window.top !== window.self || window.__nazemUI) return;

  const root = document.documentElement;
  const style = document.createElement('style');
  style.id = 'nazem-ui-v2';
  style.textContent = `
/* Layout and theme tokens are shared across the embedded pages. */
html.nz-v2 {color-scheme:light; -webkit-text-size-adjust:100%; text-size-adjust:100%;}
html.nz-v2[data-nz-theme="night"] {color-scheme:dark;}
/* Keep page scale fixed while preserving ordinary horizontal and vertical pans. */
html.nz-v2, html.nz-v2 body, html.nz-v2 :is(.v-application,.v-menu__content,.v-navigation-drawer,.v-dialog) {
  touch-action:pan-x pan-y;
}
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
/* WebKit zooms focused editable controls when their computed font drops below 16 px. */
html.nz-v2 :is(input:not([readonly]):not([type="radio"]):not([type="checkbox"]):not([type="range"]),
  textarea,[contenteditable]:not([contenteditable="false"])) {
  font-size:max(16px,calc(1rem * var(--nz-scale,1)))!important;
}
html.nz-v2 .v-application :is(.v-btn.primary,.v-chip.primary,.v-btn--active.primary) {
  background-color:var(--nz-primary)!important; border-color:var(--nz-primary)!important;
  color:var(--nz-on-primary)!important;
}
html.nz-v2 .v-application :is(.v-btn.primary,.v-chip.primary,.v-btn--active.primary)
  :is(.v-btn__content,.v-icon) {color:var(--nz-on-primary)!important;}

/* Pin navigation contrast across the nested Vuetify sheets, lists, rows and icons. */
html.nz-v2 :is(.v-navigation-drawer,.v-navigation-drawer__content,.v-app-bar),
html.nz-v2 .v-navigation-drawer :is(.v-sheet,.v-list,.v-card,.v-navigation-drawer__prepend,.v-navigation-drawer__append,
  .v-toolbar,.v-toolbar__content),
html.nz-v2 .v-app-bar .v-toolbar__content {
  background:var(--nz-drawer-bg)!important; color:var(--nz-nav-text)!important;
  border-color:color-mix(in srgb,var(--nz-nav-text) 18%,transparent)!important;
}
html.nz-v2 :is(.v-navigation-drawer,.v-app-bar)
  :is(.logo,.brand,.brand-logo,[class*="logo-"],[class*="-logo"],[data-logo-container],.primary,.bg-primary,.primary-dark):not(img,svg,path,button,.v-btn,.v-list-item,[role="menuitem"],[role="option"]) {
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
  border:1px solid color-mix(in srgb,var(--nz-outline) 78%,transparent); border-radius:18px!important;
  box-shadow:0 10px 26px #0002!important;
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
html.nz-v2 :is(button,summary,select,a[href],.v-btn,.v-select__slot,.v-autocomplete__slot,
  [aria-haspopup="menu"],[aria-haspopup="listbox"],[role="button"],[role="option"],[role="menuitem"],[role="tab"],[role="radio"],
  .v-navigation-drawer .v-list-item,.v-menu__content .v-list-item,.v-tab,.v-radio,.epf-att,
  .v-select input[readonly],.v-autocomplete input[readonly]) {
  -webkit-touch-callout:none; -webkit-user-select:none; user-select:none;
}
html.nz-v2 :is(input:not([readonly]):not([type="radio"]):not([type="checkbox"]):not([type="range"]),
  textarea,[contenteditable]:not([contenteditable="false"])) {
  -webkit-touch-callout:default; -webkit-user-select:text; user-select:text;
}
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
  border-radius:var(--np-radius)!important; box-shadow:0 4px 14px #0000000e;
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
  font-size:max(16px,calc(1rem * var(--nz-scale,1)))!important;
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
  min-height:54px!important; min-width:0; border:1px solid var(--nz-outline);
  border-radius:12px; background:var(--nz-card); color:var(--nz-ink);
  touch-action:manipulation; -webkit-tap-highlight-color:transparent;
}
html.nz-v2 .epf-page .epf-att :is(.v-radio,.v-label,.epf-att__txt) {cursor:pointer;}
html.nz-v2 .epf-page .epf-att :is(.v-label,.epf-att__txt) {
  color:var(--nz-ink)!important; white-space:normal!important; overflow-wrap:normal;
  word-break:normal; hyphens:none; letter-spacing:normal; unicode-bidi:isolate;
  font-size:max(.875rem,calc(.9375rem * var(--nz-scale,1)))!important; font-weight:650; line-height:1.55;
}
html.nz-v2 .epf-page .epf-att:has(input:checked) {
  outline:2px solid var(--nz-attendance-ring)!important; outline-offset:-2px;
  background:var(--nz-attendance-selected)!important;
}
html.nz-v2 .epf-page .epf-att:focus-within {box-shadow:0 0 0 2px var(--nz-attendance-ring);}
html.nz-v2 .epf-page .epf-att .v-input--selection-controls__input {
  flex-shrink:0; margin-inline-end:4px!important;
}
html.nz-v2 .epf-page .epf-att .v-radio {
  width:100%; min-height:52px!important; display:flex!important; align-items:center!important;
}
html.nz-v2 .epf-page .epf-att .v-radio .v-label {
  display:flex!important; flex:1 1 auto; align-items:center; align-self:stretch;
  min-height:52px; padding-inline:5px; touch-action:manipulation;
}

html.nz-v2 .v-data-table :is(.v-data-table-header,.v-data-footer,.v-data-table__wrapper,th,td) {
  color:var(--nz-ink)!important;
}
html.nz-v2 .v-data-table :is(.v-data-table-header,.v-data-footer) {background:var(--nz-card)!important;}
html.nz-v2 .v-data-table__wrapper {max-width:100%; overflow-x:auto!important;}
html.nz-v2 .v-data-table :is(th,td) {white-space:normal!important; min-width:0; overflow-wrap:break-word;}
/* Keep small report tables inside the phone width; wider tables stay scrollable. */
html.nz-v2 .v-data-table__wrapper table {width:100%!important; min-width:100%!important; table-layout:fixed;}
html.nz-v2 .v-data-table__wrapper:has(th:nth-child(n+4)) table {
  width:max-content!important; min-width:620px!important; table-layout:auto;
}
html.nz-v2 .v-data-table :is(th,td) {padding:clamp(8px,2vw,13px)!important; line-height:1.45;}
html.nz-v2 .v-data-table__wrapper {overscroll-behavior-x:contain!important; -webkit-overflow-scrolling:touch;}

/* Give horizontal tab strips their own gesture axis instead of stealing page scroll. */
html.nz-v2 .v-tabs {max-width:100%; min-width:0;}
html.nz-v2 .v-tabs .v-slide-group__wrapper {
  max-width:100%; overflow-x:auto!important; overflow-y:hidden!important;
  touch-action:pan-x; -webkit-overflow-scrolling:touch; overscroll-behavior-x:contain;
}
html.nz-v2 .v-tabs .v-slide-group__content {min-width:max-content;}
html.nz-v2 .v-tabs .v-tab {flex:0 0 auto; max-width:min(72vw,260px);}
html.nz-v2 .v-main {scroll-padding-top:calc(env(safe-area-inset-top) + 58px);}

html.nz-v2 .v-app-bar {box-shadow:0 8px 26px #0002!important; border-bottom:1px solid #ffffff26!important;}
html.nz-v2 .v-navigation-drawer {box-shadow:8px 0 30px #0002!important;}
html.nz-v2 .v-application :is(.v-card,.epf-student,.epf-summary,.epf-item,.epf-day):not(:where(.v-app-bar *,.v-navigation-drawer *)) {
  border:1px solid color-mix(in srgb,var(--nz-outline) 72%,transparent);
  box-shadow:0 5px 18px #00000010!important;
}
html.nz-v2 :is(.v-dialog__content--active,.v-menu__content.menuable__content__active) {overscroll-behavior:contain;}

html.nz-v2 .nz-batchbar {
  position:fixed!important; top:auto!important; bottom:0!important; inset-inline:0!important;
  width:100%!important; margin:0!important; padding:9px 12px!important;
  padding-bottom:max(9px,env(safe-area-inset-bottom))!important;
  border:1px solid color-mix(in srgb,var(--nz-outline) 65%,transparent)!important;
  border-radius:20px 20px 0 0!important; background:var(--nz-card)!important; color:var(--nz-ink)!important;
  box-shadow:0 -8px 28px #00000020; z-index:30!important;
  display:flex; flex-direction:column; gap:8px; direction:rtl;
  max-height:min(72dvh,680px); overflow:hidden;
}
html.nz-v2 .nz-batchbar[hidden], html.nz-v2 .nz-batchbar button[hidden] {display:none!important;}
html.nz-v2 .nz-batch-head {display:flex; align-items:center; gap:8px; min-width:0;}
html.nz-v2 .nz-batch-toggle {
  flex:1 1 auto; display:flex; align-items:center; justify-content:space-between; gap:8px;
  min-width:0; min-height:44px; padding:7px 10px; border:0!important; border-radius:13px;
  background:transparent!important; color:var(--nz-ink)!important; text-align:right;
}
html.nz-v2 .nz-batch-toggle-label {min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700;}
html.nz-v2 .nz-batch-chevron {flex:none; transition:transform .18s ease;}
html.nz-v2 .nz-batchbar.nz-expanded .nz-batch-chevron {transform:rotate(180deg);}
html.nz-v2 .nz-batch-details {display:flex; flex-direction:column; min-height:0; gap:8px;}
html.nz-v2 .nz-batch-details[hidden] {display:none!important;}
html.nz-v2 .nz-batch-report {
  list-style:none; margin:0; padding:0 2px; max-height:min(40dvh,390px); overflow:auto;
  overscroll-behavior:contain; -webkit-overflow-scrolling:touch;
}
html.nz-v2 .nz-batch-report li {padding:8px 10px; border-bottom:1px solid color-mix(in srgb,var(--nz-outline) 58%,transparent); line-height:1.45; overflow-wrap:anywhere;}
html.nz-v2 .nz-batch-report li:last-child {border-bottom:0;}
html.nz-v2 .nz-batch-report [data-state="success"] {color:var(--nz-success,#18794e);}
html.nz-v2 .nz-batch-report [data-state="failure"] {color:var(--nz-danger,#a52828);}
html.nz-v2 .nz-batch-actions {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; flex:none;}
html.nz-v2 :is(.nz-batchbar button,.nz-save-attendance,.nz-save-one,.nz-individual-summary) {
  box-sizing:border-box; min-width:0; min-height:44px; padding:9px 12px; border-radius:12px; border:0; line-height:1.4;
  background:var(--nz-primary); color:var(--nz-on-primary);
  font-size:max(.875rem,calc(.875rem * var(--nz-scale,1))); font-weight:650; white-space:normal;
}
html.nz-v2 .nz-batch-actions :is(.nz-discard,.nz-reconcile,.nz-reconcile-accept),
html.nz-v2 .nz-individual-summary {
  background:transparent; color:var(--nz-ink); border:1px solid var(--nz-outline);
}
html.nz-v2 :is(.nz-batchbar,.nz-individual-actions) button:disabled {
  color:var(--nz-muted); background:var(--nz-card); border:1px dashed var(--nz-outline);
}
html.nz-v2 .nz-batchstatus {
  color:var(--nz-muted); font-size:max(.8125rem,calc(.875rem * var(--nz-scale,1)));
  line-height:1.55; font-weight:600; white-space:pre-line;
}
html.nz-v2 .nz-batchbar.nz-saving .nz-batch-toggle {cursor:default;}
html.nz-v2 .epf-page.nz-batch-saving .epf-att-group {pointer-events:none; opacity:.72;}
html.nz-v2 .nz-individual-actions {max-width:100%; margin-block:8px; direction:rtl;}
html.nz-v2 .nz-individual-summary {width:fit-content; max-width:100%; cursor:pointer;}
html.nz-v2 .nz-individual-actions[open] > :not(summary) {margin-block:6px;}
html.nz-v2 :is(.nz-individual-summary,.nz-save-one):focus-visible {outline:2px solid currentColor; outline-offset:-3px;}
html.nz-v2 .epf-page.nz-has-batch {padding-bottom:var(--nz-batch-reserve,170px)!important;}
html.nz-v2 .nz-pending {
  display:inline-block; border-radius:12px; background:var(--nz-warning); color:var(--nz-on-warning)!important;
  max-width:100%; white-space:normal; overflow-wrap:anywhere; line-height:1.45;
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
  html.nz-v2 .epf-page .epf-students {grid-template-columns:minmax(0,1fr)!important; gap:10px!important;}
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
  html.nz-v2 .nz-batchbar {gap:6px; padding-inline:8px!important;}
  html.nz-v2 .nz-batchbar button {padding-inline:8px;}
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
    violet: {
      surface: '#F0ECF7', card: '#FBF9FE', ink: '#2A2338', muted: '#6D647B', primary: '#7659A8',
      'drawer-bg': '#35294B', 'nav-active': '#55416F', outline: '#D1C8DF',
      'attendance-ring': '#7659A8', 'attendance-selected': '#E8E0F2',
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

    enforceViewport();
    enhance();
    scheduleBatch();
  }

  const viewportSelector = 'meta[name="viewport" i]';

  function enforceViewport() {
    const viewports = [...document.querySelectorAll(viewportSelector)];
    if (!viewports.length) {
      const viewport = document.createElement('meta');
      viewport.name = 'viewport';
      (document.head || root).appendChild(viewport);
      viewports.push(viewport);
    }
    for (const viewport of viewports) {
      const preservedOptions = (viewport.content || '').split(',').map(option => option.trim()).filter(option => {
        const key = option.split('=')[0].trim().toLowerCase();
        return key === 'viewport-fit' || key === 'interactive-widget';
      });
      const content = [
        'width=device-width', 'initial-scale=1', 'minimum-scale=1', 'maximum-scale=1', 'user-scalable=no',
        ...preservedOptions,
      ].join(',');
      if (viewport.content !== content) viewport.content = content;
    }
  }

  const managedInputs = new WeakMap();
  const searchInput = box => box.querySelector('input:not([type=hidden]):not([disabled]):not([readonly])');

  function enhance(scope=document) {
    const boxes=[];
    if(scope.matches?.('.v-autocomplete'))boxes.push(scope);
    boxes.push(...(scope.querySelectorAll?.('.v-autocomplete')||[]));
    boxes.forEach(box => {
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
  const pendingAutocompleteBoxes=new Set();
  let pendingBatchRefresh=false;
  function containsRelevantNode(node,selector){
    return node?.nodeType===1&&(node.matches(selector)||!!node.querySelector(selector));
  }
  new MutationObserver(records => {
    for(const record of records){
      const owner=record.target.nodeType===1?record.target:record.target.parentElement;
      // Radio selection is handled by the site's Vue setter. Avoid rescanning
      // and rebuilding every student control for the radio's own DOM updates.
      if(owner?.closest?.('.epf-att-group'))continue;
      const box=owner?.closest?.('.v-autocomplete');
      if(box)pendingAutocompleteBoxes.add(box);
      for(const node of [...record.addedNodes,...record.removedNodes]){
        if(node.nodeType!==1)continue;
        if(node.matches('.v-autocomplete'))pendingAutocompleteBoxes.add(node);
        for(const child of node.querySelectorAll('.v-autocomplete'))pendingAutocompleteBoxes.add(child);
        if(!pendingBatchRefresh&&containsRelevantNode(node,'.epf-page,.epf-student'))pendingBatchRefresh=true;
      }
      if(owner?.matches?.('.epf-page,.epf-student,.epf-students'))pendingBatchRefresh=true;
    }
    if(!pendingAutocompleteBoxes.size&&!pendingBatchRefresh)return;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const boxes=[...pendingAutocompleteBoxes];
      const batch=pendingBatchRefresh;
      pendingAutocompleteBoxes.clear();
      pendingBatchRefresh=false;
      if(batch){attendanceCardIndex=null;attendanceCardIndexPage=null;attendanceCardIndexVM=null;}
      for(const box of boxes)if(box.isConnected)enhance(box);
      if(batch)scheduleBatch();
    });
  }).observe(document.body || root, {childList:true, subtree:true});
  if (document.head) {
    new MutationObserver(records => {
      if (records.some(record => record.type === 'childList' ||
          (record.target.localName === 'meta' && record.attributeName === 'name') ||
          record.target.matches(viewportSelector))) enforceViewport();
    }).observe(document.head, {childList:true, subtree:true, attributeFilter:['content','name']});
  }
  // Use the existing site handlers for explicit saves and the site's loader for readback.
  const names=['saveAttendance','saveDay','saveOther','completeLate'];
  const queues=new Map();
  const installed=new WeakMap();
  const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj||{},key);
  const copy=value=>JSON.parse(JSON.stringify(value));
  let busy=false, batchStatus='', batchTimer=null, statusTimer=null, restoreScroll=null, activeBar=null;
  let batchReport=[];
  const recentResults=new Map();
  let attendanceCardIndex=null, attendanceCardIndexPage=null, attendanceCardIndexVM=null;
  const scrollDocument=Math.random().toString(36);
  let scrollIntent=0;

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

  function groupIdentifier(vm,user){
    const values=[
      vm?.selectedHalaqaId,vm?.selectedHalaqa?.id,vm?.halaqaId,vm?.halaqa?.id,
      vm?.selectedGroupId,vm?.selectedGroup?.id,vm?.groupId,vm?.group?.id,
      vm?.followUp?.halaqa_id,vm?.followUp?.group_id,vm?.followUp?.halaqa?.id,vm?.followUp?.group?.id,
      user?.halaqa_id,user?.halaqa?.id,user?.group_id,user?.classroom?.id
    ];
    return values.map(identifier).find(value=>value!==null)||null;
  }

  function contextKey(vm){
    const user=account();
    const identity=identifier(user?.id??user?.user_id??user?.employee_id??user?.user?.id??user?.employee?.id);
    const profile=identifier(prefs.profileId);
    const plan=identifier(vm?.planId), date=identifier(vm?.selectedDate);
    return identity&&profile&&plan&&date?
      JSON.stringify([profile,identity,location.pathname,groupIdentifier(vm,user),plan,date]):null;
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
      return lateId===null?null:{key:'late:'+lateId,kind,sid,lateId,args:[...args]};
    }
    if(sid===null)return null;
    if(kind==='saveAttendance'){
      const attendance=String(vm.attendanceOf(student));
      return ['2','3','4','5'].includes(attendance)?{
        key:'attendance:'+sid,kind,sid,attendance,attendanceLabel:selectedAttendanceLabel(sid),args:[...args]
      }:null;
    }
    if(kind==='saveDay'&&identifier(day?.id)!==null&&vm.canSaveDay(item,day)){
      const activity=identifier(item?.type??item?.activity_type);
      return {
        key:JSON.stringify(['day',sid,identifier(item?.id),activity,identifier(day.id)]),
        kind,sid,dayId:day.id,activity,form:copy(vm.dayForm(day)),args:[...args]
      };
    }
    if(kind==='saveOther'&&vm.canSaveOther(student)){
      return {key:'other:'+sid,kind,sid,form:copy(vm.otherForm(student)),args:[...args]};
    }
    return null;
  }

  function observed(base,entry,compareAttendance=true){
    if(entry.serverAccepted===true)return true;
    if(!base)return false;
    if(entry.kind==='saveAttendance')return has(base.attendance,entry.sid)&&String(base.attendance[entry.sid])===entry.attendance;
    if(entry.kind==='saveDay')return has(base.day,entry.dayId)&&stableForm(base.day[entry.dayId])===stableForm(entry.form);
    if(entry.kind==='saveOther'){
      return has(base.other,entry.sid)&&stableForm(base.other[entry.sid])===stableForm(entry.form)&&
        (!compareAttendance||!entry.attendanceEffect||
          (has(base.attendance,entry.sid)&&String(base.attendance[entry.sid])===entry.attendanceEffect));
    }
    return entry.kind==='completeLate'&&entry.serverAccepted===true;
  }

  function sameKnownValue(current,saved,id,compare){
    return has(current,id)&&has(saved,id)&&compare(current[id])===compare(saved[id]);
  }

  function pruneReverted(vm,key){
    const state=installed.get(vm), base=baselinesFor(state,key), queue=queues.get(key);
    if(!queue||!base||busy||state.read)return;
    for(const entry of queue.values()){
      if(entry.uncertain)continue;
      const reverted=entry.kind==='saveAttendance'?sameKnownValue(vm.attendanceStatus,base.attendance,entry.sid,String):
        entry.kind==='saveDay'?sameKnownValue(vm.dayForms,base.day,entry.dayId,stableForm):
        entry.kind==='saveOther'&&sameKnownValue(vm.otherForms,base.other,entry.sid,stableForm);
      if(reverted)remove(key,entry);
    }
    if(!queue.size)batchStatus='';
  }

  function stage(vm,key,entry){
    if(!entry||!key||busy)return;
    if(entry.sid!==null)recentResults.get(key)?.delete(entry.sid);
    const existing=queues.get(key)?.get(entry.key);
    clearTimeout(statusTimer);
    batchReport=[];
    if(existing?.uncertain){
      batchStatus='تحقق من نتيجة الحفظ السابق أولاً.';
    }else if(observed(baselinesFor(installed.get(vm),key),entry,false)){
      if(existing)remove(key,existing);
      batchStatus='';
    }else{
      put(key,entry);
      batchStatus='';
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
    return state?.baseline?.key===key?state.baseline:null;
  }

  function watchLoad(vm,state,args){
    const key=contextKey(vm);
    const serial=++state.readSerial;
    const request=Promise.resolve(state.load.apply(vm,args)).then(result=>{
      // Some production Vue loaders mutate followUp in place and resolve with
      // undefined. Treat a completed, non-error read as authoritative in that
      // case too; requiring a new object identity left the UI stale after saves.
      if(key&&state.readSerial===serial&&active(vm,key)&&result!==false&&result?.data?.status!==false&&
        !vm.fetchFollowUpApiError?.status&&Array.isArray(vm.followUp?.students)){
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

  // Defer only the known no-argument, standalone post-save refreshes. Retain
  // the official loader for handlers that consume its result or pass arguments.
  function canDeferRead(method){
    const source=Function.prototype.toString.call(method);
    const calls=source.match(/\bloadFollowUp\b/g)||[];
    if(calls.length&&/\b(?:setTimeout|setInterval|requestAnimationFrame|then|finally|\$nextTick)\b/.test(source))return false;
    const standalone=source.match(/(?:^|[;{}\n])\s*(?:await\s+)?this\.loadFollowUp\s*\(\s*\)\s*(?=[;}]|\n|$)/g)||[];
    return calls.length===standalone.length;
  }

  function install(vm,key){
    if(installed.has(vm))return true;
    if(!key||!matchesOriginal(vm))return false;
    let baseline;
    try{baseline=snapshot(vm,key);}catch(_){return false;}
    const methods=vm.$options.methods;
    const state={
      original:Object.fromEntries(names.map(name=>[name,vm[name]])),
      deferrable:Object.fromEntries(names.map(name=>[name,canDeferRead(methods[name])])),
      load:vm.loadFollowUp,baseline,write:null,read:null,readSerial:0,readVersion:0,
      attendanceSerial:new Map(),settingAttendance:new Map()
    };
    installed.set(vm,state);
    vm.loadFollowUp=function(...args){
      if(state.write?.defer&&args.length===0)return Promise.resolve();
      return watchLoad(vm,state,args);
    };
    for(const name of names){
      vm[name]=function(...args){
        const currentKey=contextKey(vm);
        const write=state.write;
        if(write){
          if(!active(vm,write.key)||write.entry.kind!=='saveOther'||name!=='saveAttendance'||
            write.calledAttendance||identifier(args[0]?.student_id)!==write.entry.sid)return;
          write.calledAttendance=true;
          const matching=queues.get(currentKey)?.get('attendance:'+write.entry.sid);
          if(matching&&matching.attendance===String(vm.attendanceOf(args[0]))){
            matching.uncertain=true;
            write.related.push(matching);
          }
          const previousKind=write.currentKind;
          write.currentKind=name;
          try{
            const result=state.original[name].apply(this,args);
            if(result&&typeof result.then==='function')return Promise.resolve(result).finally(()=>{write.currentKind=previousKind;});
            write.currentKind=previousKind;
            return result;
          }catch(error){
            write.currentKind=previousKind;
            throw error;
          }
        }
        if(busy)return;
        if(name==='saveAttendance'&&state.settingAttendance.has(identifier(args[0]?.student_id)))return;
        if(!currentKey||!baselinesFor(state,currentKey)){
          showStatus('تعذر تأكيد سياق الجلسة قبل تجهيز الحفظ. افتح السجل أولاً.');
          return;
        }
        let entry;
        try{entry=makeEntry(vm,name,args);}catch(_){}
        if(entry)stage(vm,currentKey,entry);
      };
    }
    const originalSet=vm.setAttendanceStatus;
    if(typeof originalSet==='function'){
      vm.setAttendanceStatus=function(student,status){
        if(busy&&!state.write)return;
        const currentKey=contextKey(vm);
        if(state.write){
          if(state.write.key===currentKey)return originalSet.call(this,student,status);
          return;
        }
        if(!currentKey||!baselinesFor(state,currentKey)){
          showStatus('تعذر تأكيد سياق الجلسة قبل تعديل الحضور.');
          return;
        }
        const sid=identifier(student?.student_id);
        const serial=(state.attendanceSerial.get(sid)||0)+1;
        state.attendanceSerial.set(sid,serial);
        const stageAttendance=()=>{
          if(!active(vm,currentKey)||state.attendanceSerial.get(sid)!==serial)return;
          try{
            const entry=makeEntry(vm,'saveAttendance',[student]);
            if(entry&&String(vm.attendanceOf(student))===String(status))stage(vm,currentKey,entry);
            else showStatus('حالة الحضور لم تستقر. لم تُجهّز عملية حفظ غير متطابقة.');
          }catch(_){showStatus('تعذر التأكد من حالة الحضور المحددة.');}
        };
        const finish=()=>{
          if(state.settingAttendance.get(sid)===serial)state.settingAttendance.delete(sid);
          stageAttendance();
        };
        const afterRender=callback=>{
          if(typeof vm.$nextTick==='function')vm.$nextTick(callback);
          else Promise.resolve().then(callback);
        };
        state.settingAttendance.set(sid,serial);
        let result;
        try{result=originalSet.call(this,student,status);}
        catch(error){if(state.settingAttendance.get(sid)===serial)state.settingAttendance.delete(sid);throw error;}
        if(result&&typeof result.then==='function')return Promise.resolve(result).then(value=>new Promise(resolve=>afterRender(resolve)).then(()=>{
          finish();
          return value;
        }),error=>{if(state.settingAttendance.get(sid)===serial)state.settingAttendance.delete(sid);throw error;});
        // Let Vue finish the native radio render, then stage the exact selected
        // label; the summary refresh itself is coalesced to the next animation frame.
        afterRender(finish);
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

  async function executeEntry(vm,key,entry,defer=false){
    const state=installed.get(vm);
    if(!active(vm,key))return {failed:true,related:[]};
    const write={key,entry,defer,calledAttendance:false,related:[],currentKind:entry.kind,successKinds:new Set()};
    const version=state.readVersion;
    if(entry.kind==='saveOther'){
      const attendance=String(vm.attendanceOf(entry.args[0]));
      if(['2','5'].includes(attendance))entry.attendanceEffect=attendance;
    }
    entry.uncertain=true;
    put(key,entry);
    const toast=vm.$toast, originalSuccess=toast?.success;
    let toastWrapper=null;
    if(typeof originalSuccess==='function'){
      toastWrapper=function(...args){
        write.successKinds.add(write.currentKind||entry.kind);
        return originalSuccess.apply(this,args);
      };
      try{toast.success=toastWrapper;}catch(_){toastWrapper=null;}
    }
    state.write=write;
    let result,rejected=false,threw=false;
    try{
      result=await state.original[entry.kind].apply(vm,entry.args);
      rejected=result===false||result?.data?.status===false;
      if(!rejected&&(result?.data?.status===true||write.successKinds.has(entry.kind)))entry.serverAccepted=true;
    }catch(_){
      threw=true;
    }finally{
      state.write=null;
      if(toastWrapper&&toast?.success===toastWrapper)toast.success=originalSuccess;
    }
    for(const related of write.related){
      if(write.successKinds.has('saveAttendance'))related.serverAccepted=true;
    }
    if(entry.serverAccepted===true)confirmObserved(vm,key,[entry]);
    for(const related of write.related)if(related.serverAccepted===true)confirmObserved(vm,key,[related]);
    if(active(vm,key)){
      if(state.readVersion===version)await refresh(vm,key);
      if(state.readVersion!==version){
        // A lost response may still have committed. Only a fresh readback that
        // matches the submitted value can clear the uncertain row; explicit
        // server rejection always keeps it pending.
        if(!rejected)confirmObserved(vm,key,[entry,...write.related]);
        replayDrafts(vm,key);
      }
    }
    return {result,failed:rejected||threw,rejected,related:write.related,
      confirmed:queues.get(key)?.get(entry.key)!==entry};
  }

  function confirmObserved(vm,key,entries){
    const base=baselinesFor(installed.get(vm),key);
    for(const entry of entries)if(observed(base,entry))remove(key,entry);
  }

  function showStatus(message,temporary=false){
    clearTimeout(statusTimer);
    batchStatus=message;
    if(temporary)statusTimer=setTimeout(()=>{
      batchStatus='';
      if(!totalPending())batchReport=[];
      renderBatch();
    },4200);
    scheduleBatch();
  }

  function noteStudentResult(key,sid,message){
    if(!key||sid===null)return;
    let scoped=recentResults.get(key);
    if(!scoped){scoped=new Map();recentResults.set(key,scoped);}
    scoped.set(sid,{message,until:Date.now()+9000});
    scheduleBatch();
    setTimeout(()=>{
      const current=recentResults.get(key)?.get(sid);
      if(current&&current.until<=Date.now()){
        recentResults.get(key).delete(sid);
        if(!recentResults.get(key).size)recentResults.delete(key);
        scheduleBatch();
      }
    },9100);
  }

  async function saveOne(vm,key,entry){
    if(busy||!active(vm,key)||queues.get(key)?.get(entry.key)!==entry||entry.uncertain)return;
    if(attendanceMismatch(vm,entry)){showStatus('تعارض بين اختيار الحضور والقيمة المجهزة؛ لم يُرسل تغيير.');return;}
    if(!confirm('إرسال هذا التغيير وحده الآن؟'))return;
    busy=true;
    if(activeBar){activeBar.expanded=true;activeBar.classList.add('nz-expanded');activeBar.controls.details.hidden=false;}
    const pos=position();
    renderBatch();
    try{
      applyEntry(vm,entry);
      if(entry.sid!==null)noteStudentResult(key,entry.sid,'جارٍ حفظ التغيير…');
      const outcome=await executeEntry(vm,key,entry);
      const message=outcome.confirmed?savedMessage(entry):outcome.rejected?
        'رفض الموقع الحفظ؛ بقي التغيير معلقاً':'أُرسل الحفظ؛ يلزم التحقق من سجل الموقع';
      batchReport=[{text:`${entryName(entry)} · ${message}`,state:outcome.confirmed?'success':'failure'}];
      if(entry.sid!==null)noteStudentResult(key,entry.sid,outcome.confirmed?
        savedMessage(entry):outcome.rejected?'رفض الموقع الحفظ':'أُرسل الحفظ؛ يلزم التحقق من سجل الموقع');
      showStatus(outcome.confirmed?savedMessage(entry)+'.':outcome.rejected?
        'رفض الموقع الحفظ؛ بقي التغيير معلقاً.':'توجد نتيجة حفظ تحتاج إلى التحقق.',outcome.confirmed);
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
    if(entries.some(entry=>attendanceMismatch(vm,entry))){showStatus('تعارض في حضور طالب. راجع الاختيارات قبل الحفظ الجماعي؛ لم تُرسل عمليات.');return;}
    const studentCount=new Set(entries.map(entry=>entry.sid).filter(sid=>sid!==null)).size;
    const studentLabel=studentCount===1?'طالب واحد':studentCount===2?'طالبان':
      studentCount>10?`${studentCount} طالباً`:`${studentCount} طلاب`;
    if(!confirm(`إرسال ${entries.length} عملية تخص ${studentLabel} إلى خادم الجمعية؟`))return;
    busy=true;
    if(activeBar){activeBar.expanded=true;activeBar.classList.add('nz-expanded');activeBar.controls.details.hidden=false;}
    const pos=position();
    const {deferrable}=installed.get(vm);
    const submitted=new Set();
    const results=[];
    batchReport=[];
    renderBatch();
    try{
      for(const entry of entries){
        if(!active(vm,key))break;
        if(queue.get(entry.key)!==entry||submitted.has(entry))continue;
        applyEntry(vm,entry);
        submitted.add(entry);
        // Read back after every independent write. A single final refresh can
        // hide partial failures and cannot identify which student's row saved.
        const defer=!!deferrable[entry.kind]&&
          (entry.kind!=='saveOther'||!!deferrable.saveAttendance);
        const outcome=await executeEntry(vm,key,entry,defer);
        for(const related of outcome.related){
          submitted.add(related);
          const relatedConfirmed=queue.get(related.key)!==related;
          results.push({entry:related,confirmed:relatedConfirmed,
            message:relatedConfirmed?savedMessage(related)+' ضمن الحفظ السابق':'يحتاج إلى تحقق'});
        }
        // Each row is an independent server operation. Keep sending the other
        // staged rows after one ambiguous response, while retaining that row as
        // uncertain so it cannot be silently retried or reported as saved.
        const name=entry.args[0]?.full_name||entry.args[0]?.student_name||entry.args[0]?.name;
        const resultMessage=outcome.confirmed?savedMessage(entry):outcome.rejected?
          'رفض الموقع الحفظ، وبقي معلقاً':'لم يتأكد بعد من سجل الموقع';
        results.push({entry,confirmed:outcome.confirmed,message:resultMessage});
        if(entry.sid!==null)noteStudentResult(key,entry.sid,outcome.confirmed?
          savedMessage(entry):outcome.rejected?'رفض الموقع الحفظ':'أُرسل الحفظ؛ يلزم التحقق من سجل الموقع');
        if(name)batchStatus='حفظ '+name+' · '+submitted.size+' من '+entries.length;
        batchReport=results.map(row=>({
          text:`${entryName(row.entry)} · ${row.message}`,
          state:row.confirmed?'success':row.message.startsWith('رفض')?'failure':'pending'
        }));
        scheduleBatch();
      }
      const remaining=queues.get(key)?.size||0;
      const confirmed=results.filter(row=>row.confirmed).length;
      const failed=results.filter(row=>!row.confirmed).length;
      showStatus(remaining===0&&confirmed===results.length&&results.length?
        `أكد الموقع حفظ جميع العمليات (${confirmed}) فعلياً.`:
        `تم تأكيد ${confirmed} من ${results.length} عملية؛ بقي ${remaining} تغييراً للمراجعة.`+
          (failed?' تعذر تأكيد '+failed+' عملية.':''),remaining===0);
    }catch(_){
      showStatus('تعذر إكمال الحفظ الجماعي. راجع السجل والتغييرات المعلقة.');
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

  function originalValue(base,entry){
    if(entry.kind==='saveAttendance')return [base?.attendance,entry.sid,'attendanceStatus'];
    if(entry.kind==='saveDay')return [base?.day,entry.dayId,'dayForms'];
    if(entry.kind==='saveOther')return [base?.other,entry.sid,'otherForms'];
    return null;
  }

  async function discardPending(skipConfirmation=false){
    if(busy)return false;
    if(!totalPending())return true;
    const vm=getVue(), key=contextKey(vm), queue=queues.get(key);
    if(!queue||totalPending()!==queue.size){
      showStatus('توجد مسودات في حساب أو حلقة أو خطة أو تاريخ آخر. ارجع إلى سياقها أولاً.');
      return false;
    }
    const entries=[...queue.values()];
    if(entries.some(entry=>entry.uncertain)){
      showStatus('تحقق من نتيجة الحفظ السابقة قبل الإلغاء.');
      return false;
    }
    if(!skipConfirmation&&!confirm('إلغاء المسودات واستعادة القيم الأصلية؟'))return false;
    busy=true;
    const pos=position();
    try{
      const baseline=baselinesFor(installed.get(vm),key);
      const changes=entries.map(entry=>originalValue(baseline,entry)).filter(Boolean);
      if(changes.every(([values,id])=>has(values,id))){
        for(const [values,id,field] of changes)vm.$set(vm[field],id,copy(values[id]));
      }else if(!await refresh(vm,key)){
        showStatus('تعذر استعادة السجل. بقيت المسودات المحلية.');
        if(active(vm,key))replayDrafts(vm,key);
        return false;
      }
      queues.delete(key);
      showStatus('أُلغيت التغييرات المعلقة.',true);
      return true;
    }finally{
      busy=false;
      if(active(vm,key))restore(pos);
      renderBatch();
    }
  }

  async function refreshPreservingDrafts(){
    const vm=getVue(), key=contextKey(vm);
    if(busy||!key||!installed.has(vm))return false;
    const pos=position();
    busy=true;
    renderBatch();
    try{
      if(!await refresh(vm,key)){
        showStatus('تعذر تحديث السجل. بقيت التغييرات المحلية.');
        return false;
      }
      const uncertain=[...queues.get(key)?.values()||[]].filter(entry=>entry.uncertain);
      confirmObserved(vm,key,uncertain);
      replayDrafts(vm,key);
      return true;
    }finally{
      busy=false;
      if(active(vm,key))restore(pos);
      renderBatch();
    }
  }

  function scheduleBatch(){
    if(batchTimer!==null)return;
    batchTimer=setTimeout(()=>{
      batchTimer=null;
      renderBatch();
    },16);
  }

  const popupElements='.v-menu__content.menuable__content__active,.v-dialog__content--active,.v-navigation-drawer--is-mobile.v-navigation-drawer--open:not(.v-navigation-drawer--close),[role="dialog"][aria-modal="true"],[role="listbox"]';

  function popup(){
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

  function makeBar(page){
    const bar=document.createElement('section');
    bar.id='nz-batchbar';
    bar.className='nz-batchbar';
    bar.hidden=true;
    const head=document.createElement('div');
    head.className='nz-batch-head';
    const toggle=batchButton('nz-batch-toggle','',()=>{
      bar.expanded=!bar.expanded;
      bar.classList.toggle('nz-expanded',bar.expanded);
      toggle.setAttribute('aria-expanded',String(bar.expanded));
      details.hidden=!bar.expanded;
      scheduleBatch();
    });
    toggle.setAttribute('aria-expanded','false');
    const label=document.createElement('span');
    label.className='nz-batch-toggle-label';
    const chevron=document.createElement('span');
    chevron.className='nz-batch-chevron';
    chevron.setAttribute('aria-hidden','true');
    chevron.textContent='⌃';
    toggle.append(label,chevron);
    const save=batchButton('nz-save-all','حفظ التغييرات',saveAll);
    head.append(toggle,save);
    const details=document.createElement('div');
    details.className='nz-batch-details';
    details.hidden=true;
    const hint=document.createElement('span');
    hint.className='nz-batchstatus';
    hint.setAttribute('role','status');
    const report=document.createElement('ul');
    report.className='nz-batch-report';
    report.setAttribute('aria-label','تفاصيل تغييرات الطلاب');
    const discard=batchButton('nz-discard','إلغاء التغييرات المعلقة',()=>discardPending());
    const reconcile=batchButton('nz-reconcile','التحقق من سجل الموقع',reconcilePending);
    const accept=batchButton('nz-reconcile-accept','اعتماد السجل المعروض',acceptReadback);
    const actions=document.createElement('div');
    actions.className='nz-batch-actions';
    actions.append(discard,reconcile,accept);
    details.append(hint,report,actions);
    bar.append(head,details);
    bar.controls={save,discard,reconcile,accept,hint,toggle,label,details,report};
    bar.expanded=false;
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

  const activityTitles={
    recitation:'التلاوة',revision:'المراجعة',review:'المراجعة',
    mastery:'الإتقان',itqan:'الإتقان',memorization:'الحفظ'
  };

  function individualTitle(entry){
    switch(entry.kind){
      case 'saveAttendance': return 'حفظ الحضور الآن';
      case 'saveOther': return 'حفظ خيارات أخرى الآن';
      case 'completeLate': return 'حفظ إتمام التأخر الآن';
      default: return 'حفظ '+(activityTitles[entry.activity]||'الخطة')+' الآن';
    }
  }

  function entryName(entry){
    const student=entry.args?.[0];
    const name=student?.full_name||student?.student_name||student?.name||student?.student?.name||
      (entry.sid!==null?'الطالب '+entry.sid:'عملية');
    const action=entry.kind==='saveAttendance'?`الحضور: ${attendanceLabel(entry)}`:entry.kind==='saveOther'?'الخيارات الأخرى':
      entry.kind==='completeLate'?'إكمال المتأخرات':activityTitles[entry.activity]||'الخطة';
    return `${name} — ${action}`;
  }

  function selectedAttendanceDetails(sid){
    const page=document.querySelector('.epf-page');
    const vm=getVue();
    if(!page||!vm)return null;
    if(!attendanceCardIndex||attendanceCardIndexPage!==page||attendanceCardIndexVM!==vm){
      const cards=[...page.querySelectorAll('.epf-student')];
      const students=vm.filteredStudents||vm.followUp?.students||[];
      const index=new Map();
      cards.forEach((node,position)=>{
        const exact=cardIdentifier(node);
        const id=exact??(students.length===cards.length?identifier(students[position]?.student_id):null);
        if(id!==null)index.set(id,node);
      });
      attendanceCardIndex=index;
      attendanceCardIndexPage=page;
      attendanceCardIndexVM=vm;
    }
    const card=attendanceCardIndex.get(sid);
    if(!card)return null;
    const selected=card.querySelector('.epf-att input[type="radio"]:checked,.epf-att input:checked,.epf-att [role="radio"][aria-checked="true"]');
    const tile=selected?.closest?.('.epf-att');
    if(!tile)return null;
    const label=(tile.querySelector('.epf-att__txt,.v-label')?.textContent||'').replace(/\s+/g,' ').trim();
    const code=selected?.value||selected?.getAttribute?.('value')||'';
    return label?{label,code:String(code)}:null;
  }
  function selectedAttendanceLabel(sid){return selectedAttendanceDetails(sid)?.label||'';}
  function attendanceMismatch(vm,entry){
    if(entry.kind!=='saveAttendance')return false;
    if(String(vm.attendanceOf(entry.args[0]))!==entry.attendance)return true;
    const selected=selectedAttendanceDetails(entry.sid);
    return !!(selected&&/^[2345]$/.test(selected.code)&&selected.code!==entry.attendance);
  }

  function attendanceLabel(entry){
    // Numeric attendance codes can differ from the labels shown by the live site.
    // Use the selected control's own label; never guess absent vs. excused.
    return entry?.attendanceLabel||selectedAttendanceLabel(entry?.sid)||'حالة الحضور المحددة';
  }

  function savedMessage(entry){
    const action=entry.kind==='saveAttendance'?'الحضور':entry.kind==='saveOther'?'الخيارات الأخرى':
      entry.kind==='completeLate'?'إكمال المتأخرات':activityTitles[entry.activity]||'الخطة';
    return `تم حفظ ${action} فعلياً`;
  }

  function individualActions(container,vm,key,entries,includeStudent=false){
    let panel=container.querySelector('.nz-individual-actions');
    if(!entries.length){
      panel?.remove();
      return;
    }
    if(!panel){
      panel=document.createElement('details');
      panel.className='nz-individual-actions';
      panel.open=entries.some(entry=>entry.kind==='saveAttendance');
      const summary=document.createElement('summary');
      summary.className='nz-individual-summary';
      summary.textContent=includeStudent?'إجراءات فردية إضافية':'إجراءات هذا الطالب';
      panel.append(summary);
      panel.actions=new Map();
      container.append(panel);
    }
    for(const [entry,button] of panel.actions){
      if(entries.includes(entry))continue;
      button.remove();
      panel.actions.delete(entry);
    }
    for(const entry of entries){
      let button=panel.actions.get(entry);
      if(!button){
        const student=entry.args[0];
        const name=student.full_name||student.student_name||student.name||student.student?.name;
        const title=individualTitle(entry);
        button=batchButton('nz-save-one'+(entry.kind==='saveAttendance'?' nz-save-attendance':''),
          includeStudent&&name?title+' · '+name:title,()=>saveOne(vm,key,entry));
        panel.actions.set(entry,button);
        panel.append(button);
      }
      button.disabled=busy;
    }
  }

  function renderStudentControls(page,vm,key,entries){
    const byStudent=new Map();
    for(const entry of entries){
      const bucket=byStudent.get(entry.sid)||[];
      bucket.push(entry);
      byStudent.set(entry.sid,bucket);
    }
    const bound=new Set();
    const cards=[...page.querySelectorAll('.epf-student')];
    const students=vm.filteredStudents||[];
    cards.forEach((card,index)=>{
      const exact=cardIdentifier(card);
      const guessed=students.length===cards.length?identifier(students[index]?.student_id):null;
      const studentEntries=byStudent.get(exact??guessed)||[];
      let label=card.querySelector('.nz-pending');
      const recent=recentResults.get(key)?.get(exact??guessed);
      const recentText=recent&&recent.until>Date.now()?recent.message:'';
      if(!studentEntries.length&&!recentText)label?.remove();
      else{
        if(!label){
          label=document.createElement('span');
          label.className='nz-pending';
          (card.querySelector('.epf-student__id')||card).append(label);
        }
        const attendance=studentEntries.find(entry=>entry.kind==='saveAttendance');
        setText(label,studentEntries.some(entry=>entry.uncertain)?'يتطلب التحقق':
          attendance?`الحضور: ${attendanceLabel(attendance)} · جاهز للحفظ`:
          studentEntries.length?'جاهز للحفظ':recentText);
      }
      const linked=exact===null?[]:studentEntries.filter(entry=>!entry.uncertain);
      for(const entry of linked)bound.add(entry);
      individualActions(card,vm,key,linked);
    });
    const unbound=entries.filter(entry=>!entry.uncertain&&!bound.has(entry));
    let fallback=[...page.children].find(element=>element.dataset.nzIndividualFallback==='1');
    if(!fallback&&unbound.length){
      fallback=document.createElement('div');
      fallback.dataset.nzIndividualFallback='1';
      page.append(fallback);
    }
    if(fallback){
      if(unbound.length)individualActions(fallback,vm,key,unbound,true);
      else fallback.remove();
    }
  }

  function updateBarVisibility(bar){
    bar.hidden=!bar.hasStatus||popup();
    bar.parentElement?.classList.toggle('nz-has-batch',!bar.hidden);
    bar.parentElement?.classList.toggle('nz-batch-saving',busy);
    bar.classList.toggle('nz-saving',busy);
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
    pruneReverted(vm,key);
    const entries=[...queues.get(key)?.values()||[]];
    const uncertain=entries.some(entry=>entry.uncertain);
    const reviewed=entries.some(entry=>entry.uncertain&&entry.reviewedVersion===installed.get(vm)?.readVersion);
    const other=totalPending()-entries.length;
    const {save,discard,reconcile,accept,hint,toggle,label,details,report}=bar.controls;
    save.hidden=discard.hidden=!entries.length;
    save.disabled=!ok||busy||uncertain;
    discard.disabled=busy||!!other||uncertain;
    reconcile.hidden=!uncertain;
    reconcile.disabled=busy;
    accept.hidden=!reviewed;
    accept.disabled=busy;
    const studentCount=new Set(entries.map(entry=>entry.sid).filter(sid=>sid!==null)).size;
    const studentLabel=studentCount===1?'طالب واحد':studentCount===2?'طالبان':
      studentCount>10?`${studentCount} طالباً`:`${studentCount} طلاب`;
    const operationLabel=entries.length===1?'عملية واحدة':entries.length===2?'عمليتان':
      entries.length>10?`${entries.length} عملية`:`${entries.length} عمليات`;
    setText(save,busy?'جارٍ الحفظ…':`حفظ ${studentLabel}`);
    const count=entries.length?`${studentLabel} · ${operationLabel}`:'';
    const status=busy?'جارٍ الاتصال بسجل الموقع…':
      !ok&&installed.has(vm)?'تعذر تأكيد سياق الجلسة. استعد الجلسة قبل الحفظ.':
      batchStatus||(other?'توجد مسودات في سياق آخر.':'');
    setText(label,count||status||'لا توجد تغييرات معلقة');
    toggle.setAttribute('aria-label',count?`${count}، ${bar.expanded?'إخفاء التفاصيل':'عرض التفاصيل'}`:status||'حالة الحفظ');
    toggle.setAttribute('aria-expanded',String(bar.expanded));
    details.hidden=!bar.expanded;
    setText(hint,status);
    for(const entry of entries){if(entry.kind==='saveAttendance'&&!entry.uncertain){const d=selectedAttendanceDetails(entry.sid);if(d&&(!/^[2345]$/.test(d.code)||d.code===entry.attendance))entry.attendanceLabel=d.label;}}
    const reportRows=batchReport.length?batchReport:entries.map(entry=>({text:`${entryName(entry)} · ${attendanceMismatch(vm,entry)?'تعارض، راجع الاختيار':'جاهز للحفظ'}`,state:attendanceMismatch(vm,entry)?'failure':'pending'}));
    while(report.children.length>reportRows.length)report.children[report.children.length-1].remove();
    reportRows.forEach((row,index)=>{
      let item=report.children[index];
      if(!item){item=document.createElement('li');report.append(item);}
      const text=typeof row==='string'?row:row.text;
      const state=typeof row==='string'?'pending':row.state||'pending';
      if(item.textContent!==text)item.textContent=text;
      if(item.dataset.state!==state)item.dataset.state=state;
    });
    report.hidden=!reportRows.length;
    bar.hasStatus=!!(entries.length||busy||other||batchStatus);
    updateBarVisibility(bar);
    renderStudentControls(page,vm,key,entries);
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
  for(const type of ['input','change']){
    document.addEventListener(type,event=>{
      if(event.target.closest?.('.epf-page'))scheduleBatch();
    },true);
  }
  document.addEventListener('click',event=>{
    if(blockWhileSaving(event))return;
    const target=event.target;
    const control=target.closest?.('a,[role="menuitem"],button,.v-list-item');
    if(totalPending()&&control&&/تسجيل الخروج|logout|sign out/i.test(control.textContent||'')){
      event.preventDefault();
      event.stopImmediatePropagation();
      showStatus('احفظ التغييرات أو تحقق منها أو ألغها قبل تسجيل الخروج.');
    }
  },true);

  const popupObserver=new MutationObserver(records=>{
    if(records.some(({target})=>target.matches?.(popupElements)||
      target.classList?.contains('v-menu__content')||target.classList?.contains('v-dialog__content')||
      target.classList?.contains('v-navigation-drawer'))){
      const bar=document.getElementById('nz-batchbar');
      if(bar)updateBarVisibility(bar);
    }
  });
  popupObserver.observe(document.body||root,{subtree:true,attributes:true,
    attributeFilter:['class','style','aria-hidden','hidden']});

  window.addEventListener('beforeunload',event=>{
    if(totalPending()||busy){event.preventDefault();event.returnValue='';}
  });

  window.addEventListener('touchmove',()=>scrollIntent++,{passive:true});
  window.addEventListener('wheel',()=>scrollIntent++,{passive:true});

  function cardIdentifier(card){
    return identifier(card.dataset.studentId??card.__vue__?.student?.student_id);
  }

  function scrollTarget(){
    const page=document.querySelector('.epf-page');
    for(let node=page;node&&node!==document.body;node=node.parentElement){
      let style;
      try{style=getComputedStyle(node);}catch(_){}
      const overflow=style?.overflowY||style?.overflow||'';
      if(/auto|scroll|overlay/.test(overflow)&&node.scrollHeight>node.clientHeight+2)return node;
    }
    return document.scrollingElement||document.documentElement;
  }

  function isDocumentScroll(target){
    return !target||target===document.scrollingElement||target===document.documentElement||target===document.body;
  }

  function scrollTop(target){return isDocumentScroll(target)?window.scrollY:Number(target.scrollTop)||0;}

  function setScrollTop(target,value){
    if(isDocumentScroll(target))window.scrollTo(0,value);
    else target.scrollTop=value;
  }

  function position(){
    const vm=getVue(), page=document.querySelector('.epf-page');
    const target=scrollTarget(), documentScroll=isDocumentScroll(target);
    let row=null;
    for(const card of page?.querySelectorAll('.epf-student')||[]){
      const sid=cardIdentifier(card);
      const bounds=card.getBoundingClientRect();
      if(sid!==null&&bounds.bottom>0&&bounds.top<window.innerHeight){
        row={sid,top:bounds.top};
        break;
      }
    }
    return {path:location.pathname,plan:identifier(vm?.planId),date:identifier(vm?.selectedDate),
      group:groupIdentifier(vm,account()),y:scrollTop(target),row,target,documentScroll,scrollDocument,scrollIntent};
  }

  function restore(pos){
    restoreScroll?.();
    if(!pos||pos.path!==location.pathname||!Number.isFinite(pos.y)||
      (pos.scrollDocument===scrollDocument&&pos.scrollIntent!==scrollIntent))return;
    let tries=0, timer=null;
    function stop(){
      if(timer!==null)clearInterval(timer);
      window.removeEventListener('touchstart',stop);
      window.removeEventListener('wheel',stop);
      restoreScroll=null;
    }
    function tick(){
      if(location.pathname!==pos.path){stop();return true;}
      const vm=getVue();
      const sameScope=pos.plan===identifier(vm?.planId)&&pos.date===identifier(vm?.selectedDate)&&
        pos.group===groupIdentifier(vm,account());
      if(sameScope){
        const target=pos.documentScroll?document.scrollingElement||document.documentElement:
          pos.target?.isConnected===false?scrollTarget():pos.target||scrollTarget();
        let y=pos.y;
        if(pos.row){
          const cards=document.querySelector('.epf-page')?.querySelectorAll('.epf-student')||[];
          const card=[...cards].find(item=>cardIdentifier(item)===pos.row.sid);
          if(!card&&tries<6)return false;
          if(card)y=scrollTop(target)+card.getBoundingClientRect().top-pos.row.top;
        }
        if(Number.isFinite(y)&&Math.abs(scrollTop(target)-y)>1)setScrollTop(target,y);
        stop();
        return true;
      }
      if(tries>=20){stop();return true;}
      return false;
    }
    if(tick())return;
    timer=setInterval(()=>{tries++;tick();},100);
    restoreScroll=stop;
    window.addEventListener('touchstart',stop,{once:true,passive:true});
    window.addEventListener('wheel',stop,{once:true,passive:true});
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

  window.__nazemUI={apply,position,restore,pendingCount:()=>totalPending(),isSaving:()=>busy,discardPending,refreshPreservingDrafts,accountInfo};
  apply(prefs);
  loginHints();
})();

