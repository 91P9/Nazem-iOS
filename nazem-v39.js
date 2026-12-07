(() => {
  'use strict';
  if (location.origin !== 'https://nazem-plus.com' || window.top !== window.self || window.__nazem39) return;
  window.__nazem39 = true;
  // Presentation only. Student records, attendance codes, and HTTP requests
  // are deliberately untouched. Mobile and computer-mode layouts are distinct.
  const style = document.createElement('style');
  style.id = 'nazem-v39-layout';
  style.textContent = `
html.nz-v2 .v-application :is(.v-main,.v-main__wrap,.container,.row,.col,.v-card,.v-data-table) {
  min-width:0; box-sizing:border-box;
}
html.nz-v2:not([data-nz-desktop="true"]) .v-application .container {
  max-width:100%!important; width:100%!important;
}
html.nz-v2 .v-application .v-data-table {max-width:100%; margin-inline:auto;}
html.nz-v2 .v-application .v-data-table__wrapper {box-sizing:border-box;max-width:100%;}
html.nz-v2 .v-application :is(.v-data-table__mobile-row__header,.v-data-table__mobile-row__cell) {
  min-width:0!important; max-width:100%; white-space:normal!important;
  overflow-wrap:anywhere; line-height:1.5!important;
}
/* Let Vuetify manage its slide group transform and touch gestures. */
html.nz-v2 .v-tabs {max-width:100%; min-width:0;}
html.nz-v2 .v-tabs .v-tab {white-space:nowrap!important; letter-spacing:0!important;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs:not(.epf-type-tabs) .v-tabs-bar {
  background:var(--nz-card)!important; border:1px solid var(--nz-outline);
  border-radius:15px; padding:4px; min-height:54px;
}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs:not(.epf-type-tabs) .v-tab {
  min-height:44px; border-radius:11px; padding-inline:14px; color:var(--nz-ink)!important;
}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs:not(.epf-type-tabs) .v-tab--active {
  background:var(--nz-primary)!important; color:var(--nz-on-primary)!important;
}
/* One visual treatment for the existing plan tabs. The original controls remain interactive. */
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-tabs-bar {
  background:rgba(31,71,94,.16)!important; border:1px solid rgba(98,139,160,.4)!important;
  border-radius:18px!important; padding:4px!important; min-height:52px;
  -webkit-backdrop-filter:blur(14px) saturate(155%); backdrop-filter:blur(14px) saturate(155%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 5px 16px rgba(14,46,63,.12);
}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-slide-group__content {position:relative;isolation:isolate;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-slide-group__content::before {
  content:""; position:absolute; z-index:0; left:0; top:3px; bottom:3px;
  width:var(--nz-lens-width,0px); transform:translate3d(var(--nz-lens-x,0px),0,0);
  opacity:var(--nz-lens-visible,0); pointer-events:none; border-radius:13px;
  background:linear-gradient(155deg,rgba(255,255,255,.70),rgba(188,216,227,.32));
  border:1px solid rgba(255,255,255,.75); box-shadow:inset 0 1px 1px rgba(255,255,255,.9),0 4px 12px rgba(13,44,61,.15);
  transition:transform 280ms cubic-bezier(.22,1,.36,1),width 280ms cubic-bezier(.22,1,.36,1),opacity 120ms ease;
}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-tab,
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-tab.v-tab--active {
  position:relative; z-index:1; background:transparent!important; color:var(--nz-ink)!important;
  border:0!important; box-shadow:none!important; min-height:44px; border-radius:12px;
}
/* Vuetify's rectangular interaction overlay sits above our rounded lens. */
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-tab::before {opacity:0!important;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-slide-group__content::before {box-sizing:border-box;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs.nz-liquid-planbar .v-tabs-slider-wrapper {visibility:hidden!important;}
html.nz-v2[data-nz-theme="night"] .v-tabs.nz-liquid-planbar .v-slide-group__content::before {
  background:linear-gradient(155deg,rgba(157,191,208,.38),rgba(91,130,148,.24));border-color:rgba(218,241,249,.38);
}
html.nz-v2 .v-tabs.nz-liquid-planbar.nz-plan-dragging .v-slide-group__content::before {transition:none!important;}
html.nz-v2 .v-tabs.nz-liquid-planbar .v-slide-group__wrapper {overflow-x:auto!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;}
html.nz-v2 .v-tabs.nz-liquid-planbar .v-slide-group__wrapper::-webkit-scrollbar {display:none;}
@media(prefers-reduced-motion:reduce){html.nz-v2 .v-tabs.nz-liquid-planbar .v-slide-group__content::before {transition:none;}}
/* Style the site's existing dropdown panels in place. There is no duplicate menu,
   interception of gestures, or copying of student/account content. */
html.nz-v2 .v-menu__content.menuable__content__active {
  background:rgba(238,247,251,.94)!important;
  border:1px solid rgba(179,202,214,.8)!important; border-radius:20px!important;
  -webkit-backdrop-filter:blur(18px) saturate(145%); backdrop-filter:blur(18px) saturate(145%);
  box-shadow:inset 0 1px 1px rgba(255,255,255,.9),0 12px 32px rgba(22,48,66,.22)!important;
  -webkit-overflow-scrolling:touch;
}
html.nz-v2 .v-menu__content.menuable__content__active .v-list {
  background:transparent!important; border:0!important; box-shadow:none!important;
  border-radius:inherit!important;
}
html.nz-v2 .v-menu__content.menuable__content__active :is(.v-list-item,[role="option"],[role="menuitem"]) {
  border-radius:12px; margin:2px 5px; width:auto;
}
html.nz-v2[data-nz-theme="night"] .v-menu__content.menuable__content__active {
  background:rgba(35,45,56,.96)!important; border-color:rgba(168,195,212,.4)!important;
  box-shadow:inset 0 1px 1px rgba(255,255,255,.16),0 12px 32px rgba(0,0,0,.42)!important;
}
@media(prefers-reduced-transparency:reduce){
  html.nz-v2 .v-menu__content.menuable__content__active {background:var(--nz-card)!important;backdrop-filter:none;-webkit-backdrop-filter:none;}
}
/* Compact student plan categories into one readable row. */
@media(max-width:760px){
 html.nz-v2:not([data-nz-desktop="true"]) .epf-type-tabs .v-slide-group__wrapper {overflow:hidden!important;}
 html.nz-v2:not([data-nz-desktop="true"]) .epf-type-tabs .v-slide-group__content {width:100%!important;min-width:0!important;transform:none!important;}
 html.nz-v2:not([data-nz-desktop="true"]) .epf-type-tabs .v-tab {flex:1 1 0!important;min-width:0!important;max-width:none!important;padding:4px 1px!important;font-size:clamp(11px,3.4vw,14px)!important;white-space:nowrap!important;}
 html.nz-v2:not([data-nz-desktop="true"]) .epf-type-tabs :is(.v-slide-group__prev,.v-slide-group__next) {display:none!important;}
}
html.nz-v2[data-nz-theme="night"] .v-application :is(h1,h2,h3,.v-tabs .v-tab,.v-slide-group__prev .v-icon,.v-slide-group__next .v-icon,.v-data-table .v-icon) {color:#edf4fc!important;}
html.nz-v2[data-nz-theme="night"] .v-application :is(.epf-student__head,.epf-att,.v-input__slot,.v-select__slot,.v-text-field__slot) {background-color:#303a46!important;color:#f6f8fb!important;}
html.nz-v2[data-nz-theme="night"] .v-application :is(.v-select__selection,.v-input input,.epf-student__name,.epf-att .v-label,.epf-att__txt) {color:#f6f8fb!important;opacity:1!important;}
html.nz-v2[data-nz-theme="night"] .v-application :is(.v-input__slot,.v-select__slot) .v-icon {color:#e1eaf4!important;}
@media(max-width:760px){
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__wrapper:has(.v-data-table__mobile-row) {
    overflow-x:hidden!important; width:100%!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__wrapper:has(.v-data-table__mobile-row) table {
    box-sizing:border-box; width:100%!important; max-width:100%!important;
    min-width:0!important; table-layout:auto!important;
  }
  /* Two-column mobile table fields; no empty 50% width columns. */
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__mobile-row {
    box-sizing:border-box; min-width:0!important; max-width:100%;
    min-height:0!important; padding:9px 12px!important;
    display:grid!important; grid-template-columns:minmax(0,40%) minmax(0,1fr);
    align-items:center!important; gap:10px; direction:rtl;
    border-bottom:1px solid var(--nz-outline,#d8d8d8);
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__mobile-row__header {
    font-weight:700; text-align:right!important; justify-self:stretch;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__mobile-row__cell {
    font-weight:500; text-align:right!important; justify-self:stretch;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__wrapper:not(:has(.v-data-table__mobile-row)) {
    overflow-x:auto!important;
  }
  html.nz-v2 .v-application .v-data-footer {
    display:flex!important; flex-wrap:wrap!important; justify-content:space-between;
    gap:6px; min-width:0; padding:8px!important;
  }
  html.nz-v2 .v-application .v-data-footer :is(.v-data-footer__select,.v-data-footer__pagination) {
    min-width:0!important; white-space:normal!important;
  }
  html.nz-v2 .epf-page :is(.epf-student__head,.epf-summary__head) {min-width:0;gap:8px;}
}

  /* Compact two-column summary tables into separated, aligned rows. */
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper:not(:has(.v-data-table__mobile-row))
    table:has(tbody tr > td:nth-child(2):last-child):not(:has(tbody tr > td:nth-child(3))) {
    border-collapse:separate!important; border-spacing:0 7px!important; table-layout:fixed!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper:not(:has(.v-data-table__mobile-row))
    table:has(tbody tr > td:nth-child(2):last-child):not(:has(tbody tr > td:nth-child(3))) tbody td {
    padding:10px 12px!important; line-height:1.4!important;
    background:var(--nz-card)!important;
    border-block:1px solid color-mix(in srgb,var(--nz-outline) 58%,transparent)!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper:not(:has(.v-data-table__mobile-row))
    table:has(tbody tr > td:nth-child(2):last-child):not(:has(tbody tr > td:nth-child(3))) tbody td:first-child {
    width:42%; font-weight:700!important; text-align:right!important;
    border-inline-start:1px solid color-mix(in srgb,var(--nz-outline) 58%,transparent)!important;
    border-start-start-radius:12px; border-end-start-radius:12px;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper:not(:has(.v-data-table__mobile-row))
    table:has(tbody tr > td:nth-child(2):last-child):not(:has(tbody tr > td:nth-child(3))) tbody td:last-child {
    width:58%; text-align:center!important; overflow-wrap:anywhere;
    border-inline-end:1px solid color-mix(in srgb,var(--nz-outline) 58%,transparent)!important;
    border-start-end-radius:12px; border-end-end-radius:12px;
  }
  /* Keep the previous compact treatment for other circle tables. */
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-mobile {
    border-collapse:separate!important; border-spacing:0 14px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-mobile tbody > tr {
    display:block!important; overflow:hidden; border:1px solid var(--nz-outline,#d8d8d8);
    border-radius:16px; background:var(--nz-card,#fff); margin-bottom:14px;
    box-shadow:0 3px 12px #0000000d;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-mobile tbody > tr > td.v-data-table__mobile-row {
    background:transparent!important; border-bottom:1px solid color-mix(in srgb,var(--nz-outline,#d8d8d8) 65%,transparent)!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-mobile tbody > tr > td.v-data-table__mobile-row:last-child {
    border-bottom:0!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) table.nz-circle-mobile tr:not(.nz-circle-open) > td.nz-circle-detail {display:none!important;}
  html.nz-v2:not([data-nz-desktop="true"]) table.nz-circle-mobile .nz-circle-toggle {
    display:block; margin:8px 0 2px; padding:8px 12px; min-height:42px;
    border:1px solid var(--nz-outline); border-radius:10px; background:var(--nz-card);
    color:var(--nz-ink); font:inherit; font-weight:700; cursor:pointer;
  }
  /* Each student report row remains intact; only its boundary is emphasized. */
  @media(max-width:760px){
    html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-student-cards {border-collapse:separate!important;border-spacing:0 10px!important;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-student-cards tbody > tr.nz-student-card {
      display:block!important;overflow:hidden;margin-bottom:10px;border:1px solid var(--nz-outline,#d8d8d8);
      border-radius:16px;background:var(--nz-card,#fff);box-shadow:0 3px 12px #0000000d;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-student-cards tr.nz-student-card > td.v-data-table__mobile-row {
      background:transparent!important;min-width:0!important;min-height:0!important;height:auto!important;
      grid-template-columns:minmax(0,52%) minmax(0,48%)!important;gap:8px!important;
      align-items:center!important;padding:9px 12px!important;line-height:1.45!important;
      border-bottom:1px solid color-mix(in srgb,var(--nz-outline) 60%,transparent)!important;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-student-cards tr.nz-student-card > td.v-data-table__mobile-row:last-child {border-bottom:0!important;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-student-cards .v-data-table__mobile-row__header {min-width:0!important;max-width:100%!important;overflow-wrap:break-word!important;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-student-cards .v-data-table__mobile-row__cell {min-width:0!important;max-width:100%!important;overflow-wrap:break-word!important;}
  }
  /* Compact plan cards preserve the original cells and action controls. */
  @media(max-width:760px){
    html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-plan-cards {
      border-collapse:separate!important; border-spacing:0 8px!important;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards tbody > tr.nz-plan-card {
      display:grid!important; grid-template-columns:minmax(0,40%) minmax(0,60%);
      overflow:hidden; border:1px solid var(--nz-outline,#d8d8d8); border-radius:14px;
      background:var(--nz-card,#fff); padding:4px 10px; margin-bottom:8px;
      box-shadow:0 2px 9px #0000000b;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards tr.nz-plan-card > td.v-data-table__mobile-row {
      min-width:0; min-height:0!important; background:transparent!important; border:0!important;
      display:flex!important; flex-direction:column; align-items:stretch!important;
      gap:2px!important; padding:6px 5px!important; direction:rtl;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-org {grid-column:1;grid-row:1;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-name {grid-column:2;grid-row:1;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-progress {grid-column:1;grid-row:2;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-actions {grid-column:2;grid-row:2;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards tr.nz-plan-card > td.nz-circle-detail {
      grid-column:auto; border-top:1px solid color-mix(in srgb,var(--nz-outline) 55%,transparent)!important;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards tr:not(.nz-circle-open) > td.nz-circle-detail {display:none!important;}
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .v-data-table__mobile-row__header {
      color:var(--nz-muted)!important; font-size:12px!important; line-height:1.4; font-weight:650!important;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .v-data-table__mobile-row__cell {
      color:var(--nz-ink)!important; font-size:14px!important; line-height:1.5; min-width:0;
      text-align:right!important; overflow-wrap:anywhere;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-actions .v-data-table__mobile-row__cell {
      display:flex; align-items:center; flex-wrap:wrap; gap:3px;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-toggle {
      display:inline-flex; align-items:center; justify-content:center; gap:5px; flex:none;
      margin-inline-start:auto; min-height:40px; padding:6px 9px;
      border:1px solid color-mix(in srgb,var(--nz-outline) 72%,transparent);
      border-radius:10px; background:color-mix(in srgb,var(--nz-primary) 9%,var(--nz-card));
      color:var(--nz-ink); font:inherit; font-size:12px; font-weight:700; cursor:pointer;
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-toggle::after {
      content:''; width:6px; height:6px; border-right:1.5px solid currentColor;
      border-bottom:1.5px solid currentColor; transform:rotate(45deg) translateY(-2px);
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-toggle[aria-expanded="true"]::after {
      transform:rotate(225deg) translateY(-1px);
    }
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards .nz-circle-toggle:focus-visible {
      outline:2px solid var(--nz-ink); outline-offset:2px;
    }
  }
  @media(max-width:760px) and (prefers-reduced-motion:no-preference){
    html.nz-v2:not([data-nz-desktop="true"]) table.nz-plan-cards tr.nz-circle-open > td.nz-circle-detail {
      animation:nz-plan-detail-in 140ms ease-out both;
    }
    @keyframes nz-plan-detail-in {from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}
  }
  /* Group each circle's fields into one card with a clear gap before the next. */
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups {
    border-spacing:0!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-row td {
    background:var(--nz-card)!important; border-block:0!important;
    border-inline:1px solid color-mix(in srgb,var(--nz-outline) 62%,transparent)!important;
    border-radius:0!important; box-shadow:none!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-row:not(.nz-circle-start) td {
    border-top:1px solid color-mix(in srgb,var(--nz-outline) 46%,transparent)!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-start td {
    border-top:10px solid var(--nz-surface)!important; background-clip:padding-box!important;
    box-shadow:inset 0 1px color-mix(in srgb,var(--nz-outline) 62%,transparent)!important;
    padding-top:15px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-start td:first-child {
    border-start-start-radius:16px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-start td:last-child {
    border-start-end-radius:16px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-end td {
    border-bottom:1px solid color-mix(in srgb,var(--nz-outline) 62%,transparent)!important;
    padding-bottom:15px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-end td:first-child {
    border-end-start-radius:16px!important;
  }
  html.nz-v2:not([data-nz-desktop="true"]) .v-data-table__wrapper table.nz-circle-groups tbody tr.nz-circle-end td:last-child {
    border-end-end-radius:16px!important;
  }
@media(max-width:380px){
  html.nz-v2:not([data-nz-desktop="true"]) .v-application .v-data-table__mobile-row {
    grid-template-columns:minmax(0,43%) minmax(0,1fr);padding-inline:8px!important;
  }
}
@media(prefers-reduced-motion:reduce){
  html.nz-v2 .v-tabs .v-slide-group__wrapper {scroll-behavior:auto!important;}
}
`;
  (document.head || document.documentElement).appendChild(style);
  const normalizeLabel=value=>(value||'').replace(/[\u200e\u200f\u061c]/g,'').replace(/\s+/g,' ').trim().replace(/[：:]+$/,'');
  const isProgressLabel=value=>/^نسبة\s*(?:الإنجاز|الانجاز|الإتمام|الاتمام)$/.test(value);
  const cardClasses=['nz-circle-org','nz-circle-name','nz-circle-progress','nz-circle-actions','nz-circle-detail'];
  const boundPlanToggles=new WeakSet();
  function clearPlanCard(row){
    row.classList.remove('nz-plan-card','nz-circle-open');
    for(const cell of row.querySelectorAll(':scope > .v-data-table__mobile-row'))cell.classList.remove(...cardClasses);
    row.querySelector('.nz-circle-toggle')?.remove();
  }
  function decorateCircleTables(scope=document){
    const tables=scope.querySelectorAll('.v-data-table__wrapper table');
    for(const table of tables){
      let found=false;
      const mobileLabels=[...table.querySelectorAll('.v-data-table__mobile-row__header')]
        .map(node=>normalizeLabel(node.textContent));
      const mobileMode=window.innerWidth<=760 && document.documentElement.dataset.nzDesktop!=='true';
      const mobileCircles=mobileMode && mobileLabels.includes('الحلقة') && mobileLabels.includes('إجراءات');
      const mobilePlans=mobileMode && /^\/educational-plans(?:\/|$)/.test(location.pathname) && mobileLabels.includes('الجهة') && mobileLabels.includes('الحلقة') &&
        mobileLabels.includes('إجراءات') && mobileLabels.some(isProgressLabel);
      const studentRows=[];
      if(mobileMode&&!mobileCircles){
        for(const body of table.tBodies)for(const row of body.rows){
          const labels=[...row.querySelectorAll(':scope > .v-data-table__mobile-row .v-data-table__mobile-row__header')].map(node=>normalizeLabel(node.textContent));
          if(labels.some(label=>/^(?:اسم الطالب|إسم الطالب|الطالب)$/.test(label))&&labels.length>=3)studentRows.push(row);
        }
      }
      const studentSet=new Set(studentRows);
      table.classList.toggle('nz-student-cards',studentRows.length>0);
      for(const body of table.tBodies)for(const row of body.rows)row.classList.toggle('nz-student-card',studentSet.has(row));
      const wasPlanTable=table.classList.contains('nz-plan-cards');
      const wasCircleTable=table.classList.contains('nz-circle-mobile');
      table.classList.toggle('nz-plan-cards',mobilePlans);
      table.classList.toggle('nz-circle-mobile',mobileCircles&&!mobilePlans);
      if((wasPlanTable&&!mobilePlans)||(wasCircleTable&&(!mobileCircles||mobilePlans)))
        for(const body of table.tBodies)for(const row of body.rows)clearPlanCard(row);
      if(mobilePlans){
        table.classList.remove('nz-circle-groups');
        for(const body of table.tBodies) for(const row of body.rows){
          const cells=[...row.querySelectorAll(':scope > .v-data-table__mobile-row')];
          const getLabel=cell=>normalizeLabel(cell.querySelector('.v-data-table__mobile-row__header')?.textContent);
          const org=cells.find(cell=>getLabel(cell)==='الجهة');
          const circle=cells.find(cell=>getLabel(cell)==='الحلقة');
          const progress=cells.find(cell=>isProgressLabel(getLabel(cell)));
          const actions=cells.find(cell=>getLabel(cell)==='إجراءات');
          const actionContent=actions?.querySelector('.v-data-table__mobile-row__cell');
          if(!org||!circle||!progress||!actions||!actionContent){
            if(row.classList.contains('nz-plan-card'))clearPlanCard(row);
            continue;
          }
          row.classList.add('nz-plan-card');
          for(const cell of cells){
            cell.classList.toggle('nz-circle-org',cell===org);
            cell.classList.toggle('nz-circle-name',cell===circle);
            cell.classList.toggle('nz-circle-progress',cell===progress);
            cell.classList.toggle('nz-circle-actions',cell===actions);
            cell.classList.toggle('nz-circle-detail',![org,circle,progress,actions].includes(cell));
          }
          let button=actionContent.querySelector('.nz-circle-toggle');
          if(!button){
            button=document.createElement('button');
            button.type='button';button.className='nz-circle-toggle';
            actionContent.appendChild(button);
          }
          const expanded=row.classList.contains('nz-circle-open');
          const buttonText=expanded?'إخفاء':'تفاصيل';
          const buttonLabel=expanded?'إخفاء تفاصيل الحلقة':'إظهار تفاصيل الحلقة';
          if(button.textContent!==buttonText)button.textContent=buttonText;
          if(button.getAttribute('aria-expanded')!==String(expanded))button.setAttribute('aria-expanded',String(expanded));
          if(button.getAttribute('aria-label')!==buttonLabel)button.setAttribute('aria-label',buttonLabel);
          if(!boundPlanToggles.has(button)){
            boundPlanToggles.add(button);
            button.addEventListener('click',event=>{
              event.stopPropagation();
              const open=row.classList.toggle('nz-circle-open');
              button.setAttribute('aria-expanded',String(open));
              button.setAttribute('aria-label',open?'إخفاء تفاصيل الحلقة':'إظهار تفاصيل الحلقة');
              button.textContent=open?'إخفاء':'تفاصيل';
            });
          }
        }
        continue;
      }
      if(mobileCircles){
        table.classList.remove('nz-circle-groups');
        for(const body of table.tBodies)for(const row of body.rows){
          const cells=[...row.querySelectorAll(':scope > .v-data-table__mobile-row')];
          const actions=cells.find(cell=>normalizeLabel(cell.querySelector('.v-data-table__mobile-row__header')?.textContent)==='إجراءات');
          if(!actions||!cells.some(cell=>normalizeLabel(cell.querySelector('.v-data-table__mobile-row__header')?.textContent)==='الحلقة'))continue;
          for(const cell of cells){
            const label=normalizeLabel(cell.querySelector('.v-data-table__mobile-row__header')?.textContent);
            cell.classList.toggle('nz-circle-detail',!['الحلقة','الجهة','إجراءات'].includes(label));
          }
          if(!actions.querySelector('.nz-circle-toggle')){
            const button=document.createElement('button');
            button.type='button';button.className='nz-circle-toggle';button.textContent='إظهار المعلومات ﹀';
            button.setAttribute('aria-expanded','false');
            button.addEventListener('click',event=>{
              event.stopPropagation();
              const open=row.classList.toggle('nz-circle-open');
              button.setAttribute('aria-expanded',String(open));
              button.textContent=open?'إخفاء المعلومات ﹀':'إظهار المعلومات ﹀';
            });
            actions.appendChild(button);
          }
        }
        continue;
      }
      for(const body of table.tBodies){
        const rows=[...body.rows];
        for(const row of rows)row.classList.remove('nz-circle-row','nz-circle-start','nz-circle-end');
        let group=[];
        for(const row of rows){
          const cells=[...row.cells];
          const labels=cells.map(cell=>normalizeLabel(cell.textContent));
          const starts=labels.some(label=>/^(?:#|رقم|الرقم)$/.test(label));
          if(starts){group=[row];continue;}
          if(!group.length)continue;
          group.push(row);
          if(labels.some(label=>/^إجراءات$/.test(label))){
            if(group.length>=5){
              group.forEach(item=>item.classList.add('nz-circle-row'));
              group[0].classList.add('nz-circle-start');
              group[group.length-1].classList.add('nz-circle-end');
              found=true;
            }
            group=[];
          }
        }
      }
      table.classList.toggle('nz-circle-groups',found);
    }
  }
  // Existing tabs remain the source of truth. Long-press drag is limited to
  // this bar and is cancelled for vertical gestures and interrupted touches.
  let planDrag=null, suppressPlanClickUntil=0;
  let lensFrame=0;
  function endPlanDrag(commit){
    const d=planDrag;if(!d)return;
    clearTimeout(d.timer);cancelAnimationFrame(d.frame);cancelAnimationFrame(d.edgeFrame);
    if(!commit&&d.wrapper)d.wrapper.scrollLeft=d.initialScroll;
    planDrag=null;
    d.bar.classList.remove('nz-plan-dragging');
    if(d.dragging){
      suppressPlanClickUntil=Date.now()+500;
      if(commit&&d.candidate&&d.candidate.isConnected&&!d.candidate.matches('.v-tab--disabled,[disabled],[aria-disabled="true"]'))d.candidate.click();
    }
    schedulePlanLens();
  }
  function positionDragLens(d){
    if(!d.bar.isConnected){endPlanDrag(false);return;}
    const contentRect=d.content.getBoundingClientRect();
    const view=d.bar.querySelector('.v-slide-group__wrapper')?.getBoundingClientRect()||d.bar.getBoundingClientRect();
    const x=Math.max(view.left+1,Math.min(view.right-1,d.x));
    let bestDistance=Infinity;
    d.candidate=null;
    for(const tab of d.content.querySelectorAll('.v-tab')){
      if(tab.matches('.v-tab--disabled,[disabled],[aria-disabled="true"]'))continue;
      const r=tab.getBoundingClientRect();
      if(r.width<=0)continue;
      const distance=Math.abs(r.left+r.width/2-x);
      if(distance<bestDistance){bestDistance=distance;d.candidate=tab;}
    }
    // Keep the lens width stable beneath the finger; resize after selection.
    const left=Math.max(0,Math.min(contentRect.width-d.width,x-contentRect.left-d.width/2));
    d.content.style.setProperty('--nz-lens-x',`${left}px`);
    d.content.style.setProperty('--nz-lens-width',`${d.width}px`);
    d.content.style.setProperty('--nz-lens-visible','1');
    const edge=x<view.left+28?-1:x>view.right-28?1:0;
    d.edgeDirection=edge;
    if(edge&&!d.edgeFrame){
      const tick=()=>{
        d.edgeFrame=0;if(planDrag!==d||!d.dragging||!d.edgeDirection)return;
        const wrapper=d.wrapper;if(!wrapper)return;
        const prior=wrapper.scrollLeft;wrapper.scrollBy(d.edgeDirection*3,0);
        if(wrapper.scrollLeft!==prior){positionDragLens(d);if(!d.edgeFrame)d.edgeFrame=requestAnimationFrame(tick);}
      };
      d.edgeFrame=requestAnimationFrame(tick);
    }

  }
  function queueDragLens(d){
    if(d.frame)return;
    d.frame=requestAnimationFrame(()=>{d.frame=0;if(planDrag===d&&d.dragging)positionDragLens(d);});
  }

  document.addEventListener('touchstart',event=>{
    if(planDrag||event.touches.length!==1||document.documentElement.dataset.nzDesktop==='true')return;
    const target=event.target.closest?.('.v-tabs.nz-liquid-planbar .v-tab');
    const bar=target?.closest('.v-tabs.nz-liquid-planbar');
    if(!bar||!target.matches('.v-tab--active,[aria-selected="true"]'))return;
    const content=bar.querySelector('.v-slide-group__content');if(!content)return;
    const wrapper=bar.querySelector('.v-slide-group__wrapper');const t=event.touches[0];const d={bar,content,wrapper,initialScroll:wrapper?.scrollLeft||0,id:t.identifier,startX:t.clientX,startY:t.clientY,x:t.clientX,width:target.getBoundingClientRect().width,ready:false,dragging:false,edgeFrame:0,edgeDirection:0,frame:0,candidate:null};
    planDrag=d;d.timer=setTimeout(()=>{if(planDrag===d)d.ready=true;},180);
  },{capture:true,passive:true});
  document.addEventListener('touchmove',event=>{
    const d=planDrag;if(!d)return;
    const t=[...event.touches].find(t=>t.identifier===d.id);if(!t){endPlanDrag(false);return;}
    const dx=t.clientX-d.startX,dy=t.clientY-d.startY;
    if(!d.dragging){
      if(Math.abs(dy)>8&&Math.abs(dy)>=Math.abs(dx)){endPlanDrag(false);return;}
      if(Math.abs(dx)>8&&!d.ready){endPlanDrag(false);return;}
      if(!d.ready||Math.abs(dx)<=8)return;
      d.dragging=true;d.bar.classList.add('nz-plan-dragging');
    }
    d.x=t.clientX;queueDragLens(d);
    if(event.cancelable)event.preventDefault();event.stopPropagation();
  },{capture:true,passive:false});
  document.addEventListener('touchend',event=>{
    const d=planDrag;if(!d||![...event.changedTouches].some(t=>t.identifier===d.id))return;
    if(d.dragging){const t=[...event.changedTouches].find(t=>t.identifier===d.id);d.x=t.clientX;positionDragLens(d);if(event.cancelable)event.preventDefault();event.stopPropagation();}
    endPlanDrag(true);
  },{capture:true,passive:false});
  document.addEventListener('touchcancel',()=>endPlanDrag(false),{capture:true,passive:true});
  document.addEventListener('click',event=>{
    if(event.isTrusted&&Date.now()<suppressPlanClickUntil&&event.target.closest?.('.v-tabs.nz-liquid-planbar')){event.preventDefault();event.stopPropagation();}
  },true);

  function updatePlanLens(){
    lensFrame=0;
    if(planDrag?.dragging)return;
    if(!/^\/educational-plans(?:\/|$)/.test(location.pathname)){
      document.querySelectorAll('.v-tabs.nz-liquid-planbar').forEach(bar=>bar.classList.remove('nz-liquid-planbar'));
      return;
    }
    for(const bar of document.querySelectorAll('.v-tabs:not(.epf-type-tabs)')){
      const content=bar.querySelector('.v-slide-group__content');
      if(!content)continue;
      const tabs=[...content.querySelectorAll('.v-tab')];
      const labels=tabs.map(t=>(t.textContent||'').replace(/\s+/g,' ').trim());
      const matches=labels.filter(t=>/^(?:عرض الخطط|قائمة الخطط|إضافة خطة|إضافة خطط|متابعة الخطط|إيقاف الخطط)$/.test(t)).length;
      if(matches<2){if(bar.classList.contains('nz-liquid-planbar'))bar.classList.remove('nz-liquid-planbar');continue;}
      const active=tabs.find(t=>t.classList.contains('v-tab--active')||t.getAttribute('aria-selected')==='true');
      if(!bar.classList.contains('nz-liquid-planbar'))bar.classList.add('nz-liquid-planbar');
      if(!active){content.style.setProperty('--nz-lens-visible','0');continue;}
      const a=active.getBoundingClientRect(), c=content.getBoundingClientRect();
      if(a.width<=0||c.width<=0){content.style.setProperty('--nz-lens-visible','0');continue;}
      content.style.setProperty('--nz-lens-x',`${Math.round((a.left-c.left)*100)/100}px`);
      content.style.setProperty('--nz-lens-width',`${Math.round(a.width*100)/100}px`);
      content.style.setProperty('--nz-lens-visible','1');
    }
  }
  function schedulePlanLens(){if(!lensFrame)lensFrame=requestAnimationFrame(updatePlanLens);}
  const lensObserver=new MutationObserver(records=>{
    if(records.some(record=>{
      const target=record.target.nodeType===1?record.target:record.target.parentElement;
      return target?.closest?.('.v-tabs') || [...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.('.v-tabs')||node.querySelector?.('.v-tabs')));
    }))schedulePlanLens();
  });
  lensObserver.observe(document.body||document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-selected']});
  window.addEventListener('resize',schedulePlanLens,{passive:true});
  window.addEventListener('pageshow',schedulePlanLens,{passive:true});
  window.addEventListener('popstate',schedulePlanLens,{passive:true});
  schedulePlanLens();
  let circleDecorationQueued=false;
  function scheduleCircleDecoration(){
    if(circleDecorationQueued)return;
    circleDecorationQueued=true;
    requestAnimationFrame(()=>{circleDecorationQueued=false;decorateCircleTables();});
  }
  decorateCircleTables();
  new MutationObserver(records=>{
    if(records.some(record=>{
      const target=record.target.nodeType===1?record.target:record.target.parentElement;
      return !!target?.closest?.('.v-data-table__wrapper,.v-tabs')||
        [...record.addedNodes].some(node=>node.nodeType===1&&
          (node.matches?.('.v-data-table__wrapper,table,.v-tabs')||node.querySelector?.('.v-data-table__wrapper table,.v-tabs')));
    }))scheduleCircleDecoration();
  }).observe(document.body||root,{childList:true,subtree:true});
  new MutationObserver(scheduleCircleDecoration).observe(document.documentElement,{attributes:true,attributeFilter:['data-nz-desktop']});
  window.addEventListener('resize',scheduleCircleDecoration,{passive:true});
})();
