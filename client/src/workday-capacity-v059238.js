/** Selected-day capacity for the personal workday. Calendar data is read-only. */
import {capacitySettings,mergeIntervals,busyIntervals,isAvailabilityBlock} from './capacity-engine-v44.js';
import {flexibleWindows239} from './workday-schedule-v059239.js';
import {partitionCalendar225} from './cockpit-v059224.js';
const M=60000;
const norm=x=>String(x??'').trim().toLocaleLowerCase('de');
const at=(day,h)=>+new Date(`${day}T${String(h).padStart(2,'0')}:00:00`);
const bounds=e=>[Date.parse(e?.start?.dateTime||(e?.start?.date?e.start.date+'T00:00:00':'')),Date.parse(e?.end?.dateTime||(e?.end?.date?e.end.date+'T00:00:00':''))];
const allDay=e=>!!e?.start?.date&&!e?.start?.dateTime;
const active=e=>e&&e.status!=='cancelled';
const covers=(c,day)=>c?.complete===true&&typeof c.start==='string'&&typeof c.end==='string'&&c.start<=day&&c.end>day;
const fresh=(ms,now)=>Number.isFinite(ms)&&ms>0&&ms<=+now&&+now-ms<=120*M;
/** All-day family reminders/deadlines are not appointments. Explicit absence still blocks. */
export function workdayAllDayBlocks238(e,hasWork=false){
 if(!allDay(e)||e.transparency==='transparent')return false;
 const title=norm(e.summary).replace(/^kro\s*[:\-]?\s*/u,'');
 return /^(?:urlaub|abwesend|frei|krank(?:enstand)?|zeitausgleich|ganztägig blockiert|out of office|vacation)(?:$|[\s:–-])/u.test(title)||(!hasWork&&/^feiertag(?:$|[\s:])/u.test(title));
}
/** Prefer explicit personal Outlook calendar IDs. The unique default calendar is a safe fallback;
 * the UFO group is never a personal calendar merely because it was imported. */
export function workdayOwnEvents238(events,personalIds=[],calendars=[]){
 const explicit=Array.isArray(personalIds)?personalIds:[];
 const defaults=(calendars||[]).filter(c=>/^(?:kalender|calendar)$/iu.test(String(c?.name||'').trim())&&c.id);
 const ids=explicit.length?explicit:defaults.length===1?[defaults[0].id]:[];
 const {own,others}=partitionCalendar225(events,ids);
 return [...own,...others.filter(e=>/(?:^|[^\p{L}\p{N}_])kro(?:$|[^\p{L}\p{N}_])/iu.test(String(e.summary||'')))];
}
export function workdayCapacity238({day,events=[],settings={},googleCoverage=null,googleUpdatedAt=0,outlook=null,outlookExpected=false,now=new Date(),schedule=null}={}){
 const pref=capacitySettings(settings);
 // Work is the primary marker; Arbeit and user-configured exact labels are alternatives.
 const labels=[...new Set(['Work','Arbeit',...pref.availabilityTitles.split(',').map(s=>s.trim()).filter(Boolean)])];
 const config={...pref,availabilityTitles:labels.join(', ')};
 const start=at(day,0),endDate=new Date(start);endDate.setDate(endDate.getDate()+1);const end=+endDate;
 const dayEvents=events.filter(e=>{const [a,b]=bounds(e);return active(e)&&Number.isFinite(a)&&Number.isFinite(b)&&b>a&&a<end&&b>start;});
 const markers=dayEvents.filter(e=>!allDay(e)&&isAvailabilityBlock(e,config));
 const primary=markers.filter(e=>norm(e.summary)==='work');
 const explicit=primary.length?primary:markers;
 const originalWindows=explicit.length?mergeIntervals(explicit.map(e=>{const [a,b]=bounds(e);return [Math.max(a,start),Math.min(b,end)];})):pref.weekends||![0,6].includes(new Date(start).getDay())?[[at(day,pref.startHour),at(day,pref.endHour)]]:[];
 const flexible=schedule?flexibleWindows239(day,originalWindows,schedule):null;
 const workWindows=flexible?.windows??originalWindows;
 const gCovered=covers(googleCoverage,day),oCovered=covers(outlook?.completed?{complete:true,...outlook.window}:null,day);
 const gFresh=gCovered&&fresh(googleUpdatedAt,now),oFresh=oCovered&&fresh(Date.parse(outlook?.updatedAt||''),now);
 // A complete cached day is sufficient for local, explicitly provisional planning.
 // An explicit Work window also permits provisional planning, even if coverage is incomplete.
 // No coverage and no Work marker: do not infer availability from an empty calendar.
 const ready=gCovered||oCovered||explicit.length>0;
 const provisional=ready&&(!gFresh||(outlookExpected&&!oFresh));
 const sources=[{name:'Google',covered:gCovered,fresh:gFresh,at:googleUpdatedAt},...(outlookExpected||outlook?.completed?[{name:'Outlook',covered:oCovered,fresh:oFresh,at:Date.parse(outlook?.updatedAt||'')}]:[])];
 const busyEvents=dayEvents.filter(e=>!isAvailabilityBlock(e,config)&&(!allDay(e)||workdayAllDayBlocks238(e,explicit.length>0)));
 const slots=[];let workMinutes=0;
 if(ready)for(const [a,b] of workWindows){
  let cursor=Math.max(a,+now);workMinutes+=Math.max(0,Math.floor((b-cursor)/M));
  const {intervals}=busyIntervals(busyEvents,a,b,pref.bufferMinutes,config);
  for(const [x,y] of intervals){if(x-cursor>=pref.minSlotMinutes*M)slots.push({day,start:cursor,end:x,minutes:Math.floor((x-cursor)/M)});cursor=Math.max(cursor,y);}
  if(b-cursor>=pref.minSlotMinutes*M)slots.push({day,start:cursor,end:b,minutes:Math.floor((b-cursor)/M)});
 }
 const minutes=slots.reduce((n,s)=>n+s.minutes,0);
 return {status:ready?'ready':'partial',from:day,through:day,settings:config,days:ready?[{day,slots,minutes,workMinutes,off:!workWindows.length}]:[],slots,totalMinutes:ready?minutes:null,workMinutes:ready?workMinutes:null,workday:{windows:workWindows,flexible,explicit:!!explicit.length,marker:primary.length?'Work':explicit[0]?.summary||'',provisional,sources}};
}
/** Assign columns to overlapping calendar events. Independent clusters use full width. */
export function workdayColumns238(rows){
 const sorted=[...rows].sort((a,b)=>a.start-b.start||b.end-a.end),out=[];
 let cluster=[],ends=[],maxEnd=-Infinity;
 const flush=()=>{const count=ends.length;for(const x of cluster)out.push({...x,columns:count});cluster=[];ends=[];maxEnd=-Infinity;};
 for(const row of sorted){if(row.start>=maxEnd&&cluster.length)flush();let col=ends.findIndex(t=>t<=row.start);if(col<0)col=ends.length;ends[col]=row.end;maxEnd=Math.max(maxEnd,row.end);cluster.push({...row,column:col});}
 if(cluster.length)flush();return out;
}
