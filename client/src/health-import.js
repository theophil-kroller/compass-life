import {garminDailySummary198,mergeGarminFitness198} from './healthspan-activity-v059198.js';
import {isGarminActivitiesCsv,parseGarminActivitiesCsv} from './garmin-activities-csv.js';
import {garminStrengthSessionsFromRecords,mergeStrengthImports} from './garmin-strength-v57728.js';
import {isGarminStrengthActivityCsv,parseGarminStrengthActivityCsv,matchGarminStrengthActivityCsvBatch} from './garmin-strength-activity-csv-v059135.js';
import {parseFitdaysSmartTapeRows,putBodyMeasurement,measurementFingerprint} from './body-measurements-v05918.js';
import {decodeGarminFit,garminWellnessFromRecords,garminSleepJson,garminStressEnergyFromRecords,garminMonitoringFromRecords,garminSessionsFromRecords} from './garmin-fit.js';

// File formats are detected from bytes; Fitdays .csv exports are often actually XLS (OLE/BIFF).
export const isXls=bytes=>bytes.length>=8&&[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1].every((n,i)=>bytes[i]===n);
export const isZip=bytes=>bytes.length>4&&bytes[0]===80&&bytes[1]===75;
export const isFit=bytes=>bytes.length>=12&&new TextDecoder().decode(bytes.subarray(8,12))==='.FIT';
const LIMIT_FILE=120*1024*1024,MAX_ENTRIES=12000,MAX_UNPACK=210*1024*1024;
const isoFromFitdays=x=>{
 const s=String(x||'').trim();let m=s.match(/^(\d{1,2}):(\d\d)\s+([A-Za-z]+)\.?(\d{1,2}),\s*(\d{4})$/);
 if(m){const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],idx=months.indexOf(m[3].slice(0,3).toLowerCase());if(idx<0)return null;return `${m[5]}-${String(idx+1).padStart(2,'0')}-${m[4].padStart(2,'0')}T${m[1].padStart(2,'0')}:${m[2]}:00`;}
 // New Fitdays+ exports use an English month-first timestamp such as
 // "Dec.19,2026 11:59" and label the time column "Time" instead of "Date".
 m=s.match(/^([A-Za-z]{3,})\.?\s*(\d{1,2}),\s*(\d{4})\s+(\d{1,2}):(\d\d)$/);
 if(m){const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],idx=months.indexOf(m[1].slice(0,3).toLowerCase()),month=idx+1,day=Number(m[2]),hour=Number(m[4]),minute=Number(m[5]);if(idx<0||day<1||day>31||hour>23||minute>59)return null;const iso=`${m[3]}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;if(!Number.isFinite(Date.parse(iso+'T12:00:00Z'))||new Date(`${iso}T12:00:00Z`).getUTCDate()!==day)return null;return `${iso}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00`;}
 m=s.match(/^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)(?::\d\d)?/);if(m)return m[1]+'T'+m[2]+':00';
 if(x instanceof Date&&!isNaN(x))return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}T${String(x.getHours()).padStart(2,'0')}:${String(x.getMinutes()).padStart(2,'0')}:00`;
 return null;
};
const numeric=x=>{if(typeof x==='number')return Number.isFinite(x)?x:null;const match=String(x??'').trim().match(/^-?\d+(?:[.,]\d+)?/);return match?Number(match[0].replace(',','.')):null;};
const within=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max?Math.round(x*100)/100:null;
const headings=x=>String(x||'').toLowerCase().replace(/\s+/g,' ').trim();
export function parseFitdaysRows(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error('Fitdays-Tabelle ist leer');
 const headIndex=rows.findIndex(r=>Array.isArray(r)&&r.some(c=>['date','time'].includes(headings(c)))&&r.some(c=>headings(c)==='weight'));
 if(headIndex<0)throw Error('Fitdays-Spalten „Date“/„Time“ und „Weight“ nicht gefunden');
 const head=rows[headIndex].map(headings),column=(n)=>head.indexOf(n),dateColumn=head.includes('date')?column('date'):column('time'),value=(r,n)=>numeric(r[column(n)]);
 // Optional columns really supplied by the exported file; never impute them.
 // Fitdays export labels differ between app languages and models.
 const optional=(r,aliases,low,high)=>{const index=head.findIndex(label=>aliases.includes(label));return index<0?null:within(numeric(r[index]),low,high);};
 const output=[];for(const r of rows.slice(headIndex+1)){
  if(!Array.isArray(r))continue;
  const at=isoFromFitdays(r[dateColumn]);if(!at)continue;
  const weight=within(value(r,'weight'),20,350);
  if(weight===null)continue;
  const bodyFat=within(value(r,'body fat'),1,75),muscleMass=within(value(r,'muscle mass'),2,200);
  const regions=[['rightArm','right arm'],['leftArm','left arm'],['trunk','trunk'],['rightLeg','right leg'],['leftLeg','left leg']];
  const segment=(field)=>{
   const raw=String(r[column(field)]??'').trim();
   const parts=raw.split('/');
   const mass=within(numeric(parts[0]),0,60),relative=within(numeric(parts[1]),0,350);
   if(mass===null)return null;
   return {kg:mass,relativePct:relative,label:parts[2]?.slice(0,32)||''};
  };
  const segmentFat={},segmentMuscle={};
  for(const [key,name] of regions){
   const fat=segment(name+'-segmental fat analysis'),muscle=segment(name+'-muscle balance');
   if(fat)segmentFat[key]=fat;
   if(muscle)segmentMuscle[key]=muscle;
  }
  const entry={at,day:at.slice(0,10),weightKg:weight,bodyFatPct:bodyFat,visceralFat:within(value(r,'visceral fat'),0,60),waterPct:within(value(r,'body water'),5,90),muscleKg:muscleMass,boneKg:within(value(r,'bone mass'),0,30),proteinPct:within(value(r,'protein'),0,60),fatMassKg:within(value(r,'fat mass'),0,200),
   bmi:optional(r,['bmi','body mass index'],10,70),
   subcutaneousFatPct:optional(r,['subcutaneous fat','subcutaneous fat rate','subcutaneous fat (%)','subcutaneous fat percentage','unterhautfett','subkutanes fett'],0,75),
   whr:optional(r,['whr','waist to hip ratio','waist-to-hip ratio','waist hip ratio','taille hüfte verhältnis'],0.45,1.6),
   waistCm:optional(r,['waist','waist circumference','waist (cm)','waist circumference (cm)','taillenumfang','taille (cm)'],40,180),
   hipCm:optional(r,['hip','hip circumference','hip (cm)','hip circumference (cm)','hüftumfang','hueftumfang','hüfte (cm)'],50,200),
   bmrKcal:optional(r,['bmr','basal metabolic rate','basal metabolism','basal metabolic rate (kcal)','grundumsatz'],500,5000),
   fatFreeKg:optional(r,['fat-free body weight','fat free body weight','fat free mass','fat-free mass','fat free body weight','fettfreie masse'],10,300),
   bodyAge:optional(r,['body age','metabolic age','körperalter','metabolisches alter'],5,125),
   asmi:optional(r,['asmi','appendicular skeletal muscle index','appendicular skeletal muscle mass index'],2,20),
   segmentFat,segmentMuscle,source:'fitdays'};
  // Same timestamp with distinct measurements is deliberately retained.
  entry.id=`${at}|${[weight,bodyFat,muscleMass,entry.waterPct,entry.visceralFat,entry.fatMassKg].join('|')}|${JSON.stringify([segmentFat,segmentMuscle])}`;
  output.push(entry);
 }
 if(!output.length)throw Error('Keine verwertbaren Fitdays-Messungen gefunden');
 return output;
}
async function readFitdaysRows(bytes){
 const XLS=await import('xlsx');let rows;
 if(isXls(bytes)||bytes[0]===80&&bytes[1]===75){
  const book=XLS.read(bytes,{type:'array',cellDates:false,codepage:65001});
  rows=XLS.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{header:1,defval:'',raw:false});
 }else{
  const content=new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/,'');
  // Delimited text export fallback; use SheetJS to handle embedded delimiters and quotes.
  const book=XLS.read(content,{type:'string'});
  rows=XLS.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{header:1,defval:'',raw:false});
 }
 return rows;
}
export async function parseFitdaysFile(bytes){return parseFitdaysRows(await readFitdaysRows(bytes));}
/** Unified Fitdays body composition / Smart Tape detection by header, not filename. */
export async function parseHealthTableFile(bytes){
 const rows=await readFitdaysRows(bytes),tape=parseFitdaysSmartTapeRows(rows);
 return tape?{fitdays:[],bodyTape:tape}:{fitdays:parseFitdaysRows(rows),bodyTape:[]};
}
const sleepCsvText=x=>String(x??'').trim().toLowerCase().replace(/₂/g,'2').replace(/²/g,'2').replace(/ö/g,'o').replace(/ä/g,'a').replace(/ü/g,'u');
const sleepCsvNumber=x=>{const m=String(x??'').trim().replace(',','.').match(/-?\d+(?:\.\d+)?/);return m?Number(m[0]):null;};
const sleepCsvMinutes=x=>{const s=String(x??'').trim().toLowerCase();if(!s||s==='--')return null;const h=s.match(/(\d+(?:[.,]\d+)?)\s*h/),m=s.match(/(\d+(?:[.,]\d+)?)\s*m/);if(!h&&!m)return null;const total=(h?Number(h[1].replace(',','.'))*60:0)+(m?Number(m[1].replace(',','.')):0);return Number.isFinite(total)&&total>0&&total<=1440?Math.round(total):null;};
const sleepCsvDay=x=>{const s=String(x??'').trim();if(/^\d{4}-\d\d-\d\d$/.test(s))return s;const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);if(!m)return '';const year=m[3].length===2?`20${m[3]}`:m[3],month=m[1].padStart(2,'0'),day=m[2].padStart(2,'0'),iso=`${year}-${month}-${day}`;return Number.isFinite(Date.parse(iso+'T12:00:00Z'))?iso:'';};
/** Garmin Connect Sleep Score CSV reports: import only explicitly dated nightly metrics.
 * Weekly rollups are recognized but not expanded into fictitious daily measurements. */
