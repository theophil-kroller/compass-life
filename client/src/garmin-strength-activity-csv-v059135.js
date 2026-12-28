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
 const targets=[...new Map([...rows,...occupied].map(s=>[s.id,s])).values()];
 const detailRows=Array.isArray(details)?details:[];
 // A user may import the same Garmin activity twice, with one export carrying
 // better exercise names or weights. Group by activity ID and merge by set.
 const grouped=new Map();
 detailRows.forEach((item,index)=>{const id=canonicalActivityId(item?.detail?.activityId),key=id||`file:${index}`;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(item);});
 const quality=set=>Number(Boolean(set?.identified))*4+Number.isFinite(set?.weightKg)*5+Number.isFinite(set?.volume)*2+Number.isFinite(set?.rir)*3+Number.isInteger(set?.reps);
 const groups=[...grouped.values()].map(items=>{
  const setMap=new Map();
  for(const item of items)for(const set of item.detail?.sets||[]){
   const key=Number.isInteger(set.setNumber)?set.setNumber:set.index+1,previous=setMap.get(key);
   if(!previous){setMap.set(key,{...set});continue;}
   const best=quality(set)>quality(previous)?set:previous,other=best===set?previous:set,merged={...other,...best};
   for(const field of ['exercise','reps','weightKg','weightLabel','volume','volumeLabel','timeSeconds','restSeconds','rir','category','subtype','primary','secondary','identified','knownMuscles'])if(merged[field]===null||merged[field]===undefined||merged[field]==='')merged[field]=other[field]??best[field];
   setMap.set(key,merged);
  }
  const sets=[...setMap.values()].sort((a,b)=>(a.setNumber??a.index+1)-(b.setNumber??b.index+1)).map((set,index)=>({...set,index,setNumber:set.setNumber??index+1}));
  return {items,detail:{...items[0].detail,sets,activeSets:sets.length,reportedSets:sets.length,reportedReps:sets.reduce((n,set)=>n+(set.reps||0),0)}};
 });
 const matched=new Map(),usedIds=new Set(),usedSessionIds=new Set(),usedStarts=new Set();
 const attach=(group,row,marker={})=>{const merged={...row,sets:group.detail.sets,activeSets:group.detail.sets.length,reportedSets:group.detail.sets.length,reportedReps:group.detail.reportedReps,...marker};for(const item of group.items)matched.set(item,merged);usedIds.add(canonicalActivityId(group.detail.activityId));usedSessionIds.add(String(row.id||''));usedStarts.add(String(row.start||''));};
 for(const group of groups){const row=matchGarminStrengthActivityCsv(group.detail,targets);if(row){const target=targets.find(s=>`strength|${s.start}`===row.id);attach(group,row,target?.source?{summarySource:target.source}:{})}}
 let remaining=groups.filter(group=>!usedIds.has(canonicalActivityId(group.detail.activityId)));
 // If stored FIT sessions include actual sets, exact set-pattern matching is
 // stronger evidence than chronology and remains the first recovery option.
 const signatureTargets=occupied.filter(s=>!usedSessionIds.has(String(s.id||'')));
 if(remaining.length){
  const options=remaining.map(group=>signatureTargets.filter(s=>sameRecordedSetPattern(group.detail,s)));
  const targetCounts=new Map();for(const list of options)if(list.length===1)targetCounts.set(String(list[0].id),(targetCounts.get(String(list[0].id))||0)+1);
  const linked=new Set();
  for(let i=0;i<remaining.length;i++)if(options[i].length===1&&targetCounts.get(String(options[i][0].id))===1){const group=remaining[i],session=options[i][0],row={id:`strength|${session.start}`,activityId:canonicalActivityId(group.detail.activityId),day:session.day,start:session.start,end:session.end||null,source:'garmin-strength-activity-csv',summarySource:session.source||null,sets:group.detail.sets,activeSets:group.detail.sets.length,reportedSets:group.detail.sets.length,reportedReps:group.detail.reportedReps,complete:true,activityIdRecoveredBySetPattern:true};attach(group,row);linked.add(group)}
  remaining=remaining.filter(group=>!linked.has(group));
 }
 // Garmin Activity IDs increase with time. When the remaining IDs and empty
 // saved strength sessions have a complete one-to-one relationship, use that
 // order to restore legacy rows whose summaries no longer retain Activity IDs.
 const validSession=s=>s?.id&&s?.start&&/^\d{4}-\d\d-\d\d/.test(s.day||'')&&Number.isFinite(Date.parse(s.start||''));
 const summaryTargets=rows.filter(s=>validSession(s)&&!usedSessionIds.has(String(s.id))&&!usedStarts.has(String(s.start))&&(s.source==='garmin-activities-csv'||s.sport===19||/strength|krafttraining/i.test(`${s.activityType||''} ${s.title||''}`)));
 const emptyStoredStrength=occupied.filter(s=>validSession(s)&&(!Array.isArray(s.sets)||s.sets.length===0)&&!usedSessionIds.has(String(s.id))&&!usedStarts.has(String(s.start)));
 const candidates=[...new Map([...summaryTargets,...emptyStoredStrength].map(s=>[String(s.start),s])).values()];
 const numeric=remaining.every(group=>/^\d+$/.test(canonicalActivityId(group.detail.activityId)));
 if(numeric&&remaining.length>0&&remaining.length===candidates.length){
  const byId=[...remaining].sort((a,b)=>{const x=BigInt(a.detail.activityId),y=BigInt(b.detail.activityId);return x<y?-1:x>y?1:0});
  const byTime=[...candidates].sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  for(let i=0;i<byId.length;i++){const group=byId[i],session=byTime[i],row={id:`strength|${session.start}`,activityId:canonicalActivityId(group.detail.activityId),day:session.day,start:session.start,end:session.end||null,source:'garmin-strength-activity-csv',summarySource:session.source||null,sets:group.detail.sets,activeSets:group.detail.sets.length,reportedSets:group.detail.sets.length,reportedReps:group.detail.reportedReps,complete:true,activityIdRecoveredByOrder:true};attach(group,row)}
 }
 return {matched:[...matched.values()],unmatched:detailRows.filter(item=>!matched.has(item))};
}
