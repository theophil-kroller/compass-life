/** Personal day planning only; never edits time journal or external calendar. */
const M=60000;
const timeOK=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const at=(day,time)=>+new Date(day+'T'+time+':00');
export function firstWorkClockIn239(day,entries=[],active={},now=new Date()){
 const lo=at(day,'00:00'),next=new Date(lo);next.setDate(next.getDate()+1);
 const rows=[...entries,...(active.activeStart?[{start:active.activeStart,category:active.activeCategory||'work'}]:[])];
 const starts=rows.filter(e=>e&&!e.deleted&&(e.category||'work')==='work').map(e=>Date.parse(e.start)).filter(t=>Number.isFinite(t)&&t>=lo&&t<+next&&t<=+now);
 return starts.length?Math.min(...starts):null;
}
export function flexibleWindows239(day,windows,{clockIn=null,endTime='',commuteMinutes=null}={}){
 const dow=new Date(day+'T12:00:00').getDay(),home=dow>=1&&dow<=4?at(day,'19:00'):null;
 const commute=Number.isInteger(commuteMinutes)&&commuteMinutes>=0&&commuteMinutes<=180?commuteMinutes:null;
 const cutoff=home===null?null:home-(commute??0)*M;
 const next=new Date(at(day,'00:00'));next.setDate(next.getDate()+1);
 let result=windows.map(w=>[...w]);
 if(result.length&&Number.isFinite(clockIn)){
  const delta=Math.max(0,clockIn-result[0][0]);
  // Retain existing breaks; extend only the final end by a late start.
  result[result.length-1][1]=Math.min(+next,result.at(-1)[1]+delta);
  if(clockIn<result[0][0])result[0][0]=clockIn;
  result=result.map(([a,b])=>[Math.max(a,clockIn),b]).filter(([a,b])=>b>a);
  if(!result.length&&clockIn<+next)result=[[clockIn,Math.min(+next,clockIn+delta)]];
 }
 if(timeOK(endTime)){
  const end=at(day,endTime);
  if(result.length){result[result.length-1][1]=end;result=result.map(([a,b])=>[a,Math.min(b,end)]);}
  else if(Number.isFinite(clockIn)&&end>clockIn)result=[[clockIn,end]];
 }
 if(cutoff!==null)result=result.map(([a,b])=>[a,Math.min(b,cutoff)]);
 return {windows:result.filter(([a,b])=>b>a),clockIn,home,cutoff,commuteMinutes:commute,endTime:timeOK(endTime)?endTime:''};
}
