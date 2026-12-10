/** Read-only weekly balance. Themes, current plan and recorded time are separate ledgers. */
import {dayPlanBlocks} from './daily-planning-v48.js';
import {nextActionArea235,projectArea240,NEXT_ACTION_AREAS_235} from './next-action-organization-v059235.js';
import {config42,monday42} from './dissertation-first-v059242.js';
import {dayThemes44,enabled44} from './time-theming-v059244.js';
const M=60000,DAY=86400000;
const areas=NEXT_ACTION_AREAS_235.map(x=>x.id);
const totals=()=>Object.fromEntries(areas.map(a=>[a,0]));
const shift=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*DAY).toISOString().slice(0,10);
const validDay=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;
const norm=v=>String(v??'').normalize('NFKC').trim().toLocaleLowerCase('de');
const privateJournal=new Set(['family','leisure','health','personal']);
const privateActivity=new Set(['Erholung','Freizeit','Soziales']);
const typeArea={Forschung:'research',Lehre:'teaching',Lehrvorbereitung:'teaching',Pruefungskorrektur:'teaching',Pruefungserstellung:'teaching',Pruefungen:'teaching',Verwaltung:'admin',Beziehungsdynamiken:'counseling',Familie:'private'};
const phd=/\b(?:dissertation|doktorat|phd|doctoral|promotion)\b/iu;
const terms={research:/\b(?:forschung|research|dissertation|doktorat|phd|doctoral|promotion|literaturreview|literaturrecherche|publikation)\b/iu,teaching:/\b(?:lehre|teaching|lehrvorbereitung|prüfungskorrektur|pruefungskorrektur|prüfungserstellung|pruefungserstellung|prüfungen|pruefungen)\b/iu,admin:/\b(?:verwaltung|administration)\b/iu,counseling:/\b(?:counseling|counselling|beziehungsdynamiken|psychosoziale beratung)\b/iu,private:/\b(?:privat|familie)\b/iu};
function projectMatch(state,name){const key=norm(name);if(!key)return null;const p=Object.values(state?.projects||{}).filter(p=>p?.id&&norm(p.title)===key);return p.length===1?p[0]:null;}
function journalClass(state,e,ids){
 if(privateJournal.has(e.category))return {area:'private',dis:false};
 if(!['work','project'].includes(e.category))return {area:'general',dis:false};
 const p=projectMatch(state,e.project),text=`${e.project||''} ${e.title||''}`;
 const byProject=p?projectArea240(p.id,state):'general';
 const tags=Object.keys(terms).filter(k=>terms[k].test(text));
 const isPhd=ids.has(p?.id)||phd.test(text);
 const found=new Set([...tags,...(byProject!=='general'?[byProject]:[]),...(isPhd?['research']:[])]);
 const area=found.size===1?[...found][0]:found.size>1?'general':e.category==='project'?'private':'general';
 return {area,dis:area==='research'&&isPhd};
}
function activityClass(state,a,ids){
 if(privateActivity.has(a.category))return {area:'private',dis:false};
 if(a.category!=='Arbeit')return {area:'general',dis:false};
 const direct=Object.hasOwn(typeArea,a.activityType)?typeArea[a.activityType]:null;
 const inherited=projectArea240(a.projectId,state);
 const isPhd=ids.has(a.projectId)||phd.test(a.title||'');
 // Explicit activity type wins; generic meetings/continuing education need a project.
 const area=direct||(inherited!=='general'?inherited:isPhd?'research':'general');
 return {area,dis:area==='research'&&isPhd};
}
function journalRows(state){
 const rows=new Map();
 for(const [list,category] of [[state?.quickWorktime?.sessions,'work'],[state?.timeJournal?.entries,'other']])for(const e of Array.isArray(list)?list:[]){
  if(!e?.id)continue;const old=rows.get(e.id);
  if(!old||String(e.updatedAt||e.end||'')>=String(old.updatedAt||old.end||''))rows.set(e.id,{...e,category:e.category||category});
 }
 return [...rows.values()].map(e=>({...e,...state?.timeJournal?.overrides?.[e.id]})).filter(e=>!e.deleted);
}
// Sweep intervals, counting each minute once. General work can be refined by a specific record;
// incompatible explicit areas are kept unassigned, never arbitrarily attributed to research.
function ledger(rows,from,to,{refine=false}={}){
 const sums=totals(),edges=new Map(),active=new Map();let total=0,dissertation=0,conflict=0,overlap=0;
 function edge(t,i,r){if(!edges.has(t))edges.set(t,[]);edges.get(t).push([i,r]);}
 rows.forEach((r,i)=>{const a=Math.max(from,r.start),b=Math.min(to,r.end);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)return;edge(a,i,r);edge(b,i,null);});
 let prev=from;
 for(const [t,changes] of [...edges].sort((a,b)=>a[0]-b[0])){
  if(active.size&&t>prev){const n=(t-prev)/M,values=[...active.values()],all=new Set(values.map(r=>r.area));if(refine&&all.size>1)all.delete('general');const ambiguous=all.size>1,area=ambiguous?'general':[...all][0];sums[area]+=n;total+=n;if(values.length>1)overlap+=n;if(ambiguous)conflict+=n;if(area==='research'&&values.some(r=>r.dis))dissertation+=n;}
  for(const [i,r] of changes){if(r)active.set(i,r);else active.delete(i);}prev=t;
 }
 return {sums,total,dissertation,conflict,overlap};
}
export function lifeBalance48(state,anchor,{now=new Date(),activities=[],watchStatus='unavailable',dissertationIds=new Set()}={}){
 if(!validDay(anchor)||!Number.isFinite(+now))throw Error('Ungültiger Wochenzeitraum.');
 const start=monday42(anchor),days=Array.from({length:7},(_,i)=>shift(start,i)),end=days[6],from=+new Date(start+'T00:00:00'),to=+new Date(shift(start,7)+'T00:00:00'),until=Math.min(+now,to);
 const planned=dayPlanBlocks(state).filter(b=>days.includes(b.day)).map(b=>{const task=state?.tasks?.[b.taskId],dis=!!task&&dissertationIds.has(task.projectId);return {start:b.start,end:b.end,area:dis?'research':nextActionArea235(task,state),dis};});
 const actual=[];
 for(const e of journalRows(state)){const a=Date.parse(e.start),b=Date.parse(e.end);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||b-a>48*60*M||b>+now)continue;actual.push({start:a,end:b,...journalClass(state,e,dissertationIds)});}
 for(const a of activities){if(!a||a.deleted||a.finalized===false||!Number.isFinite(a.durationMinutes)||a.durationMinutes<=0||a.durationMinutes>1440)continue;const s=Date.parse(a.startedAt),e=s+a.durationMinutes*M;if(!Number.isFinite(s)||e>+now)continue;actual.push({start:s,end:e,...activityClass(state,a,dissertationIds)});}
 const plan=ledger(planned,from,to),recorded=ledger(actual,from,until,{refine:true}),themes=totals();let dissertationTheme=0,flex=0;
 for(const day of days)for(const z of dayThemes44(state,day)){const n=z.end-z.start;if(z.theme==='dissertation'){themes.research+=n;dissertationTheme+=n;}else if(z.theme==='flex')flex+=n;else if(areas.includes(z.theme))themes[z.theme]+=n;}
 return {start,end,days,plan,recorded,themes,dissertationTheme,flex,themeEnabled:enabled44(state),projectSelected:dissertationIds.size>0,watchStatus,future:+now<from,current:+now>=from&&+now<to,target:config42(state).target*60,reserved:config42(state).reserved*60};
}
const fmt=n=>`${(n/60).toLocaleString('de-AT',{maximumFractionDigits:2})} h`;
const date=d=>`${d.slice(8)}.${d.slice(5,7)}.${d.slice(0,4)}`;
const bar=(n,max,kind)=>`<span class="lb48-rail" aria-hidden="true"><i class="lb48-${kind}" style="width:${Math.max(0,Math.min(100,n/max*100)).toFixed(2)}%"></i></span>`;
export function lifeBalanceBody48(m){
 const max=Math.max(60,...Object.values(m.plan.sums),...Object.values(m.recorded.sums));
 const rows=NEXT_ACTION_AREAS_235.map(a=>{const p=m.plan.sums[a.id],r=m.recorded.sums[a.id];return `<tr><th scope="row">${a.label}</th><td>${fmt(p)}${bar(p,max,'plan')}</td><td>${m.future?'–':fmt(r)+bar(r,max,'actual')}</td></tr>`;}).join('');
 const status=m.watchStatus==='complete'?'Garmin-Historie abgerufen':m.watchStatus==='recent'?'Garmin: nur zuletzt abgerufene Sessions':'Garmin-Daten nicht bestätigt';
 return `<p class="lb48-period">${date(m.start)} – ${date(m.end)} · ${m.future?'Zukünftige Woche':m.current?'Laufende Woche · Ist bis jetzt':'Vergangene Woche'}</p><div class="lb48-metrics"><div><small>Aufgabenblöcke · Soll</small><strong>${fmt(m.plan.total)}</strong></div><div><small>Dokumentiert · Ist</small><strong>${m.future?'–':fmt(m.recorded.total)}</strong></div></div><table class="lb48-table"><thead><tr><th>Bereich</th><th>Soll</th><th>Ist</th></tr></thead><tbody>${rows}</tbody></table><div class="lb48-phd"><strong>Davon Dissertation</strong><small>Geplant ${fmt(m.plan.dissertation)} / ${fmt(m.reserved)} Budget · dokumentiert ${m.future?'–':fmt(m.recorded.dissertation)+' / '+fmt(m.target)+' Ziel'}</small>${m.projectSelected?'':'<small>Dissertationsprojekt noch nicht zugeordnet. Nur ausdrücklich bezeichnete Ist-Einträge können als Dissertation erkannt werden.</small>'}</div>${m.themeEnabled?`<div class="lb48-themes"><strong>Ideal Week · Themenzeit (brutto)</strong><div>${NEXT_ACTION_AREAS_235.filter(a=>a.id!=='general').map(a=>`<span>${a.label} <b>${fmt(m.themes[a.id])}</b></span>`).join('')}<span>Flexibel <b>${fmt(m.flex)}</b></span></div><small>Davon Dissertation ${fmt(m.dissertationTheme)}. Privatfenster können ganze Nächte/Wochenenden enthalten. Keine zusätzliche Arbeitskapazität.</small></div>`:'<small>Ideal Week nicht aktiv. Themenzeit wird nicht unterstellt.</small>'}${m.plan.conflict||m.recorded.conflict?`<p class="lb48-note">Widersprüchliche Zuordnungen: Soll ${fmt(m.plan.conflict)}, Ist ${fmt(m.recorded.conflict)}. In „Ohne Bereich“ enthalten.</p>`:''}<small>${status} · ${m.recorded.overlap?fmt(m.recorded.overlap)+' überlappende Ist-Zeit nur einmal gezählt. ':''}Fehlende Erfassung ist keine fehlende Arbeit.</small><small>Soll = aktuell vorhandene Compass-Blöcke (auch erledigte), keine historischen Soll-Snapshots und keine fixen Kalendertermine. Ist = abgeschlossene Zeitjournal- und Aktivitätsintervalle, nicht Kalender oder abgehakte Aufgaben. Allgemeine Arbeitszeit bleibt ohne Bereich, wenn nicht genauer zugeordnet. Private Aktivitäten umfassen auch Gesundheit und Freizeit. Dissertation ist Teil der Forschung. Keine Aussage über freie oder gesamte Lebenszeit.</small>`;
}
export function lifeBalancePanel48(m,{open=false}={}){return `<section class="lb48-panel" aria-label="Weekly Life Balance"><div class="lb48-head"><strong>Weekly Life Balance</strong><button type="button" class="wd37-mini" data-action="workday37-balance48" aria-expanded="${open}">${open?'Schließen':'Soll / Ist'}</button></div>${open&&m?`<div data-lb48-body>${lifeBalanceBody48(m)}</div><div class="lb48-links"><button type="button" class="text-link" data-action="research215-time">Zeitjournal →</button><button type="button" class="text-link" data-tab="activity">Aktivitäten →</button></div>`:''}</section>`;}
