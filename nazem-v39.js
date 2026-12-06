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
/* A genuinely horizontal strip, without scrolling the whole page vertically. */
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs .v-slide-group__wrapper {
  overflow-x:auto!important; overflow-y:hidden!important;
  touch-action:pan-x pan-y!important; -webkit-overflow-scrolling:touch;
  scroll-behavior:auto!important; scrollbar-width:none; overscroll-behavior-x:contain;
}
html.nz-v2 .v-tabs .v-slide-group__wrapper::-webkit-scrollbar {display:none;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs .v-slide-group__content {
  display:flex!important; flex-wrap:nowrap!important; width:max-content!important;
  min-width:max-content!important; transform:none!important;
  transition:none!important; animation:none!important;
}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs .v-tab {
  flex:0 0 auto!important; max-width:none!important; min-width:max-content!important;
  min-height:46px; padding:9px 15px!important; white-space:nowrap!important;
  transition:none!important; animation:none!important;
  overflow:visible!important; text-overflow:clip!important;
  font-size:.9375rem!important; letter-spacing:0!important;
}
html.nz-v2 .v-tabs .v-tab :is(.v-btn__content,span) {white-space:nowrap!important;}
html.nz-v2:not([data-nz-desktop="true"]) .v-tabs :is(.v-slide-group__prev,.v-slide-group__next) {
  flex:none!important; width:28px!important;
}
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
  // Keep the active tab inside its own strip. Never call scrollIntoView:
  // that method also moves the document and loses the student's scroll spot.
  document.addEventListener('click', event => {
    const tab=event.target?.closest?.('.v-tabs .v-tab');
    if(!tab) return;
    requestAnimationFrame(() => {
      const strip=tab.closest('.v-slide-group__wrapper');
      if(!strip || !tab.isConnected)return;
      const a=tab.getBoundingClientRect(), b=strip.getBoundingClientRect();
      let distance=0;
      if(a.left<b.left+8)distance=a.left-b.left-18;
      else if(a.right>b.right-8)distance=a.right-b.right+18;
      if(distance && typeof strip.scrollBy==='function')strip.scrollBy({
        left:distance,
        behavior:'auto'
      });
    });
  },true);
})();

