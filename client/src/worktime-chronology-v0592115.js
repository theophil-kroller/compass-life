// Display recorded clock intervals in the device's local time zone.
const pad=n=>String(n).padStart(2,'0');
export function localClockDay115(d){
 return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function validDay115(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;
 const d=new Date(s+'T12:00:00');return Number.isFinite(d.getTime())&&localClockDay115(d)===s;
}
export function clockRange115(days=7,now=new Date()){
 const start=new Date(now);start.setDate(start.getDate()-Math.max(1,days)+1);
 return {from:localClockDay115(start),to:localClockDay115(now)};
}
/** Only explicit work journal intervals, including a running work timer.
 * Garmin and other life areas are deliberately excluded. One row per stamp pair.
 */
export function workClockRows115(entries=[],active={},range=clockRange115()){
 if(!validDay115(range.from)||!validDay115(range.to)||range.from>range.to)return [];
 const rows=[],seen=new Set();
 function add(e,running=false){
  if(!e||e.deleted||e.source==='watch'||e.category!=='work')return;
  const start=new Date(e.start),end=running?null:new Date(e.end);
  if(!Number.isFinite(start.getTime())||(!running&&(!Number.isFinite(end.getTime())||end<=start)))return;
  const day=localClockDay115(start);
  if(day<range.from||day>range.to)return;
  const key=e.id||('active:'+start.toISOString());
  if(seen.has(key))return;
  seen.add(key);
  rows.push({id:key,start:start.toISOString(),end:end?.toISOString()||null,day,running});
 }
 for(const e of entries)add(e);
 if(active.activeStart&&(active.activeCategory||'work')==='work'&&!rows.some(r=>Date.parse(r.start)===Date.parse(active.activeStart)))
  add({start:active.activeStart,category:'work'},true);
 return rows.sort((a,b)=>Date.parse(b.start)-Date.parse(a.start));
}
export function clockLabels115(row){
 const start=new Date(row.start),end=row.end?new Date(row.end):null;
 const date=d=>`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`;
 const time=d=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
 return {date:date(start),weekday:new Intl.DateTimeFormat('de-AT',{weekday:'long'}).format(start),
  in:time(start),out:end?(localClockDay115(end)===row.day?time(end):date(end)+' '+time(end)):'läuft'};
}
export function workClockTable115(rows){
 if(!rows.length)return '<p class="muted-line">Keine beruflichen Stempelzeiten im gewählten Zeitraum.</p>';
 return `<div class="clock115-scroll"><table class="clock115-table"><thead><tr><th>Datum</th><th>Wochentag</th><th>Eingestempelt</th><th>Ausgestempelt</th></tr></thead><tbody>${rows.map(r=>{
  const l=clockLabels115(r);
  return `<tr><td>${l.date}</td><td>${l.weekday}</td><td>${l.in}</td><td>${l.out}</td></tr>`;
 }).join('')}</tbody></table></div>`;
}
