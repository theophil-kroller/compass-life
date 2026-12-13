const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const pad=n=>String(n).padStart(2,'0');
export function isOmron69(text){
 const cols=text.trimStart().split(/\r?\n/,1)[0].toLowerCase().split(/[,;]/).map(v=>v.replaceAll('"','').trim());
 return ['date','time','systolic (mmhg)','diastolic (mmhg)','truread','device'].every(k=>cols.includes(k));
}
// Compass convention: OMRON home-device readings are presumed to be taken at
// home unless the user explicitly selected another context.
export function bloodPressureContext69(row){
 return row?.context==='unknown'&&['OMRON','OMRON TruRead'].includes(row.source)?'home':row?.context||'unknown';
}
function flag(value){
 const v=value.toLowerCase();
 if(['yes','true','1','detected'].includes(v))return 'yes';
 if(['no','false','0','not detected'].includes(v))return 'no';
 return 'unknown';
}
export function omronRows69(rows){
 const header=rows[0].map(k=>k.toLowerCase());
 if(new Set(header).size!==header.length)throw Error('Doppelte OMRON-Spalten.');
 const result=[];
 for(let i=1;i<rows.length;i++){
  const row=rows[i],get=k=>row[header.indexOf(k)]||'';
  const d=/^(\d{1,2}) ([a-z]{3}) (\d{4})$/i.exec(get('date'));
  const t=/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(get('time'));
  const mode=get('truread').toLowerCase();
  if(row.length!==header.length||!d||!t||(t[3]&&(+t[1]<1||+t[1]>12))||!['','-','truread','average'].includes(mode))
   throw Error('OMRON-Format prüfen, Zeile '+(i+1));
  if(mode==='average')continue; // derived summary, never a separate reading
  const hour=t[3]?+t[1]%12+(t[3].toLowerCase()==='pm'?12:0):+t[1];
  result.push({
   day:d[3]+'-'+pad(months.indexOf(d[2].toLowerCase())+1)+'-'+pad(d[1]),
   time:pad(hour)+':'+t[2],systolic:get('systolic (mmhg)'),diastolic:get('diastolic (mmhg)'),
   pulse:get('pulse (bpm)')==='-'?'':get('pulse (bpm)'),device:get('device'),
   source:mode==='truread'?'OMRON TruRead':'OMRON',note:get('notes')==='-'?'':get('notes'),
   movement:flag(get('body movement')),irregularHeartbeat:flag(get('irregular heartbeat detected')),afibIndicator:flag(get('possible afib'))
  });
 }
 if(!result.length)throw Error('Keine OMRON-Einzelmessungen. Bitte Export mit Einzelwerten auswählen.');
 return result;
}
