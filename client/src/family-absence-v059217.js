/** Read-only calendar projection for childcare / time-off planning. */
import {familyRules,familyDateRange38,familyIsReminder} from './family-radar-v5775931.js';
const clean=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de').trim();
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00Z'))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;
const distance=(a,b)=>Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/86400000);
const shift=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const pretty=d=>d.slice(8)+'.'+d.slice(5,7)+'.'+d.slice(0,4);
const schoolFree=s=>/\b(?:schulautonom\w*|schulfre\w*|unterrichtsfre\w*|(?:schul|semester|herbst|weihnachts|oster|pfingst|sommer|winter|energie|sport)?ferien|kein unterricht|schule geschlossen)\b/.test(clean(s));
export function familyAbsence217(events,state,today,{horizon=30,coverage=null,updatedAt=0,now=Date.now()}={}){
 if(!valid(today))return [];
 const names=new Map(); // Only configured family profiles; no hard-coded child name.
 for(const p of Object.values(state?.people||{})){
  const name=String(p?.name||'').trim();if(!name)continue;
  const aliases=[name,name.split(/\s+/)[0],...String(p.aliases||'').split(/[,;\n]/)].map(clean).filter(Boolean);
  const rule=familyRules(state,p);
  if(rule.enabled)for(const a of aliases)names.set(a,name);
  else if(state?.familyRadar?.rules?.[p.id]?.role==='off'||state?.familyRadar?.rules?.[p.id]?.enabled===false)for(const a of aliases)names.delete(a);
 }
 const known=new Map();
 for(const e of Array.isArray(events)?events:[]){
  if(!e||e.status==='cancelled'||familyIsReminder(e.summary))continue;
  const title=String(e.summary||'').trim();if(!schoolFree(title))continue;
  const normalized=clean(title);let person=null;
  // Match a named calendar prefix or explicit named subject, never a generic school holiday.
  for(const [alias,label] of [...names].sort((a,b)=>b[0].length-a[0].length)){
   if(normalized===alias||normalized.startsWith(alias+':')||normalized.startsWith(alias+' ')||normalized.startsWith(alias+' –')||normalized.startsWith(alias+'-')||normalized.endsWith(' '+alias)||normalized.endsWith('('+alias+')')){person=label;break;}
  }
  if(!person)continue;
  const rawStart=String(e.start?.date||e.start?.dateTime||'').slice(0,10),rawEnd=String(e.end?.date||e.end?.dateTime||rawStart).slice(0,10);
  if(!valid(rawStart)||!valid(rawEnd))continue;
  const {start,end}=familyDateRange38(e);if(!valid(start)||!valid(end)||end<today||distance(today,start)>horizon)continue;
  const key=clean(person)+'|'+start+'|'+end;
  if(!known.has(key))known.set(key,{person,start,end,title,days:Math.max(0,distance(today,start))});
 }
 const stale=!updatedAt||now-updatedAt>7*86400000;
 const plans=state?.familyRadar?.absencePlans||{};
 const hints=[...known.values()].sort((a,b)=>a.days-b.days||a.start.localeCompare(b.start)||a.person.localeCompare(b.person)).map(e=>({id:'family-absence-'+e.person+'-'+e.start+'-'+e.end,kind:e.days<=2?'family-urgent':'family',title:`${e.person}: ${e.days===0?'heute / laufend':e.days===1?'morgen':'in '+e.days+' Tagen'} schulfrei`,text:e.days===0?'Betreuung und Aufenthaltsort heute bzw. für die verbleibenden freien Tage klären. Arbeitszeit, Homeoffice oder Zeitausgleich abstimmen.':'Betreuung und Aufenthaltsort frühzeitig klären. Bei Bedarf Zeitausgleich oder Urlaub rechtzeitig beantragen und Arbeitsplanung abstimmen.',detail:`${e.days>14?'Planungsvorschlag: bis '+pretty(shift(e.start,-14))+' klären (keine Arbeitgeberfrist). ':e.days>0?'Planungsvorschlag: jetzt klären. ':''}${pretty(e.start)}${e.end!==e.start?' – '+pretty(e.end):''} · Kalender: ${e.title}${stale?' · Kalenderstand prüfen':''}. Keine bestätigte Betreuung oder genehmigte Abwesenheit.`}));
 for(const h of hints){h.organizable=true;h.organized=plans[h.id]?.organized===true;}
 // A missing archive is not proof of no school-free days; no recurring fetch.
 const endDay=new Date(Date.parse(today+'T12:00Z')+horizon*86400000).toISOString().slice(0,10);
 if(!coverage?.complete||!valid(coverage.start)||!valid(coverage.end)||coverage.start>today||coverage.end<=endDay||stale)hints.push({id:'family-coverage',kind:'family',title:'Familienkalender prüfen',text:'Die nächsten 30 Tage sind im gespeicherten Kalender nicht vollständig oder aktuell bestätigt. Schulfreie Tage können fehlen.',detail:'Kalenderabgleich bei Bedarf durchführen. Keine Aussage über tatsächliche Betreuung.'});
 return hints;
}

/** Explicit user decision, keyed to the current child/date range; changed dates need a new decision. */
export function setFamilyOrganized219(state,hint,organized,at=new Date().toISOString()){
 if(!hint?.organizable||typeof hint.id!=='string'||!hint.id.startsWith('family-absence-')||typeof organized!=='boolean'||!Number.isFinite(Date.parse(at)))return false;
 state.familyRadar??={};state.familyRadar.absencePlans??={};state.familyRadar.absencePlans[hint.id]={organized,updatedAt:at};return true;
}
