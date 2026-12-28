/** Garmin per-activity strength CSV export. Local-only, no user/account data. */
const MAX_ROWS=500;
const heading=x=>String(x??'').replace(/^\uFEFF/,'').trim().toLowerCase().replace(/\s+/g,' ');
const canonicalActivityId=value=>{
 const raw=String(value??'').trim().replace(/^'/,'');
 if(!raw)return '';
 if(/^\d+\.0+$/.test(raw))return raw.replace(/\.0+$/,'');
 if(/^\d+(?:\.\d+)?e[+-]?\d+$/i.test(raw)){const n=Number(raw);if(Number.isSafeInteger(n)&&n>=0)return String(n);}
 return raw;
};
const sameRecordedSetPattern=(detail,session)=>{
 const a=Array.isArray(detail?.sets)?detail.sets:[],b=Array.isArray(session?.sets)?session.sets:[];
 if(a.length<3||a.length!==b.length)return false;
 const sort=(x)=>[...x].sort((u,v)=>(u.setNumber??u.index+1)-(v.setNumber??v.index+1));
 const da=sort(a),sb=sort(b);let comparedReps=0,comparedWeights=0,knownDetailWeights=0;
 for(let i=0;i<da.length;i++){
  const x=da[i],y=sb[i];
  if(Number.isInteger(x.reps)){if(!Number.isInteger(y.reps)||x.reps!==y.reps)return false;comparedReps++;}
  if(Number.isFinite(x.weightKg)){knownDetailWeights++;if(!Number.isFinite(y.weightKg)||Math.abs(x.weightKg-y.weightKg)>0.25)return false;comparedWeights++;}
 }
 return comparedReps>=3&&(!knownDetailWeights||comparedWeights===knownDetailWeights);
};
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
const number=x=>{const s=String(x??'').trim();if(!s||s==='--'||/^(bodyweight|körpergewicht)$/i.test(s))return null;const n=Number(s.replace(/\s*kg\s*$/i,'').replace(',','.'));return Number.isFinite(n)&&n>=0&&n<=10000?n:null;};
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
 const id=canonicalActivityId(detail.activityId),rows=Array.isArray(sessions)?sessions:[];
 let row=rows.find(s=>canonicalActivityId(s?.activityId)===id||new RegExp(`(?:^|[|:_-])${id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?:$|[|:_-])`).test(String(s?.id||'')));
 if(!row||!row.start||!/^\d{4}-\d\d-\d\d/.test(row.day||''))return null;
 return {id:`strength|${row.start}`,activityId:id,day:row.day,start:row.start,end:row.end||null,source:'garmin-strength-activity-csv',summarySource:row.source||null,sets:detail.sets,activeSets:detail.sets.length,reportedSets:detail.sets.length,reportedReps:detail.reportedReps,complete:true};
}
/** Attach a Garmin detail export to the training entry explicitly selected by the user. */
export function attachGarminStrengthActivityCsv(detail,session){
 if(!detail?.sets?.length||!session?.start||!/^\d{4}-\d\d-\d\d/.test(session.day||''))return null;
 const id=canonicalActivityId(detail.activityId);
 return {id:`strength|${session.start}`,activityId:id||session.activityId||null,day:session.day,start:session.start,end:session.end||null,source:'garmin-strength-activity-csv',summarySource:session.source||null,sets:detail.sets,activeSets:detail.sets.length,reportedSets:detail.sets.length,reportedReps:detail.reportedReps,complete:true,manualActivityMatch:true};
}
/** Batch recovery for older stored summaries that predate Activity-ID retention.
 * Garmin activity IDs increase with activity chronology. Use that ordering only
 * when every remaining detail file and every unassigned strength summary forms
 * a one-to-one set. Ambiguous or incomplete batches stay unmatched.
 */
