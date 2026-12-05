/** Compass 0.5.91.86 — explicit yearly report eligibility.
 * A calendar span alone never proves 365 days of evidence. Count each recorded
 * date once across actual personal health, food, training and time records.
 * Private finance/places/contacts never unlock reports without opt-in.
 */
const dateOf=value=>{const s=typeof value==='string'?value.slice(0,10):'';return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T12:00:00Z'))?s:''};
const shift=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const rows=arr=>Array.isArray(arr)?arr:[];
export function annualCoverage86(state={},endDate=new Date().toISOString().slice(0,10)){
 const end=dateOf(endDate)||new Date().toISOString().slice(0,10),start=shift(end,-364),days=new Set();
 const collect=(entries,fields)=>{for(const r of rows(entries)){
  if(!r||r.deleted||r.archived||r.cancelled)continue;
  const d=fields.map(k=>dateOf(r[k])).find(Boolean);
  if(d&&d>=start&&d<=end)days.add(d);
 }};
 const h=state.healthImports||{},j=state.nutritionJournal||{};
 collect(state.workTime?.days,['day']);
 collect(state.timeJournal?.entries,['start','at','day']);
 collect(state.quickWorktime?.sessions,['start','at','day']);
 collect(h.garminNights,['day']);collect(h.garminHrv,['day']);collect(h.garminWellness,['at','day']);
 collect(h.fitdays,['at','day']);collect(h.garminSessions,['start','day','at']);
 collect(j.entries,['at','day']);collect(j.bodyMeasures88,['at','day']);
 collect(state.strengthGuidedSessions,['startedAt','day']);
 const ordered=[...days].sort(),months=new Set(ordered.map(d=>d.slice(0,7))).size;
 const startCovered=ordered.length>0&&ordered[0]<=shift(start,30),endCovered=ordered.length>0&&ordered.at(-1)>=shift(end,-30);
 const eligible=ordered.length>=300&&months>=11&&startCovered&&endCovered;
 const reasons=[];
 if(ordered.length<300)reasons.push(`${ordered.length} von mindestens 300 dokumentierten Tagen`);
 if(months<11)reasons.push(`${months} von mindestens 11 dokumentierten Monaten`);
 if(!startCovered)reasons.push('keine Daten zu Beginn des 365-Tage-Fensters');
 if(!endCovered)reasons.push('keine aktuellen Daten am Ende des 365-Tage-Fensters');
 return {eligible,start,end,days:ordered.length,months,startCovered,endCovered,reasons};
}
