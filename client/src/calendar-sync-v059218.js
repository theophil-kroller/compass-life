/** Local status and scheduling policy; no networking or credentials in markup. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const GOOGLE_REFRESH_MS=30*60*1000;
export const OUTLOOK_REFRESH_MS=15*60*1000;
export function calendarSource218({at,connected=false,busy=false,error=false,now=Date.now(),maxAge=24*60*60*1000}={}){
 const t=typeof at==='number'?at:Date.parse(at),known=Number.isFinite(t)&&t>0&&t<=now;
 const age=known?now-t:null;
 return {tone:busy?'neutral':error||!known||age>=maxAge?'warning':connected?'good':'neutral',label:busy?'Wird aktualisiert':error?'Aktualisierung fehlgeschlagen':!known?'Noch kein erfolgreicher Abgleich':age>=maxAge?'Stand veraltet':connected?'Aktuell':'Gespeicherter Stand',date:known?new Date(t).toLocaleString('de-AT'):'unbekannt'};
}
export function shouldRefreshCalendar218({unlocked,visible,online=true,authorized,busy,lastAttempt=0,now=Date.now(),interval=GOOGLE_REFRESH_MS}){return !!(unlocked&&visible&&online&&authorized&&!busy&&now-lastAttempt>=interval);}
export function normalizeBridge218(v){if(!v||typeof v.token!=='string'||! /^[A-Za-z0-9_-]{32,128}$/.test(v.token)||!Number.isInteger(v.port)||v.port<1024||v.port>65535)return null;return {token:v.token,port:v.port,back:Number.isInteger(v.back)&&v.back>=0&&v.back<=365?v.back:14,forward:Number.isInteger(v.forward)&&v.forward>=1&&v.forward<=730?v.forward:180,descriptions:v.descriptions===true};}
export function calendarSyncMarkup218(g,o,{googleAuthorized=false,outlookConfigured=false,system=false}={}){
 const row=(name,s,button)=>`<div class="cs218-row"><span class="cs218-dot cs218-${s.tone}" aria-hidden="true"></span><div><strong>${name}</strong><small>${esc(s.label)} · Stand: ${esc(s.date)}</small></div>${button}</div>`;
 return `<section class="work-card cs218" aria-label="Kalender-Synchronisierung"><strong>Kalender &amp; Synchronisierung</strong>${row('Google Kalender',g,`<button type="button" class="secondary-btn" data-action="${googleAuthorized?'calendar-refresh':'calendar-connect'}">${googleAuthorized?'Aktualisieren':'Google-Freigabe'}</button>`)}${row('Outlook Kalender',o,outlookConfigured?'<button type="button" class="secondary-btn" data-action="calendar218-outlook-now">Aktualisieren</button>':system?'<small>Bridge unten einrichten</small>':'<button type="button" class="secondary-btn" data-tab="system">Einrichten</button>')}<small>Google automatisch bei gültiger Freigabe und geöffneter App; ${googleAuthorized?'Freigabe aktiv.':'Google-Freigabe zur Aktualisierung nötig.'} Outlook lokal bei entsperrtem Compass. Gespeicherte Termine bleiben bei Fehlern erhalten.</small></section>`;
}
