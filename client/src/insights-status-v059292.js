/** Traffic-light navigation from the latest persisted Personal Early Warning snapshot. */
const labels={stable:'Im letzten Personal Early Warning keine auffällige Kombination',watch:'Im letzten Personal Early Warning: Erholung im Blick behalten',attention:'Im letzten Personal Early Warning: auffällige Kombination',unknown:'Noch keine ausreichende persönliche Referenz'};
export function insightsStatus292(state,result){
 const snapshot=result?.snapshot,fresh=!!(snapshot&&!result.stale&&!result.error&&snapshot.day===new Date().toLocaleDateString('sv-SE'));
 let status=fresh&&['stable','watch','attention','unknown'].includes(snapshot.warning?.status)?snapshot.warning.status:'unknown';
 if(state?.strengthJournal?.safety88?.day===snapshot?.day&&state?.strengthJournal?.safety88?.pain===true)status='attention';
 const tone=status==='stable'?'good':status==='watch'?'watch':status==='attention'?'alert':'unknown';
 const title=labels[status]+(fresh?' · lokal berechnet am '+new Date(snapshot.computedAt).toLocaleString('de-AT'):' · Datenstand fehlt oder ist veraltet');
 // The color is a compact cross-domain early-warning cue, not a diagnosis or a muscle-growth rating.
 return Object.fromEntries(['heart','health-recovery','strength'].map(id=>[id,{tone,title,sourceDay:fresh?snapshot.day:null}]));
}
