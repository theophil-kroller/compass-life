/** Garmin per-activity strength CSV export. Local-only, no user/account data. */
const MAX_ROWS=500;
const heading=x=>String(x??'').replace(/^\uFEFF/,'').trim().toLowerCase().replace(/\s+/g,' ');
function csvRows(text){
 const rows=[];let row=[],cell='',quoted=false;const csv=String(text??'').replace(/^\uFEFF/,'');
 for(let i=0;i<csv.length;i++){const ch=csv[i];if(ch==='"'){if(quoted&&csv[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;continue;}
  if(ch===','&&!quoted){row.push(cell);cell='';continue;}
  if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&csv[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x!==''))rows.push(row);row=[];cell='';if(rows.length>MAX_ROWS+1)throw Error('Garmin-Satzexport enthält zu viele Zeilen.');continue;}cell+=ch;
 }
 if(quoted)throw Error('Garmin-Satzexport: unvollständiges Anführungszeichen.');row.push(cell);if(row.some(x=>x!==''))rows.push(row);return rows;
}
export function isGarminStrengthActivityCsv(text){
 const firstLine=String(text??'').replace(/^\uFEFF/,'').split(/\r?\n/,1)[0]||'';
 // This is a classifier. A truncated/non-Garmin CSV header must never turn
 // into an import error just because the strict row parser sees an open quote.
 // Full validation happens only after a filename/header identifies a detail CSV.
 try{
  const first=csvRows(firstLine)[0]?.map(heading)||[];
  return ['set','exercise name','reps'].every(x=>first.includes(x))&&first.includes('weight');
 }catch{return false;}
}
const number=x=>{const s=String(x??'').trim();if(!s||s==='--'||/^(bodyweight|körpergewicht)$/i.test(s))return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)&&n>=0&&n<=10000?n:null;};
const rirValue=x=>{const s=String(x??'').trim();if(/^4\+$/i.test(s))return 4;const n=number(s);return Number.isInteger(n)&&n<=4?n:null;};
const duration=x=>{const m=String(x??'').trim().match(/^(\d{1,3}):(\d\d)(?:\.(\d+))?$/);if(!m||Number(m[2])>59)return null;return Math.round((Number(m[1])*60+Number(m[2])+Number(`0.${m[3]||0}`))*10)/10;};
/** Garmin strength exports use the account's configured weight unit. Compass stores the numeric load in kg for its training history. */
export function parseGarminStrengthActivityCsv(text,fileName=''){
 const rows=csvRows(text);if(!rows.length)throw Error('Garmin-Satzexport ist leer.');
 const header=rows[0].map(heading),col=Object.fromEntries(header.map((h,i)=>[h,i])),rirColumn=header.findIndex(h=>['rir','reps in reserve','reps in reserve (rir)','repetitions in reserve','repetitions in reserve (rir)','reserve'].includes(h));
 if(!isGarminStrengthActivityCsv(text))throw Error('Kein Garmin-Satzexport: Spalten Set, Exercise Name, Reps und Weight erwartet.');
 const match=String(fileName).match(/(?:^|[^0-9])(\d{8,})(?=(?:\s*\(\d+\))?\.csv$)/i),activityId=match?.[1]||null,sets=[];
 for(const row of rows.slice(1)){
  const setNumber=Number(String(row[col.set]??'').trim()),exercise=String(row[col['exercise name']]??'').trim().slice(0,100),repsRaw=String(row[col.reps]??'').trim(),reps=/^\d+$/.test(repsRaw)?Number(repsRaw):null;
  if(!Number.isInteger(setNumber)||setNumber<1||setNumber>500)continue;
  const rawWeight=String(row[col.weight]??'').trim(),weightKg=number(rawWeight),rawVolume=String(row[col.volume]??'').trim(),volume=number(rawVolume);
  sets.push({index:setNumber-1,setNumber,exercise:exercise||'Übung nicht zugeordnet',identified:!!exercise&&!/^choose an exercise$/i.test(exercise),reps:Number.isInteger(reps)&&reps<=500?reps:null,weightKg,weightLabel:/^(bodyweight|körpergewicht)$/i.test(rawWeight)?'Bodyweight':null,volume,volumeLabel:rawVolume==='--'?null:rawVolume,timeSeconds:duration(row[col.time]),restSeconds:duration(row[col.rest]),rir:rirColumn>=0?rirValue(row[rirColumn]):null,category:null,subtype:null,primary:null,secondary:[],knownMuscles:false,source:'garmin-strength-activity-csv'});
 }
 if(!sets.length)throw Error('Keine gültigen Satzzeilen im Garmin-Export gefunden.');
 return {activityId,sets,activeSets:sets.length,reportedSets:sets.length,reportedReps:sets.reduce((n,s)=>n+(s.reps||0),0),source:'garmin-strength-activity-csv'};
}
export function matchGarminStrengthActivityCsv(detail,sessions=[]){
 if(!detail?.activityId)return null;
 const id=String(detail.activityId),rows=Array.isArray(sessions)?sessions:[];
 let row=rows.find(s=>String(s?.activityId||'')===id||String(s?.id||'').includes(id));
 if(!row||!row.start||!/^\d{4}-\d\d-\d\d/.test(row.day||''))return null;
 return {id:`strength|${row.start}`,activityId:id,day:row.day,start:row.start,end:row.end||null,source:'garmin-strength-activity-csv',summarySource:row.source||null,sets:detail.sets,activeSets:detail.sets.length,reportedSets:detail.sets.length,reportedReps:detail.reportedReps,complete:true};
}
