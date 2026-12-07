/** Device-local diagnostic status; no credentials, calendar entries or network in this view. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const emptyDiagnostics219=()=>({phase:'idle',reachable:null,auth:null,outlook:null,version:'',stores:null,duration:null,count:null,calendars:[],message:''});
export function bridgeFailure219(status,code='',name=''){
 if(status===403)return {reachable:true,auth:false,outlook:null,message:'Bridge antwortet, aber Schlüssel oder Website-Freigabe stimmen nicht.'};
 if(status===409)return {reachable:true,auth:true,outlook:null,message:'Outlook verarbeitet bereits eine Anfrage. Bitte nach deren Ende erneut versuchen.'};
 if(status===503)return {reachable:true,auth:true,outlook:code==='outlook_probe_failed'?false:null,message:code==='outlook_probe_failed'?'Outlook-Profil oder Standardkalender nicht zugänglich.':'Bridge erreichbar; Outlook-Kalenderabruf fehlgeschlagen (HTTP 503). Gespeicherte Termine bleiben erhalten.'};
 if(name==='AbortError')return {message:'Zeitüberschreitung. Outlook kann noch beschäftigt sein. Gespeicherte Termine bleiben erhalten.'};
 if(status)return {reachable:true,message:`Bridge antwortet mit HTTP ${status}.`};
 return {message:'Keine HTTP-Antwort: Bridge, Port oder Browser-Freigabe für lokales Netzwerk prüfen.'};
}
export function bridgeStatus219(d,configured,lastSync,now=Date.now()){
 if(!configured)return {label:'Nicht eingerichtet',tone:'neutral'};
 if(d.phase==='syncing')return {label:'Kalender werden synchronisiert …',tone:'busy'};
 if(d.phase==='testing')return {label:'Verbindung wird geprüft …',tone:'busy'};
 if(d.phase==='error')return {label:'Verbindungs- oder Abruffehler',tone:'error'};
 const t=Date.parse(lastSync),stale=!Number.isFinite(t)||now-t>=86400000||t>now;
 if(d.phase==='success'&&stale&&lastSync)return {label:'Kalenderstand veraltet',tone:'warning'};
 if(d.phase==='success')return {label:'Kalenderabgleich erfolgreich',tone:'good'};
 if(d.phase==='tested')return {label:d.outlook===true?(stale?'Bridge erreichbar · Kalenderstand prüfen':'Bridge und Outlook erreichbar'):'Bridge erreichbar · Outlook ungeprüft',tone:d.outlook===true?(stale?'warning':'good'):'neutral'};
 return {label:stale?'Kalenderstand prüfen · Verbindung ungeprüft':'Verbindung noch nicht geprüft',tone:stale?'warning':'neutral'};
}
export function bridgeDiagnosticsMarkup219(d,configured,lastSync){
 const s=bridgeStatus219(d,configured,lastSync),yn=x=>x===true?'Bestätigt':x===false?'Fehler':'Nicht geprüft',busy=['syncing','testing'].includes(d.phase);
 const row=(k,v)=>`<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`;
 return `<section class="ob219" aria-label="Outlook Bridge Diagnose" aria-busy="${busy}"><div class="ob219-head"><span class="cs218-dot cs218-${s.tone}"></span><strong>${esc(s.label)}</strong></div><div class="ob219-grid">${row('Lokale HTTP-Bridge',yn(d.reachable))}${row('Schlüssel / Origin',yn(d.auth))}${row('Outlook-Zugriff',yn(d.outlook))}${row('Bridge-Version',d.version||'–')}${row('Datenspeicher',d.stores??'–')}${row('Kalender des letzten Abrufs',d.count??'–')}${row('Letzte erfolgreiche Abrufdauer',Number.isFinite(d.duration)?`${d.duration.toLocaleString('de-AT')} s`:'–')}</div>${d.calendars.length?`<p>Kalender: ${d.calendars.map(c=>esc(c.name)).join(' · ')}</p>`:''}<p role="status">${esc(d.message||'Die Diagnose prüft die lokale Bridge; Windows-Autostart ist im Browser nicht überprüfbar.')}</p><small>Automatisch alle 15 Minuten bei sichtbarem, entsperrtem Compass und erreichbarer Bridge.</small></section>`;
}
export function snapshotDiagnostics219(data,elapsed){
 const calendars=Array.isArray(data.calendars)?data.calendars.filter(c=>c&&typeof c.name==='string').slice(0,100).map(c=>({name:c.name.slice(0,120)})):[];
 return {phase:'success',reachable:true,auth:true,outlook:true,duration:Number.isFinite(elapsed)?Math.round(elapsed*10)/10:null,count:Array.isArray(data.calendars)?calendars.length:null,calendars,message:'Kalender erfolgreich übernommen.'};
}