export function parseGarminSleepScoreRows(rows){
 if(!Array.isArray(rows)||!rows.length)return null;
 const first=rows[0].map(sleepCsvText),title=first[0]||'';
 const detail=title.includes('sleep score')&&rows.some(r=>sleepCsvText(r?.[0])==='avg spo2');
 const dailyTable=title.includes('sleep score')&&first.some(x=>x==='pulse ox');
 const weeklyAggregate=first.some(x=>x==='avg score')&&first.some(x=>x==='avg duration');
 if(!detail&&!dailyTable&&!weeklyAggregate)return null;
 const validSpO2=x=>Number.isFinite(x)&&x>=50&&x<=100?Math.round(x*100)/100:null;
 const output=[];
 if(dailyTable){
  const index=Object.fromEntries(first.map((x,i)=>[x,i]));
  for(const row of rows.slice(1)){
   const day=sleepCsvDay(row?.[0]);if(!day||!Number.isFinite(Date.parse(day+'T12:00:00Z')))continue;
   const rawMean=String(row[index['pulse ox']]??'').trim(),mean=validSpO2(sleepCsvNumber(rawMean));
   const decimalDigits=(rawMean.replace(',','.').split('.')[1]||'').replace(/\D/g,'').length;
   const night={day,source:'garmin-sleep-score-csv',sourceLabel:'Garmin Connect · Sleep Score CSV'};
   if(mean!==null){night.sleepSpO2Mean=mean;night.sleepSpO2MeanPrecision=Math.min(3,decimalDigits);}
   const setNum=(key,value,min,max,precision=2)=>{const n=sleepCsvNumber(value);if(Number.isFinite(n)&&n>=min&&n<=max)night[key]=Math.round(n*10**precision)/10**precision;};
   setNum('sleepScore',row[index.score],0,100,0);setNum('sleepRestingHeartRate',row[index['resting heart rate']],15,250,0);setNum('sleepBodyBatteryChange',row[index['body battery']],-100,100,0);setNum('sleepRespirationMean',row[index.respiration],2,80);
   const duration=sleepCsvMinutes(row[index.duration]);if(duration!==null)night.sleepDurationMinutes=duration;
   const need=sleepCsvMinutes(row[index['sleep need']]);if(need!==null)night.sleepNeedMinutes=need;
   const quality=String(row[index.quality]??'').trim();if(quality&&quality!=='--')night.sleepQuality=quality.slice(0,40);
   const hrvStatus=String(row[index['hrv status']]??'').trim();if(hrvStatus&&hrvStatus!=='--')night.sleepHrvStatus=hrvStatus.slice(0,40);
   const bedtime=String(row[index.bedtime]??'').trim(),wake=String(row[index['wake time']]??'').trim();if(bedtime&&bedtime!=='--')night.sleepBedtimeLocal=bedtime.slice(0,24);if(wake&&wake!=='--')night.sleepWakeTimeLocal=wake.slice(0,24);
   if(Object.keys(night).some(k=>!['day','source','sourceLabel'].includes(k)))output.push(night);
  }
 }else if(detail){
  const pairs=new Map();for(const row of rows.slice(1))if(row?.length>=2)pairs.set(sleepCsvText(row[0]),row[1]);
  const day=sleepCsvDay(pairs.get('date'));
  if(day&&Number.isFinite(Date.parse(day+'T12:00:00Z'))){
   const night={day,source:'garmin-sleep-score-csv',sourceLabel:'Garmin Connect · Sleep Score Tagesbericht'};
   const rawMean=String(pairs.get('avg spo2')??'').trim(),mean=validSpO2(sleepCsvNumber(rawMean)),min=validSpO2(sleepCsvNumber(pairs.get('lowest spo2')));
   if(mean!==null){night.sleepSpO2Mean=mean;night.sleepSpO2MeanPrecision=Math.min(3,(rawMean.replace(',','.').split('.')[1]||'').replace(/\D/g,'').length);}if(min!==null)night.sleepSpO2Min=min;
   const resp=sleepCsvNumber(pairs.get('avg respiration'));if(Number.isFinite(resp)&&resp>=2&&resp<=80)night.sleepRespirationMean=Math.round(resp*100)/100;
   const heart=sleepCsvNumber(pairs.get('avg overnight heart rate'));if(Number.isFinite(heart)&&heart>=15&&heart<=250)night.sleepHeartRateMean=Math.round(heart);
   const setNum=(key,label,min,max,precision=2)=>{const n=sleepCsvNumber(pairs.get(label));if(Number.isFinite(n)&&n>=min&&n<=max)night[key]=Math.round(n*10**precision)/10**precision;};
   setNum('sleepScore','sleep score',0,100,0);setNum('sleepRestingHeartRate','resting heart rate',15,250,0);setNum('sleepStressAverage','stress avg',0,100);setNum('sleepHrvAverageMs','avg overnight hrv',1,500);setNum('sleepRestlessMoments','restless moments',0,10000,0);setNum('sleepRespirationMin','lowest respiration',2,80);
   setNum('sleepBodyBatteryChange','body battery change',-100,100,0);
   for(const [key,label] of [['sleepDurationMinutes','sleep duration'],['sleepNeedMinutes','sleep need'],['sleepDeepMinutes','deep sleep duration'],['sleepLightMinutes','light sleep duration'],['sleepRemMinutes','rem duration'],['sleepAwakeMinutes','awake time']]){const n=sleepCsvMinutes(pairs.get(label));if(n!==null)night[key]=n;}
   for(const [key,label] of [['sleepQuality','quality'],['sleepHrvStatus','7d avg hrv'],['sleepBreathingVariations','breathing variations']]){const v=String(pairs.get(label)??'').trim();if(v&&v!=='--')night[key]=v.slice(0,60);}
   if(mean!==null||min!==null||Number.isFinite(night.sleepDurationMinutes)||Number.isFinite(night.sleepScore))output.push(night);
  }
 }
 const warning=weeklyAggregate&&!dailyTable&&!detail?'Wochenübersicht enthält keine tagesgenauen SpO₂-Werte; aggregierte Schlafwochen wurden nicht als Nächte importiert.':!output.length?'Keine gültigen, datierten SpO₂-Werte in diesem Sleep-Export gefunden.':'';
 return {recognized:true,nights:output,warning,aggregateOnly:weeklyAggregate&&!dailyTable&&!detail};
}
// Preserve explicitly imported nocturnal oxygen/respiration summaries even if FIT supplies more phase samples.
export function mergeNight204(a,b){if(!a)return {...b};const preferred=(b.stages?.length||0)>=(a.stages?.length||0)?b:a;const out={...preferred};for(const k of ['sleepSpO2Mean','sleepSpO2Min','sleepRespirationMean','sleepRespirationMin','sleepHeartRateMean','sleepScore','sleepRestingHeartRate','sleepBodyBatteryChange','sleepStressAverage','sleepHrvAverageMs','sleepRestlessMoments','sleepDurationMinutes','sleepNeedMinutes','sleepDeepMinutes','sleepLightMinutes','sleepRemMinutes','sleepAwakeMinutes']){let useB=Number.isFinite(b[k]);if(k==='sleepSpO2Mean'&&Number.isFinite(a[k])&&Number.isFinite(b[k])&&Number.isFinite(a.sleepSpO2MeanPrecision)&&Number.isFinite(b.sleepSpO2MeanPrecision)&&a.sleepSpO2MeanPrecision>b.sleepSpO2MeanPrecision)useB=false;const v=useB?b[k]:a[k];if(Number.isFinite(v))out[k]=v;}if(Number.isFinite(a.sleepSpO2MeanPrecision)||Number.isFinite(b.sleepSpO2MeanPrecision))out.sleepSpO2MeanPrecision=Math.max(a.sleepSpO2MeanPrecision||0,b.sleepSpO2MeanPrecision||0);for(const k of ['sleepQuality','sleepHrvStatus','sleepBreathingVariations','sleepBedtimeLocal','sleepWakeTimeLocal','source','sourceLabel'])if(b[k]!==undefined&&b[k]!==null&&b[k]!=='')out[k]=b[k];return out;}
export function garminActivityIdFromFilename(name=''){
 const match=String(name).match(/(?:^|[/\\])activity[_-](\d{8,})(?:(?:\s*\(\d+\))?\.(?:fit|csv))$/i);
 return match?.[1]||null;
}
function mergeGarmin(records){
 const nights=new Map(),hrvs=new Map(),wellness=new Map(),fitness=new Map(),sessions=new Map(),strength=new Map();
 for(const entry of records){const rows=Array.isArray(entry)?entry:entry?.records||[],activityId=entry?.activityId||null;const r=garminWellnessFromRecords(rows);
  if(r.night){nights.set(r.night.day,mergeNight204(nights.get(r.night.day),r.night));}
  if(r.hrv?.day){const former=hrvs.get(r.hrv.day);if(!former||r.hrv.nightAverageMs!==null)hrvs.set(r.hrv.day,r.hrv);}
  for(const d of garminMonitoringFromRecords(rows)){const prev=fitness.get(d.day);fitness.set(d.day,mergeGarminFitness198(prev,d));}
  for(const raw of garminSessionsFromRecords(rows)){const item=activityId?{...raw,activityId}:raw;sessions.set(item.id,item);}
  for(const raw of garminStrengthSessionsFromRecords(rows)){const item=activityId?{...raw,activityId}:raw;strength.set(item.id,mergeStrengthImports(strength.has(item.id)?[strength.get(item.id)]:[],[item])[0]);}
  for(const item of garminStressEnergyFromRecords(rows)){
   const prev=wellness.get(item.at);
   wellness.set(item.at,prev?{at:item.at,stress:item.stress??prev.stress,bodyBattery:item.bodyBattery??prev.bodyBattery}:item);
  }
 }
 return {nights:[...nights.values()],hrvs:[...hrvs.values()],wellness:[...wellness.values()].sort((a,b)=>a.at.localeCompare(b.at)),fitness:[...fitness.values()].sort((a,b)=>a.day.localeCompare(b.day)),sessions:[...sessions.values()].sort((a,b)=>a.start.localeCompare(b.start)),strengthSessions:[...strength.values()].sort((a,b)=>a.start.localeCompare(b.start))};
}
export async function parseGarminFile(bytes,name=''){
 if(isFit(bytes))return mergeGarmin([{records:decodeGarminFit(bytes),activityId:garminActivityIdFromFilename(name)}]);
 if(/\.json$/i.test(name)&&!isZip(bytes)){const data=JSON.parse(new TextDecoder().decode(bytes)),fitness=garminDailySummary198(data),nights=garminSleepJson(data);if(!nights.length&&!fitness.length)throw Error('Keine auswertbaren Schlaf- oder Tagesdaten im Garmin-JSON');return {nights,hrvs:[],wellness:[],fitness,sessions:[],read:1,failed:[]};}
 if(!isZip(bytes))throw Error('Bitte ein Garmin-ZIP oder eine FIT-Datei wählen');
 const {unzip}=await import('fflate');
 const files=await new Promise((resolve,reject)=>unzip(bytes,{filter:file=>(/\.fit$/i.test(file.name)||/(?:sleepData|(?:^|[/_-])UDS|dailySummar(?:y|ies)|dailyHeartRate)[^/]*\.json$/i.test(file.name))&&!file.name.startsWith('__MACOSX/')},(error,result)=>error?reject(error):resolve(result)));
 const entries=Object.entries(files);if(entries.length>MAX_ENTRIES)throw Error('Zu viele FIT-Dateien – Archiv aufteilen');
 let total=0;const records=[],failed=[],historical=[],dailySummaries=[];
 for(const [path,content] of entries){total+=content.byteLength;if(total>MAX_UNPACK)throw Error('Entpackte Daten zu groß – Garmin-Export bitte aufteilen');
  if(/\.json$/i.test(path)){try{const data=JSON.parse(new TextDecoder().decode(content));if(/sleepData\.json$/i.test(path))historical.push(...garminSleepJson(data));else dailySummaries.push(...garminDailySummary198(data));}catch{failed.push(path.split('/').at(-1));}continue;}
  if(!/\.fit$/i.test(path))continue;
  try{records.push({records:decodeGarminFit(content),activityId:garminActivityIdFromFilename(path)});}catch{failed.push(path.split('/').at(-1));}
 }
 const parsed=mergeGarmin(records);
 const fitnessMap=new Map(parsed.fitness.map(r=>[r.day,r]));for(const row of dailySummaries)fitnessMap.set(row.day,mergeGarminFitness198(fitnessMap.get(row.day),row));parsed.fitness=[...fitnessMap.values()].sort((a,b)=>a.day.localeCompare(b.day));
 const nightMap=new Map();for(const n of [...historical,...parsed.nights])nightMap.set(n.day,mergeNight204(nightMap.get(n.day),n));parsed.nights=[...nightMap.values()];
 if(!parsed.nights.length&&!parsed.hrvs.length&&!parsed.wellness.length&&!parsed.fitness.length&&!parsed.sessions.length&&!parsed.strengthSessions.length)throw Error(`Garmin-Archiv enthält keine auswertbaren Schlaf-, HRV-, Stress-, Body-Battery- oder Aktivitätsdaten (${records.length} FIT-Dateien geprüft).`);
 return {...parsed,read:records.length+historical.length,failed};
}
export async function inspectHealthFiles(files,{existingSessions=[],existingStrength=[]}={}){
 if(!files?.length)throw Error('Bitte Dateien auswählen');
 const result={fitdays:[],bodyTape:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:[],garminStrengthUnmatched:[],errors:[],notices:[],processed:0,fileResults:[]};
 const strengthDetails=[];
 if(files.length>75)throw Error('Bitte maximal 75 Dateien gleichzeitig wählen');
 for(const file of files){
  let partial=false;
  try{
   if(file.size>LIMIT_FILE)throw Error('Datei größer als 120 MB – Archiv bitte aufteilen');
   const bytes=new Uint8Array(await file.arrayBuffer());
   // Garmin's per-activity detail files use activity_<id>.csv. Other CSVs
   // (especially long-header Fitdays exports) go directly to their own reader.
   if(/(?:^|[/\\])activity[_-]\d{8,}(?:\s*\(\d+\))?\.csv$/i.test(file.name)&&isGarminStrengthActivityCsv(new TextDecoder('utf-8').decode(bytes.subarray(0,2048)))){
    strengthDetails.push({detail:parseGarminStrengthActivityCsv(new TextDecoder('utf-8').decode(bytes),file.name),fileName:file.name});
   }else if(/\.csv$/i.test(file.name)&&isGarminActivitiesCsv(new TextDecoder('utf-8').decode(bytes.subarray(0,2048)))){
    result.garminSessions.push(...parseGarminActivitiesCsv(new TextDecoder('utf-8').decode(bytes)));
   }else if(/\.(csv|xls|xlsx)$/i.test(file.name)){
    const rows=await readFitdaysRows(bytes),sleepCsv=/\.csv$/i.test(file.name)?parseGarminSleepScoreRows(rows):null;
    if(sleepCsv){result.garminNights.push(...sleepCsv.nights);if(sleepCsv.warning){if(sleepCsv.aggregateOnly)result.notices.push(`${file.name}: ${sleepCsv.warning}`);else{partial=true;result.errors.push(`${file.name}: ${sleepCsv.warning}`);}}}
    else {const tabular=parseFitdaysSmartTapeRows(rows);if(tabular)result.bodyTape.push(...tabular);else result.fitdays.push(...parseFitdaysRows(rows));}
   }else if(isXls(bytes)||/fitdays/i.test(file.name)){
    const tabular=await parseHealthTableFile(bytes);result.fitdays.push(...tabular.fitdays);result.bodyTape.push(...tabular.bodyTape);
   }else{
    const v=await parseGarminFile(bytes,file.name);result.garminNights.push(...v.nights);result.garminHrv.push(...v.hrvs);result.garminWellness.push(...(v.wellness||[]));result.garminFitness.push(...(v.fitness||[]));result.garminSessions.push(...(v.sessions||[]));result.garminStrength.push(...(v.strengthSessions||[]));
    if(v.failed?.length){partial=true;result.errors.push(`${file.name}: ${v.failed.length} FIT-Datei(en) nicht lesbar`);}
   }
   result.processed++;
   result.fileResults.push({name:file.name,status:partial?'partial':'ok'});
  }catch(e){result.errors.push(`${file.name}: ${e.message}`);result.fileResults.push({name:file.name,status:'error',reason:String(e.message||e)});}
 }
 // Multiple overlapping archives and repeated exports are common.
 const unique=(rows,key,prefer=()=>true)=>{const map=new Map();for(const row of rows){const k=key(row),old=map.get(k);if(!old||prefer(old,row))map.set(k,row);}return [...map.values()];};
 result.fitdays=unique(result.fitdays,x=>x.id).sort((a,b)=>a.at.localeCompare(b.at));
 result.bodyTape=unique(result.bodyTape,x=>measurementFingerprint(x)).sort((a,b)=>a.at.localeCompare(b.at)||a.regionId.localeCompare(b.regionId));
 const nightMap=new Map();for(const n of result.garminNights)nightMap.set(n.day,mergeNight204(nightMap.get(n.day),n));result.garminNights=[...nightMap.values()].sort((a,b)=>a.day.localeCompare(b.day));
 result.garminHrv=unique(result.garminHrv,x=>x.day).sort((a,b)=>a.day.localeCompare(b.day));
 result.garminWellness=unique(result.garminWellness,x=>x.at).sort((a,b)=>a.at.localeCompare(b.at));
 const fitnessByDay=new Map();for(const row of result.garminFitness)fitnessByDay.set(row.day,mergeGarminFitness198(fitnessByDay.get(row.day),row));result.garminFitness=[...fitnessByDay.values()].sort((a,b)=>a.day.localeCompare(b.day));
 result.garminSessions=unique(result.garminSessions,x=>x.id).sort((a,b)=>a.start.localeCompare(b.start));
 result.garminStrength=mergeStrengthImports([],result.garminStrength);
 const knownSessions=[...(Array.isArray(existingSessions)?existingSessions:[]),...result.garminSessions];
 const detailMatch=matchGarminStrengthActivityCsvBatch(strengthDetails,knownSessions,[...(Array.isArray(existingStrength)?existingStrength:[]),...result.garminStrength]);
 result.garminStrength.push(...detailMatch.matched);
 result.garminStrengthUnmatched=detailMatch.unmatched.map(item=>({fileName:item.fileName,detail:item.detail}));
 for(const item of detailMatch.unmatched)result.notices.push(`${item.fileName}: Satzdetails erkannt, aber keiner gespeicherten Garmin-Krafteinheit sicher zuzuordnen. Der Import lässt diese Details offen, statt sie einer falschen Einheit zuzuweisen.`);
 result.garminStrength=mergeStrengthImports([],result.garminStrength);
 return result;
}
export function commitHealthImport(s,preview){
 s.healthImports??={fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:[],lastImportAt:null};
 const target=s.healthImports;const merge=(a,b,key,quality=false)=>{const map=new Map();for(const x of [...a,...b]){const old=map.get(key(x));if(!old||!quality||(x.stages?.length||0)>=(old.stages?.length||0))map.set(key(x),x);}return [...map.values()].sort((x,y)=>(x.at||x.day).localeCompare(y.at||y.day));};
 const before=[target.fitdays.length,target.garminNights.length,target.garminHrv.length];
 // Tape circumferences go to existing E2E-encrypted Coach journal, NOT the Health Connect store.
 // Reimports of the same vendor timestamp/region/value are fingerprint-deduplicated.
 let bodyTapeNew=0;for(const row of preview.bodyTape||[]){if(putBodyMeasurement(s,row).status==='created')bodyTapeNew++;}
 // Enriched reimports keep prior optional measurements when the newly supplied
 // file has no such column. Stable identity remains compatible with old Vaults.
 const fitById=new Map((target.fitdays||[]).map(x=>[x.id,x]));
 for(const incoming of preview.fitdays||[]){const older=fitById.get(incoming.id);
  if(!older){fitById.set(incoming.id,incoming);continue;}
  fitById.set(incoming.id,{...older,...incoming,...Object.fromEntries(['bmi','subcutaneousFatPct','whr','waistCm','hipCm','bmrKcal','fatFreeKg','bodyAge','asmi'].map(k=>[k,incoming[k]??older[k]??null]))});
 }
 target.fitdays=[...fitById.values()].sort((a,b)=>a.at.localeCompare(b.at));
 const nightMap=new Map();for(const n of [...(target.garminNights||[]),...(preview.garminNights||[])])nightMap.set(n.day,mergeNight204(nightMap.get(n.day),n));target.garminNights=[...nightMap.values()].sort((a,b)=>a.day.localeCompare(b.day));
 target.garminHrv=merge(target.garminHrv,preview.garminHrv,x=>x.day);
 // Merge by 5-minute timestamp and preserve populated fields from previous imports.
 const points=new Map((target.garminWellness||[]).map(x=>[x.at,x]));
 for(const row of preview.garminWellness||[]){const prior=points.get(row.at);points.set(row.at,prior?{at:row.at,stress:row.stress??prior.stress,bodyBattery:row.bodyBattery??prior.bodyBattery}:row);}
 target.garminWellness=[...points.values()].sort((a,b)=>a.at.localeCompare(b.at));
 const dayMap=new Map((target.garminFitness||[]).map(x=>[x.day,x]));
 for(const row of preview.garminFitness||[]){const old=dayMap.get(row.day);dayMap.set(row.day,mergeGarminFitness198(old,row));}
 target.garminFitness=[...dayMap.values()].sort((a,b)=>a.day.localeCompare(b.day));
 const sessionMap=new Map((target.garminSessions||[]).map(x=>[x.id,x]));for(const row of preview.garminSessions||[])sessionMap.set(row.id,row);
 target.garminSessions=[...sessionMap.values()].sort((a,b)=>a.start.localeCompare(b.start));
 target.garminStrength=mergeStrengthImports(target.garminStrength||[],preview.garminStrength||[]);
 const importedAt=new Date().toISOString();target.lastImportAt=importedAt;target.lastImportedBySource??={};
 const stampSource=(key,rows,dayOf,extras={})=>{if(!rows?.length)return;const days=rows.map(dayOf).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')).sort();target.lastImportedBySource[key]={importedAt,firstMeasurementDay:days[0]||null,lastMeasurementDay:days.at(-1)||null,records:rows.length,...extras};};
 stampSource('sleep',target.garminNights||[],r=>r.day,{spo2Nights:(target.garminNights||[]).filter(r=>Number.isFinite(r.sleepSpO2Mean)||Number.isFinite(r.sleepSpO2Min)).length,lastImportedRecords:(preview.garminNights||[]).length});
 // A recognized weekly Sleep report is still a successful source import even
 // though its averages must not become fabricated nightly observations.
 if(!(preview.garminNights||[]).length&&(preview.notices||[]).some(x=>/wochenübersicht|sleep/i.test(String(x)))){
  const prior=target.lastImportedBySource.sleep||{},days=(target.garminNights||[]).map(r=>r.day).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')).sort();
  target.lastImportedBySource.sleep={...prior,importedAt,firstMeasurementDay:days[0]||prior.firstMeasurementDay||null,lastMeasurementDay:days.at(-1)||prior.lastMeasurementDay||null,lastImportedRecords:0,aggregateOnly:true};
 }
 stampSource('hrv',target.garminHrv||[],r=>r.day,{lastImportedRecords:(preview.garminHrv||[]).length});
 stampSource('wellness',target.garminWellness||[],r=>/^\d{4}-\d\d-\d\d$/.test(r.at||'')?r.at.slice(0,10):'',{lastImportedRecords:(preview.garminWellness||[]).length});
 stampSource('activity',target.garminFitness||[],r=>r.day,{lastImportedRecords:(preview.garminFitness||[]).length});
 stampSource('training',target.garminSessions||[],r=>r.day||String(r.start||'').slice(0,10),{lastImportedRecords:(preview.garminSessions||[]).length});
 stampSource('fitdays',target.fitdays||[],r=>r.day||String(r.at||'').slice(0,10),{lastImportedRecords:(preview.fitdays||[]).length});
 const legacyCounts=[target.fitdays.length-before[0],target.garminNights.length-before[1],target.garminHrv.length-before[2]];
 // Preserve the 3-element legacy return contract for all existing Health integrations.
 Object.defineProperty(legacyCounts,'bodyTapeAdded',{value:bodyTapeNew,enumerable:false});
 return legacyCounts;
}
export function missingGarminDays(nights,today,cap=21){
 const have=new Set(nights.map(x=>x.day)),dates=[];
 if(!nights.length)return [];
 const first=nights.map(x=>x.day).sort().at(-1),start=new Date(first+'T12:00:00Z'),end=new Date(today+'T12:00:00Z');
 for(let d=new Date(start);d<=end&&dates.length<cap;d.setUTCDate(d.getUTCDate()+1))if(!have.has(d.toISOString().slice(0,10)))dates.push(d.toISOString().slice(0,10));
 return dates;
}
/** Recent candidate dates for one-day Garmin Wellness exports; today is still in progress. */
export function recentGarminMissingDays(rows,today,windowDays=14,cap=14){
 if(!/^\d{4}-\d\d-\d\d$/.test(today)||!Array.isArray(rows)||!rows.length)return [];
 const first=rows.map(x=>x?.day).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')&&d<=today).sort()[0];if(!first)return [];
 const from=new Date(Date.parse(today+'T12:00:00Z')-windowDays*86400000),to=new Date(Date.parse(today+'T12:00:00Z')-86400000),have=new Set(rows.map(x=>x?.day)),out=[];
 for(let d=from;d<=to&&out.length<cap;d.setUTCDate(d.getUTCDate()+1)){const day=d.toISOString().slice(0,10);if(day>=first&&!have.has(day))out.push(day);}
 return out;
}
