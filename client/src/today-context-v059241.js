/** Read-only time gates for Today. Never mutate calendar events, tasks or journal. */
const viennaClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vienna',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export function mensaTodayTimeOpen41(now=new Date()){
 if(!Number.isFinite(now.getTime()))return false;
 const parts=Object.fromEntries(viennaClock.formatToParts(now).map(p=>[p.type,p.value]));
 const minute=Number(parts.hour)*60+Number(parts.minute);
 return ['Mon','Tue','Wed','Thu','Fri'].includes(parts.weekday)&&minute>=660&&minute<(parts.weekday==='Fri'?840:870);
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
