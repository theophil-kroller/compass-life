/** Meeting notes are private journal data; only explicit follow-ups become GTD tasks. */
import {validLocalTask,nextActions} from './tasks.js';
import {isUko228} from './contextual-productivity-v059228.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=(v,n)=>typeof v==='string'&&v.length<=n;
const stampOK=v=>str(v,40)&&Number.isFinite(Date.parse(v));
const keyOK=k=>str(k,650)&&/^(g:|o:|manual:).+/.test(k);
const uuidOK=k=>typeof k==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k);
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d));
const statuses=['open','discussed','carried','next','waiting','returned','removed'];
const categories=['Allgemein','Forschung','Lehre','Verwaltung','Beziehungsdynamiken','Privat'];
const statusLabel={open:'Offen',discussed:'Besprochen',carried:'Übertragen',next:'Next Action erstellt',waiting:'Waiting For erstellt',returned:'Zur Aufgabe zurückgegeben',removed:'Entfernt'};
const metaOK=m=>m&&keyOK(m.key)&&str(m.title,250)&&dayOK(m.day)&&stampOK(m.start)&&stampOK(m.updatedAt)&&(m.series===''||keyOK(m.series));
const pointOK=p=>p&&uuidOK(p.id)&&str(p.title,180)&&p.title.trim()&&str(p.note,2550)&&str(p.decision,1000)&&statuses.includes(p.status)&&stampOK(p.updatedAt)&&(!p.taskId||uuidOK(p.taskId))&&(!p.followupId||uuidOK(p.followupId));
const newer=(a,b)=>!a?b:!b?a:Date.parse(a.updatedAt)>Date.parse(b.updatedAt)?a:Date.parse(a.updatedAt)<Date.parse(b.updatedAt)?b:JSON.stringify(a)>=JSON.stringify(b)?a:b;
const nextStamp=(old,now)=>new Date(Math.max(+now,old?Date.parse(old.updatedAt)+1:0)).toISOString();
const raw=s=>s?.timeJournal?.meetings46||{};
export function mergeMeetings46(a,b){
 const out={};for(const k of [...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].sort()){
  if(!keyOK(k))continue;const x=a?.[k],y=b?.[k],meta=newer(metaOK(x?.meta)&&x.meta.key===k?x.meta:null,metaOK(y?.meta)&&y.meta.key===k?y.meta:null);if(!meta)continue;
  const points={};for(const id of [...new Set([...Object.keys(x?.points||{}),...Object.keys(y?.points||{})])].sort()){
   if(!uuidOK(id))continue;const p=x?.points?.[id],q=y?.points?.[id],v=newer(pointOK(p)&&p.id===id?p:null,pointOK(q)&&q.id===id?q:null);if(v)points[id]=v;
  }out[k]={meta,points};
 }return out;
}
export function meetingKey46(e){if(!e||e.status==='cancelled'||isUko228(e)||!str(e.id,600)||!e.id)return '';return (e.source==='outlook_local'?'o:':'g:')+e.id;}
export function meetingMeta46(e,day,now=new Date()){
 const key=meetingKey46(e),start=e?.start?.dateTime||e?.start?.date;
 if(!key||!dayOK(day)||!stampOK(start))throw Error('Kalendertermin nicht verfügbar.');
 const series=e.source==='outlook_local'&&e.series_id?'o:'+e.series_id:e.recurringEventId?'g:'+e.recurringEventId:'';
 return {key,title:String(e.summary||'Termin').slice(0,250),day,start:new Date(start).toISOString(),series:keyOK(series)?series:'',updatedAt:now.toISOString()};
}
const rows=s=>Object.values(raw(s)).filter(r=>metaOK(r?.meta));
const pointRows=r=>Object.values(r?.points||{}).filter(pointOK).filter(p=>p.status!=='removed');
export function meetingCount46(s,e){return pointRows(raw(s)[meetingKey46(e)]).filter(p=>p.status==='open').length;}
export function meetingModel46(s,e,day,now=new Date()){
 const live=meetingMeta46(e,day,now),record=raw(s)[live.key],meta={...live,series:record?.meta?.series??live.series};
 const previous=rows(s).filter(r=>r.meta.key!==meta.key&&Date.parse(r.meta.start)<Date.parse(meta.start)).sort((a,b)=>Date.parse(b.meta.start)-Date.parse(a.meta.start));
 const same=meta.series?previous.filter(r=>r.meta.series===meta.series):[],seen=new Set(Object.keys(record?.points||{})),carry=[];
 for(const r of same){for(const p of Object.values(r.points||{}).filter(pointOK)){if(seen.has(p.id))continue;seen.add(p.id);if(p.status==='open')carry.push({source:r.meta.key,day:r.meta.day,point:p});}}
 const seriesOptions=[...new Map(previous.map(r=>[r.meta.series||'manual:'+r.meta.key,r])).entries()].map(([key,r])=>({key,label:r.meta.title+' · '+r.meta.day}));
 return {meta,points:pointRows(record).sort((a,b)=>Number(a.status!=='open')-Number(b.status!=='open')||a.title.localeCompare(b.title,'de')),carry,seriesOptions,active:!!record};
}
function ensure(s,meta,now){s.timeJournal??={entries:[],overrides:{}};s.timeJournal.meetings46??={};const old=raw(s)[meta.key];if(old){if(old.meta.title!==meta.title||old.meta.day!==meta.day||old.meta.start!==meta.start)old.meta={...meta,updatedAt:nextStamp(old.meta,now)};return old;}return raw(s)[meta.key]={meta:{...meta,updatedAt:now.toISOString()},points:{}};}
const text=(v,n,required=false)=>{const t=String(v??'').trim();if(t.length>n||required&&!t)throw Error('Bitte Textlänge prüfen.');return t;};
function editable(s,m,id){const p=raw(s)[m.meta.key]?.points?.[id];if(!pointOK(p)||!['open','discussed'].includes(p.status))throw Error('Gesprächspunkt nicht mehr bearbeitbar.');return p;}
export function meetingCommand46(s,e,day,input,{now=new Date(),uuid=()=>crypto.randomUUID(),available=nextActions(s,day)}={}){
 const m=meetingModel46(s,e,day,now),op=input.op;let p,r;
 if(op==='series'){
  const series=String(input.series||'');if(series!==''&&series!==m.meta.series&&series!=='manual:'+m.meta.key&&!m.seriesOptions.some(x=>x.key===series))throw Error('Serie nicht verfügbar.');
  // Assign an older one-off meeting to the same manually selected series as well.
  const prior=series.startsWith('manual:')?raw(s)[series.slice(7)]:null;
  if(prior&&!prior.meta.series)prior.meta={...prior.meta,series,updatedAt:nextStamp(prior.meta,now)};
  r=ensure(s,m.meta,now);r.meta={...m.meta,series,updatedAt:nextStamp(r.meta,now)};return;
 }
 if(op==='add'||op==='link'){
  const t=op==='link'?available.find(t=>t.id===input.taskId):null;
  if(op==='link'&&(!t||s.taskConflicts?.[t.id]||m.points.some(p=>p.taskId===t.id&&['open','discussed'].includes(p.status))))throw Error('Aufgabe nicht verfügbar oder bereits verknüpft.');
  const id=uuid();p={id,title:text(t?.title??input.title,180,true),note:text(input.note,2550),decision:'',status:'open',taskId:t?.id||null,followupId:null,updatedAt:now.toISOString()};
  if(!pointOK(p)||raw(s)[m.meta.key]?.points?.[id])throw Error('Gesprächspunkt ungültig.');ensure(s,m.meta,now).points[id]=p;return p;
 }
 if(op==='carry'){
  const c=m.carry.find(c=>c.source===input.source&&c.point.id===input.id);if(!c)throw Error('Punkt wurde bereits übernommen oder ist nicht verfügbar.');
  const source=raw(s)[c.source],old=c.point;
  p={...old,status:'open',updatedAt:nextStamp(old,now)};
  ensure(s,m.meta,now).points[p.id]=p;source.points[p.id]={...old,status:'carried',updatedAt:p.updatedAt};return p;
 }
 const old=editable(s,m,input.id);if(input.revision&&input.revision!==old.updatedAt)throw Error('Gesprächspunkt wurde zwischenzeitlich geändert. Bitte neu öffnen.');r=ensure(s,m.meta,now);
 if(op==='toggle'){r.points[old.id]={...old,status:old.status==='open'?'discussed':'open',updatedAt:nextStamp(old,now)};return;}
 if(op==='remove'){r.points[old.id]={...old,status:'removed',updatedAt:nextStamp(old,now)};return;}
 if(!['save','next','waiting','return'].includes(op))throw Error('Unbekannte Agenda-Aktion.');
 p={...old,title:text(input.title,180,true),note:text(input.note,2550),decision:text(input.decision,1000),status:input.discussed==='on'?'discussed':'open',updatedAt:nextStamp(old,now)};
 if(op==='return'){
  const t=s.tasks?.[old.taskId];if(!t||t.archived||t.completed||s.taskConflicts?.[t.id])throw Error('Verknüpfte Aufgabe nicht mehr offen.');p.status='returned';
 }else if(op==='next'||op==='waiting'){
  const title=text(input.followup,180,true),category=String(input.category||'Allgemein');if(!categories.includes(category))throw Error('Bereich prüfen.');
  // Deterministic ID avoids duplicate follow-ups when two devices act on the same point.
  const id=old.id,existing=s.tasks?.[id];if(existing)throw Error('Für diesen Punkt existiert bereits eine Folgeaufgabe. Bitte Aufgabenabgleich prüfen.');
  const t={id,title,note:'',category,workflow:op==='waiting'?'waiting':'next',plannedDate:null,dueDate:null,flagged:false,projectId:null,tags:['meeting'],contextTags:[],completed:false,archived:false,updatedAt:now.toISOString()};
  if(!validLocalTask(t))throw Error('Folgeaufgabe ungültig.');s.tasks??={};s.taskPending??={};s.tasks[id]=t;s.taskPending[id]=true;p.followupId=id;p.status=op;
 }
 r.points[p.id]=p;return p;
}
const option=(value,label,selected=false)=>`<option value="${esc(value)}"${selected?' selected':''}>${esc(label)}</option>`;
const form=(op,body,id='')=>`<form id="mi46-${op}${id?'-'+esc(id):''}" data-mi46-form="${op}" data-id="${esc(id||op)}">${body}</form>`;
function pointMarkup(p,s){const t=s.tasks?.[p.taskId],follow=s.tasks?.[p.followupId],editable=['open','discussed'].includes(p.status);return `<article class="mi46-point${p.status==='open'?'':' mi46-done'}">${editable?form('toggle',`<input type="hidden" name="revision" value="${esc(p.updatedAt)}"><button type="submit" class="mi46-toggle" aria-label="${p.status==='open'?'Als besprochen abhaken':'Wieder öffnen'}: ${esc(p.title)}" aria-pressed="${p.status==='discussed'}">${p.status==='discussed'?'✓':'○'}</button>`,p.id):''}<details><summary><strong>${esc(p.title)}</strong><small>${esc(statusLabel[p.status])}${p.taskId?' · GTD':''}</small></summary>${p.taskId?`<small>Verknüpfte Aufgabe: ${esc(t?.title||'nicht auf diesem Gerät verfügbar')}${t?.completed?' · erledigt':''}. Gesprächsstatus ändert die Aufgabe nicht.</small>`:''}${editable?form('point',`<input type="hidden" name="revision" value="${esc(p.updatedAt)}"><label>Titel<input name="title" maxlength="180" required value="${esc(p.title)}"></label><label>Gesprächsnotiz<textarea name="note" rows="3" maxlength="2550">${esc(p.note)}</textarea></label><label>Entscheidung / Ergebnis<textarea name="decision" rows="2" maxlength="1000">${esc(p.decision)}</textarea></label><label class="mi46-check"><input type="checkbox" name="discussed" ${p.status==='discussed'?'checked':''}> Besprochen</label><div class="mi46-actions"><button class="secondary-btn" type="submit" name="op" value="save">Speichern</button>${t&&!t.completed&&!t.archived?'<button class="secondary-btn" type="submit" name="op" value="return">Zur Aufgabe zurück</button>':''}<button class="text-link" type="submit" name="op" value="remove" formnovalidate>Entfernen</button></div><details><summary>Follow-up erstellen</summary><label>Konkrete nächste Aktion / erwartete Rückmeldung<input name="followup" maxlength="180" placeholder="Was ist als Nächstes zu tun?"></label><label>Bereich<select name="category">${categories.map(c=>option(c,c==='Allgemein'?'Ohne Bereich':c==='Beziehungsdynamiken'?'Counseling':c,t?.category===c)).join('')}</select></label><div class="mi46-actions"><button type="submit" class="secondary-btn" name="op" value="next">Next Action</button><button type="submit" class="secondary-btn" name="op" value="waiting">Waiting For</button></div><small>Nur der eingegebene Follow-up-Titel wird als Aufgabe gespeichert; Gesprächsnotizen bleiben im Journal.</small></details>`,p.id):`<div class="mi46-note">${esc(p.note)}</div><div class="mi46-note">${p.decision?'Entscheidung: '+esc(p.decision):''}</div>${p.followupId?`<small>Folgeaufgabe: ${esc(follow?.title||'nicht auf diesem Gerät verfügbar')}${follow?.completed?' · erledigt':''}</small>`:''}`}</details></article>`;}
export function meetingMarkup46(s,e,day,{available=nextActions(s,day),suggestions=[]}={}){
 const m=meetingModel46(s,e,day),linked=new Set(m.points.filter(p=>['open','discussed'].includes(p.status)).map(p=>p.taskId)),tasks=available.filter(t=>uuidOK(t.id)&&!linked.has(t.id)&&!s.taskConflicts?.[t.id]);
 const suggested=new Set(suggestions.map(t=>t.id)),otherSuggestions=suggestions.filter(t=>!tasks.some(x=>x.id===t.id)&&!linked.has(t.id));tasks.sort((a,b)=>Number(suggested.has(b.id))-Number(suggested.has(a.id)));
 return `<section class="mi46" aria-label="Meeting-Agenda"><div class="work-heading"><span>Gesprächsagenda</span><small>${m.points.filter(p=>p.status==='open').length} offen · ${m.points.filter(p=>p.status==='discussed').length} besprochen</small></div><p class="muted-line">${m.meta.series?'Terminserie · offene Punkte früherer Termine werden angeboten.':'Einzeltermin · offene Punkte bleiben hier, bis du sie überträgst oder als Aufgabe weiterführst.'}</p>${m.carry.length?`<div class="mi46-carry"><strong>Offene Punkte aus früheren Treffen</strong>${m.carry.map(c=>form('carry',`<input type="hidden" name="source" value="${esc(c.source)}"><span>${esc(c.day)} · ${esc(c.point.title)}</span><button type="submit" class="secondary-btn">Übernehmen</button>`,c.point.id)).join('')}</div>`:''}${m.points.map(p=>pointMarkup(p,s)).join('')}${form('add',`<label>Neuer Gesprächspunkt<input name="title" maxlength="180" required placeholder="Was möchte ich besprechen?"></label><button type="submit" class="secondary-btn">+ Hinzufügen</button>`)}<details><summary>Next Action verknüpfen${tasks.length?' · '+tasks.length:''}</summary>${tasks.length?form('link',`<label>Aufgabe<select name="taskId" required>${option('','Aufgabe auswählen …')}${tasks.map(t=>option(t.id,(suggested.has(t.id)?'★ ':'')+t.title)).join('')}</select></label><button type="submit" class="secondary-btn">Verknüpfen</button><small>★ = passender bisheriger Tag. Keine automatische Zuordnung.</small>`):'<small>Keine weiteren verfügbaren Next Actions.</small>'}${otherSuggestions.length?`<details><summary>Weitere bisherige Tag-Treffer · ${otherSuggestions.length}</summary>${otherSuggestions.map(t=>`<div class="mi46-note">${esc(t.title)}</div>`).join('')}<small>Nur Hinweise; Inbox- oder zurückgestellte Einträge bleiben unverändert.</small></details>`:''}</details><details><summary>Terminserie zuordnen</summary>${form('series',`<label>Serie<select name="series">${option('','Einzeltermin',!m.meta.series)}${m.meta.series?option(m.meta.series,'Aktuelle Serie',true):''}${m.meta.series!=='manual:'+m.meta.key?option('manual:'+m.meta.key,'Neue Serie mit diesem Termin'):''}${m.seriesOptions.filter(x=>x.key!==m.meta.series).map(x=>option(x.key,x.label)).join('')}</select></label><button type="submit" class="secondary-btn">Zuordnung speichern</button>`)}<small>Nur Compass-interne Zuordnung. Kein Kalendertermin wird geändert.</small></details></section>`;
}
export function meetingHistory46(s){return rows(s).sort((a,b)=>Date.parse(b.meta.start)-Date.parse(a.meta.start)).filter(r=>pointRows(r).length);}
export function meetingHistoryMarkup46(s){const history=meetingHistory46(s);return `<button type="button" class="text-link mi46-history-open" data-mi46-history-open>⌕ Besprechungsverlauf · ${history.length}</button><dialog id="mi46-history" class="mi46-history" aria-labelledby="mi46-history-title"><div class="mi46-history-head"><h2 id="mi46-history-title">Besprechungsverlauf</h2><button type="button" class="secondary-btn" data-mi46-close aria-label="Schließen">×</button></div><input type="search" data-mi46-search placeholder="Termin, Datum, Notiz, Entscheidung …" aria-label="Besprechungsverlauf durchsuchen"><small data-mi46-count>${history.length} Besprechungen</small><div class="mi46-history-list">${history.map(r=>`<article data-mi46-history-row><strong>${esc(r.meta.title)}</strong><small>${esc(r.meta.day)}</small>${pointRows(r).map(p=>`<div class="mi46-history-point"><b>${esc(p.title)}</b><small>${esc(statusLabel[p.status])}</small><div class="mi46-note">${esc(p.note)}</div>${p.decision?`<div class="mi46-note">Entscheidung: ${esc(p.decision)}</div>`:''}</div>`).join('')}</article>`).join('')}</div><small>UKO hat weiterhin seinen eigenen Verlauf. Gespeicherte Notizen bleiben auch ohne Kalendertermin verfügbar.</small></dialog>`;}
export function bindMeetingHistory46(root){const d=root.querySelector('#mi46-history'),b=root.querySelector('[data-mi46-history-open]');if(!d||!b)return;const q=d.querySelector('[data-mi46-search]');b.onclick=()=>{if(!d.open)d.showModal();q.focus();};d.querySelector('[data-mi46-close]').onclick=()=>d.close();q.oninput=()=>{let n=0;for(const row of d.querySelectorAll('[data-mi46-history-row]')){row.hidden=!row.textContent.toLocaleLowerCase('de').includes(q.value.trim().toLocaleLowerCase('de'));if(!row.hidden)n++;}d.querySelector('[data-mi46-count]').textContent=n+' Besprechungen';};d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();d.close();}});d.addEventListener('close',()=>b.focus());}
export function meetingHistoryView46(root){const d=root.querySelector('#mi46-history[open]');return d?{q:d.querySelector('[data-mi46-search]').value,scroll:d.querySelector('.mi46-history-list').scrollTop}:null;}
export function restoreMeetingHistory46(root,v){const d=root.querySelector('#mi46-history');if(!v||!d)return;d.showModal();const q=d.querySelector('[data-mi46-search]');q.value=v.q;q.dispatchEvent(new Event('input'));d.querySelector('.mi46-history-list').scrollTop=v.scroll;q.focus({preventScroll:true});}