export function matchGarminStrengthActivityCsvBatch(details=[],sessions=[],occupiedStrength=[]){
 const rows=Array.isArray(sessions)?[...new Map(sessions.filter(s=>s?.id).map(s=>[s.id,s])).values()]:[];
 const occupied=Array.isArray(occupiedStrength)?occupiedStrength.filter(s=>s?.id):[];
 // FIT-derived sessions are the records the muscle map actually renders. A
 // detail CSV must therefore be allowed to target a matching session already
 // in garminStrength, even when the Activities-CSV summary list is empty or
 // has lost its Activity ID. Prefer the FIT record so the stable session key
 // and its existing set data are retained by mergeStrengthImports.
 const targets=[...new Map([...rows,...occupied].map(s=>[s.id,s])).values()];
 const detailRows=Array.isArray(details)?details:[];
 const matched=new Map(),usedIds=new Set(),usedSessionIds=new Set();
 for(const item of detailRows){const row=matchGarminStrengthActivityCsv(item.detail,targets);if(row){matched.set(item,row);usedIds.add(canonicalActivityId(item.detail.activityId));usedSessionIds.add(String(row.id));}}
 let remainingDetails=detailRows.filter(item=>item?.detail?.activityId&&!usedIds.has(canonicalActivityId(item.detail.activityId)));
 // Legacy FIT imports may have persisted the exercise sets without retaining
 // the activity ID from the ZIP member name. In that case the detail CSV can
 // still be linked safely when every rep and every known load matches the
 // same ordered set pattern in exactly one stored FIT session. Require at
 // least three sets and a one-to-one unique match. Never guess on a partial or
 // repeated pattern.
 const signatureTargets=occupied.filter(s=>!usedSessionIds.has(String(s.id||'')));
 if(remainingDetails.length){
  const options=remainingDetails.map(item=>signatureTargets.filter(s=>sameRecordedSetPattern(item.detail,s)));
  const targetCounts=new Map();for(const list of options)if(list.length===1)targetCounts.set(String(list[0].id),(targetCounts.get(String(list[0].id))||0)+1);
  const linked=new Set();
  for(let i=0;i<remainingDetails.length;i++)if(options[i].length===1&&targetCounts.get(String(options[i][0].id))===1){
    const item=remainingDetails[i],session=options[i][0];
    matched.set(item,{id:`strength|${session.start}`,activityId:canonicalActivityId(item.detail.activityId),day:session.day,start:session.start,end:session.end||null,source:'garmin-strength-activity-csv',summarySource:session.source||null,sets:item.detail.sets,activeSets:item.detail.sets.length,reportedSets:item.detail.sets.length,reportedReps:item.detail.reportedReps,complete:true,activityIdRecoveredBySetPattern:true});
    usedSessionIds.add(String(session.id||''));linked.add(item);
  }
  remainingDetails=remainingDetails.filter(item=>!linked.has(item));
 }
 // Exact ID matching above handles FIT-derived sessions. Keep the chronology
 // fallback limited to Activities-CSV summaries and only when its one-to-one
 // relationship with the remaining detail files is complete.
 // The Activity-ID in an older Activities CSV can be present but formatted
 // differently from the per-activity filename. Keep these unmatched
 // Activities-CSV strength summaries eligible for the constrained chronology
 // fallback. Limit candidates to that summary source so FIT sessions and
 // unrelated historical activity IDs cannot inflate the one-to-one set.
 const candidates=rows.filter(s=>s.source==='garmin-activities-csv'&&!usedSessionIds.has(String(s.id||''))&&
  /^\d{4}-\d\d-\d\d$/.test(s.day||'')&&Number.isFinite(Date.parse(s.start||''))&&
  (s.sport===19||/strength|krafttraining/i.test(`${s.activityType||''} ${s.title||''}`)));
 if(remainingDetails.length&&remainingDetails.length===candidates.length){
  const byId=[...remainingDetails].sort((a,b)=>BigInt(a.detail.activityId)<BigInt(b.detail.activityId)?-1:BigInt(a.detail.activityId)>BigInt(b.detail.activityId)?1:0);
  const byTime=[...candidates].sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  for(let i=1;i<byId.length;i++)if(BigInt(byId[i-1].detail.activityId)>=BigInt(byId[i].detail.activityId))return {matched:[...matched.values()],unmatched:detailRows.filter(x=>!matched.has(x))};
  for(let i=0;i<byTime.length;i++){
   const item=byId[i],session=byTime[i];
   matched.set(item,{id:`strength|${session.start}`,activityId:String(item.detail.activityId),day:session.day,start:session.start,end:session.end||null,source:'garmin-strength-activity-csv',summarySource:session.source||null,sets:item.detail.sets,activeSets:item.detail.sets.length,reportedSets:item.detail.sets.length,reportedReps:item.detail.reportedReps,complete:true,activityIdRecoveredByOrder:true});
  }
 }
 return {matched:[...matched.values()],unmatched:detailRows.filter(x=>!matched.has(x))};
}
