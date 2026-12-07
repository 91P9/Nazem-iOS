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
