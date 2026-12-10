/** 0.5.91.59 · Presentational helpers; no side effects or network reads. */
export function overdueTask59(task,today){
 return Boolean(task&&!task.completed&&!task.archived&&typeof task.dueDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)&&task.dueDate<today);
}
export function todayTopToolbar59(collapsed,status={},calendarIcons='',planningNotice=''){
 return `<div class="prep228-toolbar"><button type="button" class="today59-top-toggle" data-action="today59-top-toggle" aria-expanded="${!collapsed}" aria-controls="today59-top-content"><span class="today59-top-title">📌 <strong>Hinweise &amp; Vorbereitung</strong><small>Kalender · Lehre · Familie · Mensa</small><span class="prep226-status" data-prep226-status data-priority="${status.urgent?'high':'normal'}"${status.count?'':' hidden'}>${String(status.text||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</span>${status.teaching?`<span class="mobile50-teaching-count">${Number(status.teaching)} Lehrvorbereitungen prüfen</span>`:''}${status.birthdays?`<span class="mobile50-teaching-count">${status.birthdaysToday?Number(status.birthdaysToday)+' heute · ':''}${Number(status.birthdays)} ${status.birthdays===1?'Geburtstag':'Geburtstage'}</span>`:''}</span><span class="today59-top-action">${collapsed?'Einblenden ▾':'Ausblenden ▴'}</span></button>${calendarIcons}${planningNotice}</div>`;
}
