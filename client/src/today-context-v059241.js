/** Read-only time gates for Today. Never mutate calendar events, tasks or journal. */
const viennaClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vienna',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function mensaTodayTimeOpen41(now=new Date()){
 if(!Number.isFinite(now.getTime()))return false;
 const hour=Number(viennaClock.formatToParts(now).find(p=>p.type==='hour')?.value);
 return hour<15;
}
export function ukoExpiry41(event){
 // Only a valid timed meeting has a reliable end. Do not invent a time for all-day or incomplete events.
 const start=Date.parse(event?.start?.dateTime||''),end=Date.parse(event?.end?.dateTime||'');
 return Number.isFinite(start)&&Number.isFinite(end)&&end>=start?end+60*60000:null;
}
export function ukoAutoVisible41(event,day,today,now=Date.now()){
 if(!event||event.status==='cancelled'||day<today)return false;
 const expires=ukoExpiry41(event);
 return expires===null||now<expires;
}
