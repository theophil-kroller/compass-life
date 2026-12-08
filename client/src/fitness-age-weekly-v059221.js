const SCHEMA='compass.garmin-fitness-age.weekly.v1';
export const WEEKLY_SOURCE221='Garmin Connect · Fitness Age · Wochenwert';
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const fmt=n=>n.toLocaleString('de-AT',{maximumFractionDigits:1});
export function parseWeeklyFitness221(data,today){
 if(data?.schema!==SCHEMA||!Array.isArray(data.observations)||!data.observations.length||data.observations.length>2000||!validDay(today))throw Error('Keine gültige Garmin Fitness Age Wochenexport-Datei.');
 const rows=new Map();for(const r of data.observations){if(!validDay(r?.weekStart)||!validDay(r.weekEnd)||r.weekEnd!==shift(r.weekStart,6)||r.weekEnd>today||typeof r.fitnessAgeYears!=='number'||!Number.isFinite(r.fitnessAgeYears)||r.fitnessAgeYears<18||r.fitnessAgeYears>125)throw Error('Ungültiger Fitness Age Wochenwert.');const old=rows.get(r.weekEnd);if(old&&old.value!==r.fitnessAgeYears)throw Error('Widersprüchliche Werte für dieselbe Woche.');rows.set(r.weekEnd,{id:'garmin-fitness-week-'+r.weekEnd,kind:'garminFitnessAge',day:r.weekEnd,value:r.fitnessAgeYears,source:WEEKLY_SOURCE221,note:'Wochenzeitraum '+r.weekStart+' bis '+r.weekEnd+'; dargestellt am Wochenenddatum.'});}
 return [...rows.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
export function importWeeklyFitness221(state,rows,today,add){
 const existing=new Map((state?.healthspan191?.measurements||[]).map(r=>[r.id,r]));let added=0,skipped=0;
 for(const row of rows){const old=existing.get(row.id);if(old&&old.value!==row.value)throw Error('Ein bereits importierter Wochenwert unterscheidet sich. Bitte vorhandenen Eintrag prüfen.');}
 for(const row of rows){if(existing.has(row.id)){skipped++;continue;}add(state,row,today,{id:row.id});added++;}
 return {added,skipped};
}
export function weeklyFitnessView221(clinical,today){
 const map=new Map();for(const r of clinical||[])if(r?.source===WEEKLY_SOURCE221&&!r.deleted&&r.kind==='garminFitnessAge'&&validDay(r.day)&&r.day<=today&&Number.isFinite(r.value)&&r.value>=18&&r.value<=125)map.set(r.day,r.value);
 const rows=[...map].sort((a,b)=>a[0].localeCompare(b[0]));let chart='';
 if(rows.length){const first=Date.parse(rows[0][0]),last=Date.parse(rows.at(-1)[0]),values=rows.map(r=>r[1]),lo=Math.min(...values)-.5,hi=Math.max(...values)+.5,x=d=>12+296*(Date.parse(d)-first)/Math.max(1,last-first),y=v=>12+70*(hi-v)/(hi-lo);const paths=[];let run=[];for(const r of rows){if(run.length&&Date.parse(r[0])-Date.parse(run.at(-1)[0])!==7*86400000){paths.push(run);run=[];}run.push(r);}paths.push(run);const missing=Math.max(0,Math.round((last-first)/(7*86400000))+1-rows.length);chart=`<div class="hs208-tile"><small>Garmin Fitness Age · Wochenhistorie</small><strong>${fmt(values.at(-1))} J.</strong><small>${rows.length} Wochenwerte · ${rows[0][0]} – ${rows.at(-1)[0]}${missing?' · '+missing+' fehlende Woche(n)':''}</small><small>Bestwert ${fmt(Math.min(...values))} J. · Änderung ${fmt(values.at(-1)-values[0])} J.</small><svg class="hs208-chart" viewBox="0 0 320 95" role="img" aria-label="Garmin Fitness Age Wochenverlauf ohne Interpolation">${paths.map(p=>`<polyline points="${p.map(([d,v])=>`${x(d)},${y(v)}`).join(' ')}" stroke="#7ebdff" stroke-width="2" fill="none"/>`).join('')}${rows.map(([d,v])=>`<circle cx="${x(d)}" cy="${y(v)}" r="2" fill="#7ebdff"><title>${d} · ${fmt(v)} Jahre</title></circle>`).join('')}</svg><small>Wochenwerte, jeweils am Wochenenddatum; keine Messung des biologischen Alters.</small></div>`;}
 return `${chart}<details><summary>Garmin Fitness Age · Wochenhistorie importieren</summary><form id="hs221-weekly-fitness"><label>Compass Fitness Age JSON<input type="file" accept=".json,application/json" required></label><button class="secondary-btn" type="submit">Wochenwerte prüfen &amp; importieren</button></form><small>Nur lokal im verschlüsselten Tresor; identische Wochen werden übersprungen. Fehlende Wochen bleiben offen.</small></details>`;
}
