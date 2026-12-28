import {isOmron69} from './omron-v059269.js';
import {filePeriodMarkup,healthCoverageMarkup,importFilePeriod} from './health-data-coverage-v494.js';
/** Compass 0.5.49 · Read-only, local-first import intake.
 * Classification never commits content; existing importers are the sole writers.
 * No persistent directory handles, background reads, silent cloud uploads, or model calls.
 */
import {detectFinanceFormat} from './finance-account-import.js';
import {importStatusMarkup} from './import-status-v558.js';
import {isGarminStrengthActivityCsv} from './garmin-strength-activity-csv-v059135.js';

export const SMART_IMPORT_SOURCES=Object.freeze([
 {id:'health',label:'Health Daten (Garmin / Fitdays / Smart Tape / OMRON)',hint:'C:\\Users\\kroll\\Documents\\Health Daten'},
 {id:'finance',label:'Konto Daten',hint:'C:\\Users\\kroll\\Documents\\Konto Daten'}
]);
export const SMART_IMPORT_KINDS=Object.freeze({
 omron:'OMRON · Blutdruck',bank:'Bankbuchungen',health:'Garmin / Fitdays / Smart Tape',worktime:'Arbeitszeit-Excel',places:'Google Timeline',project:'Compass-Projektplan',kraken:'Kraken-Export',flatex:'flatex-Depotstand',unknown:'Manuell zuordnen'
});
const MAX_FILE_BYTES=125*1024*1024;
const MAX_HASH_BYTES=12*1024*1024;
const MAX_FILES=2000;
const MAX_TOTAL_BYTES=2*1024*1024*1024;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s||'').toLowerCase();
function jsonMarkers(s){
 const x=s.slice(0,24000);
 if(/"format"\s*:\s*"compass-project-exchange"/i.test(x))return 'project';
 if(/"(?:semanticSegments|timelineObjects)"\s*:/i.test(x)||/"placeVisit"\s*:/.test(x))return 'places';
 if(/"format"\s*:\s*"compass-kraken-readonly-v1"/i.test(x))return 'kraken';
 if(/"(?:ledgers|trades)"\s*:/i.test(x)&&/"(?:balances|asset|currency|pair|trade)"\s*:/i.test(x))return 'kraken';
 if(/"(?:sleepLevels|dailySleepDTO|sleepTimeSeconds|hrvSummary)"\s*:/i.test(x))return 'health';
 return 'unknown';
}
export function detectSmartImport({name='',head='',bytes=null}={}){
 const filename=normalize(name),ext=(filename.match(/\.([a-z0-9]+)$/)||[])[1]||'';
 const data=bytes instanceof Uint8Array?bytes:null;
 const zip=Boolean(data?.length>=4&&data[0]===80&&data[1]===75);
 const ole=Boolean(data?.length>=8&&[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1].every((v,i)=>data[i]===v));
 const fit=Boolean(data?.length>=12&&String.fromCharCode(...data.slice(8,12))==='.FIT');
 if(fit||ole)return {kind:'health',reason:fit?'Garmin-FIT-Kennung':'Fitdays-XLS-Dateikennung',confidence:'high'};
 if(ext==='csv'||ext==='txt'){
  // Fitdays CSVs can have very long quoted column headers. Classify them by
  // their stable vendor filename before any Garmin detail-CSV header probe.
  if(ext==='csv'&&/fitdays/i.test(filename))return {kind:'health',reason:'Fitdays-CSV nach Dateiname – Tabelleninhalt im Fitdays-Importer prüfen',confidence:'high'};
  const first=head.replace(/^\uFEFF/,'').trim();
  if(/^sleep score(?:\s+\d+\s+(?:day|days|week|weeks|month|months))?\s*[,;]/i.test(first)||/^date\s*[,;]\s*avg score\s*[,;].*avg duration/i.test(first))return {kind:'health',reason:'Garmin Sleep Score CSV',confidence:'high'};
  if(isOmron69(first))return {kind:'omron',reason:'OMRON · Blutdruck, Puls und TruRead',confidence:'high'};
  if(isGarminStrengthActivityCsv(first))return {kind:'health',reason:'Garmin-Krafttraining · einzelne Sätze',confidence:'high'};
  if(/^stichtag;isin;bezeichnung;art;stueck;kurs_eur;marktwert_eur;einstand_eur/i.test(first))return {kind:'flatex',reason:'Compass-flatex-Depotspalten',confidence:'high'};
  if(/(?:activity type|aktivitätstyp).{0,150}(?:date|datum)/i.test(first.slice(0,400)))return {kind:'health',reason:'Garmin-Aktivitäten-Spalten',confidence:'high'};
  if(/\bdate\b.{0,150}\bweight\b/i.test(first.slice(0,400)))return {kind:'health',reason:'Fitdays-Spalten',confidence:'high'};
  const format=detectFinanceFormat(first,name);
  if(format!=='unknown')return {kind:'bank',reason:`Bank-/Transaktionsformat: ${format}`,confidence:'high'};
  return {kind:'unknown',reason:'CSV-Spalten keinem unterstützten Importer zugeordnet',confidence:'low'};
 }
 if(ext==='json'){
  const kind=jsonMarkers(head);return {kind,reason:kind==='unknown'?'JSON-Schema nicht eindeutig':`Struktur: ${SMART_IMPORT_KINDS[kind]}`,confidence:kind==='unknown'?'low':'high'};
 }
 if(ext==='xlsx'||ext==='xls'){
  if(/fitdays/i.test(filename))return {kind:'health',reason:'Fitdays-Tabellenexport nach Dateiname – Inhalt im Zielimporter prüfen',confidence:'medium'};
  if(ext==='xlsx'&&/(arbeitszeit|zeiterfassung|time.?tracking|zeitaufzeichnung|stundenliste|stundenaufzeichnung)/i.test(filename))return {kind:'worktime',reason:'Arbeitszeit-Excel nach Dateinamen – Monatsblätter werden in der Vorschau geprüft',confidence:'medium'};
  return {kind:'unknown',reason:'Tabellenformat noch nicht zugeordnet – Arbeitszeit-Excel kann manuell gewählt werden',confidence:'low'};
 }
 if(zip){
  if(/(?:timeline|zeitachse|semantic|location.?history|standort)/i.test(filename))return {kind:'places',reason:'Timeline-ZIP nach Dateiname – Inhalt im Zielimporter prüfen',confidence:'medium'};
  if(/(?:garmin|fitdays|health|wellness|fitness|activity)/i.test(filename))return {kind:'health',reason:'Gesundheits-ZIP nach Dateiname – Inhalt im Zielimporter prüfen',confidence:'medium'};
  return {kind:'unknown',reason:'ZIP-Inhalt nicht eindeutig; manuell zuordnen',confidence:'low'};
 }
 if(ext==='fit')return {kind:'unknown',reason:'FIT-Dateiendung, aber keine gültige FIT-Kennung',confidence:'low'};
 return {kind:'unknown',reason:'Dateityp nicht unterstützt oder nicht sicher erkannt',confidence:'low'};
}
/** Read only ZIP central-directory metadata using bounded slices. No extraction, no upload.
 * A ZIP file signature by itself cannot establish its content or target importer. */
export async function inspectZipDirectory(file){
 const failure=(reason)=>({kind:'unknown',confidence:'low',reason,layout:'zip:unreadable',members:[],memberCount:0});
 if(!file||!Number.isSafeInteger(file.size)||file.size<22)return failure('Leeres oder unvollständiges ZIP');
 const tailStart=Math.max(0,file.size-65557);
 const tail=new Uint8Array(await file.slice(tailStart,file.size).arrayBuffer());
 const eocd=(()=>{for(let i=tail.length-22;i>=0;i--)if(tail[i]===0x50&&tail[i+1]===0x4b&&tail[i+2]===0x05&&tail[i+3]===0x06)return i;return -1;})();
 if(eocd<0)return failure('ZIP-Inhaltsverzeichnis nicht gefunden');
 const view=new DataView(tail.buffer,tail.byteOffset,tail.byteLength);
 const count=view.getUint16(eocd+10,true),length=view.getUint32(eocd+12,true),offset=view.getUint32(eocd+16,true);
 if(count===65535||length===4294967295||offset===4294967295)return failure('ZIP64-Archiv: Inhaltsverzeichnis kann hier nicht gelesen werden');
 if(count>12000||length>1024*1024)return failure('ZIP-Inhaltsverzeichnis zu groß (maximal 12.000 Einträge / 1 MB)');
 if(offset+length>file.size)return failure('ZIP-Inhaltsverzeichnis unvollständig');
 // Some ZIPs contain prepended bytes; compute the directory location relative to EOCD.
 const realOffset=tailStart+eocd-length;
 if(realOffset<0||realOffset+length>file.size)return failure('ZIP-Inhaltsverzeichnis außerhalb der Datei');
 const data=realOffset>=tailStart?tail.slice(realOffset-tailStart,realOffset-tailStart+length):new Uint8Array(await file.slice(realOffset,realOffset+length).arrayBuffer());
 const dv=new DataView(data.buffer,data.byteOffset,data.byteLength), names=[];
 let pos=0;
 for(let i=0;i<count;i++){
  if(pos+46>data.length||dv.getUint32(pos,true)!==0x02014b50)return failure('ZIP-Inhaltsverzeichnis beschädigt');
  const nameLen=dv.getUint16(pos+28,true),extra=dv.getUint16(pos+30,true),comment=dv.getUint16(pos+32,true);
  const end=pos+46+nameLen+extra+comment;
  if(end>data.length)return failure('ZIP-Eintrag unvollständig');
  if(nameLen){const name=new TextDecoder('utf-8',{fatal:false}).decode(data.slice(pos+46,pos+46+nameLen));if(!name.endsWith('/')&&!name.startsWith('__MACOSX/')&&!name.includes('../'))names.push(name.slice(0,300));}
  pos=end;
 }
 if(!names.length)return failure('ZIP enthält keine erkennbaren Dateien');
 const sorted=[...names].sort();
 const extCount=new Map();for(const n of names){const ext=(n.match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase()||'ohne Endung';extCount.set(ext,(extCount.get(ext)||0)+1);}
 const digest=[...extCount].sort((a,b)=>a[0].localeCompare(b[0])).map(([e,n])=>`${n} ${e.toUpperCase()}`).join(', ');
 const containsFit=names.some(n=>/\.fit$/i.test(n)),containsSleep=names.some(n=>/\/??sleepData\.json$/i.test(n));
 const likelyTimeline=names.some(n=>/(?:semantic.?location.?history|timeline|recording.?history|records\.json|semanticSegments)/i.test(n)&&/\.json$/i.test(n));
 const layout='zip:'+ [...extCount.keys()].sort().join('|')+':'+String(containsFit)+':'+String(containsSleep)+':'+String(likelyTimeline);
 const supported=containsFit||containsSleep;
 const fitActivityIds=names.map(n=>n.match(/(?:^|[/\\])activity[_-](\d{8,})(?:\s*\(\d+\))?\.fit$/i)?.[1]).filter(Boolean);
 return {kind:supported?'health':likelyTimeline?'places':'unknown',confidence:supported?'high':likelyTimeline?'medium':'low',reason:supported?`Garmin-ZIP: ${digest}`:likelyTimeline?`Standort-ZIP: ${digest}; Zielimporter prüft Struktur`:`ZIP enthält ${digest}; noch kein passender Parser nachgewiesen`,layout,members:sorted.slice(0,5),fitActivityIds:[...new Set(fitActivityIds)],memberCount:names.length};
}
export function smartImportGroups(entries=[]){
 const groups=new Map();
 for(const [index,e] of entries.entries()){
  const key=e.duplicate?'duplicate':`${e.kind}|${e.layout||'file:'+e.kind+':'+String(e.reason||'')}`;
  if(!groups.has(key))groups.set(key,{key,kind:e.kind,layout:e.layout||'',indexes:[],examples:[],members:[],duplicate:Boolean(e.duplicate)});
  const g=groups.get(key);g.indexes.push(index);if(g.examples.length<3)g.examples.push(e.name);if(!g.members.length&&e.members?.length)g.members=e.members;
 }
 return [...groups.values()].sort((a,b)=>Number(a.duplicate)-Number(b.duplicate)||b.indexes.length-a.indexes.length);
}
/** Explicit backfill: rerun previously imported health ZIPs after parser changes.
 * Still process identical files only once within the same scan. */
export function recheckHealthArchiveEntries(entries=[]){
 const seen=new Set();
 return entries.map(e=>{
  if(e.kind!=='health')return e;
  const digest=e.digest||null;
  const duplicate=Boolean(digest&&seen.has(digest));
  if(digest)seen.add(digest);
  return {...e,duplicate};
 });
}
/** Return previously recognized local Garmin archives that contain FIT files
 * for the given activity_<id>.csv detail exports. These archives can be
 * re-read to recover Activity IDs that older Vault records did not retain.
 */
export async function garminArchivesForStrengthDetails(entries=[],detailEntries=[]){
 const ids=new Set((Array.isArray(detailEntries)?detailEntries:[]).map(e=>String(e?.name||e?.file?.name||'').match(/(?:^|[^0-9])activity[_-](\d{8,})(?=(?:\s*\(\d+\))?\.csv$)/i)?.[1]).filter(Boolean));
 if(!ids.size)return [];
 const wanted=ids;
 const output=[];
 for(const entry of Array.isArray(entries)?entries:[]){
  if(entry?.kind!=='health'||!entry.file||!/\.zip$/i.test(String(entry.name||entry.file.name||'')))continue;
  let ids=Array.isArray(entry.fitActivityIds)?entry.fitActivityIds:[];
  // `members` is intentionally only a short display sample. Re-read the ZIP
  // central directory when older in-memory entries lack the compact ID list.
  if(!ids.length){try{ids=(await inspectZipDirectory(entry.file)).fitActivityIds||[];}catch{ids=[];}}
  if(ids.some(id=>wanted.has(String(id))))output.push(entry);
 }
 return [...new Map(output.map(e=>[e.digest||e.name,e])).values()];
}
export function normalizeImportHistory(value){return (Array.isArray(value)?value:[]).filter(x=>x&&/^[a-f0-9]{64}$/.test(x.digest)&&SMART_IMPORT_KINDS[x.kind]&&x.kind!=='unknown').slice(-1000);}
export function committedSmartImport(history=[],entries=[],kind){
 if(!SMART_IMPORT_KINDS[kind]||kind==='unknown')return normalizeImportHistory(history);
 const out=new Map(normalizeImportHistory(history).map(x=>[x.digest,x]));
 for(const x of entries){if(!/^[a-f0-9]{64}$/.test(x?.digest||''))continue;
  out.set(x.digest,{digest:x.digest,kind,name:String(x.name||'').slice(0,180),at:new Date().toISOString()});}
 return [...out.values()].slice(-1000);
}
export async function inspectSmartFiles(files,history=[]){
 if(!Array.isArray(files)||files.length>MAX_FILES)throw Error(`Maximal ${MAX_FILES} Dateien pro Durchgang.`);
 if(files.some(f=>!f||!Number.isSafeInteger(f.size)||f.size<0||f.size>MAX_FILE_BYTES))throw Error('Eine Datei überschreitet 125 MB oder hat keine gültige Größe.');
 if(files.reduce((s,f)=>s+f.size,0)>MAX_TOTAL_BYTES)throw Error('Bitte höchstens 500 MB pro Durchgang wählen.');
 const seen=new Set(),known=new Set(normalizeImportHistory(history).map(x=>x.digest));const results=[];
 for(const file of files){
  const name=String(file.name||'Datei').slice(0,200);
  const headBytes=new Uint8Array(await file.slice(0,28000).arrayBuffer());
  const text=new TextDecoder('utf-8',{fatal:false}).decode(headBytes);
  const guess=detectSmartImport({name,head:text,bytes:headBytes});
  const zip=headBytes[0]===80&&headBytes[1]===75&&/\.zip$/i.test(name);
  const details=zip?await inspectZipDirectory(file):{};
  const classification=zip?details:guess;
  // Exact SHA-256 for reasonably sized files; large files remain unmarked rather than claiming reliable deduplication.
  const digest=file.size<=MAX_HASH_BYTES?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).map(v=>v.toString(16).padStart(2,'0')).join(''):null;
  const duplicate=Boolean(digest&&(seen.has(digest)||known.has(digest)));
  if(digest)seen.add(digest);
  results.push({name,size:file.size,kind:classification.kind,confidence:classification.confidence,reason:classification.reason,digest,duplicate,file,layout:details.layout||null,members:details.members||[],fitActivityIds:details.fitActivityIds||[],memberCount:details.memberCount||0});
 }
 return results;
}
export async function collectFolderFiles(directory,{maxFiles=MAX_FILES,maxDepth=2}={}){
 if(!directory||typeof directory.values!=='function')throw Error('Kein lesbarer Ordner freigegeben.');
 const files=[],warnings=[];
 const walk=async(handle,depth)=>{
  for await(const entry of handle.values()){
   if(files.length>=maxFiles){if(!warnings.length)warnings.push(`Nur die ersten ${maxFiles} Dateien berücksichtigt; bitte weitere separat auswählen.`);return;}
   if(entry.kind==='directory'){
    if(depth<maxDepth&&entry.name&&!entry.name.startsWith('.'))await walk(entry,depth+1);
   }else if(entry.kind==='file'&&/\.(?:csv|json|zip|fit|xls|xlsx|txt|pdf|ics|gpx|ris|ofx)$/i.test(entry.name||'')){
    try{const file=await entry.getFile();if(file.size<=MAX_FILE_BYTES)files.push(file);else warnings.push(`${entry.name}: größer als 125 MB, übersprungen`);}catch{warnings.push(`${entry.name}: nicht lesbar`);}
   }
  }
 };
 await walk(directory,0);
 return {files,warnings};
}
export function smartImportHubView({entries=[],history=[],folderStatus={},notice='',busy=false,source='',storedCoverage=null,healthPreview=null,healthJob=null,state={},strengthTargets=[]}={}){
 const totals=Object.keys(SMART_IMPORT_KINDS).filter(k=>k!=='unknown').map(k=>[k,entries.filter(e=>e.kind===k&&!e.duplicate).length]).filter(x=>x[1]);
 const groups=smartImportGroups(entries);
 const pending=entries.filter(e=>!e.duplicate).length;const duplicates=entries.filter(e=>e.duplicate).length;
 const healthPeriod=importFilePeriod(entries);const hasHealth=entries.some(e=>e.kind==='health');
 const latestSleep=(healthPreview?.garminNights||[]).filter(n=>/^\d{4}-\d\d-\d\d$/.test(n?.day||'')).sort((a,b)=>a.day.localeCompare(b.day)).at(-1);
 return `<section class="work-card smart49-hub" id="smart-import-hub" aria-label="Smart Import Hub">
 <div class="work-heading"><span>⇩ Smart Import Hub</span><span class="quiet-tag">Lokal · mit Vorschau</span></div>
 <p class="muted-line">Ordner verbinden oder Dateien ablegen. Compass prüft lokal und zeigt vor dem Import, was neu ist. Importiert wird erst nach deiner Bestätigung.</p>
 <details class="smart558-coverage"><summary>Datenaktualität aller Quellen anzeigen</summary>${importStatusMarkup(state)}<p class="muted-line">Smart Tape: ${(state?.nutritionJournal?.bodyMeasures88||[]).filter(x=>x?.source==='fitdays-plus'&&!x.deleted).length} gespeicherte Umfangsmesswerte (verschlüsseltes Coach-Journal).</p></details>
 <div class="smart49-drop" id="smart49-drop" tabindex="0" role="group" aria-label="Dateien zum Smart Import ziehen">
 <label class="secondary-btn smart49-file-btn">Dateien auswählen<input id="smart49-files" type="file" multiple accept=".csv,.json,.zip,.fit,.xls,.xlsx,.txt,.pdf,.ics,.gpx,.ris,.ofx"></label><span>oder Dateien hierher ziehen</span>
 </div>
 <div class="smart49-sources">${SMART_IMPORT_SOURCES.map(x=>`<div class="smart49-source"><div><strong>${x.id==='health'?'⌚':'◈'} ${esc(x.label)}</strong><small>${esc(x.hint)}</small><small>${esc(folderStatus[x.id]||'Ordner nur nach Freigabe lesbar')}</small></div><button type="button" class="secondary-btn" data-action="smart49-pick-folder" data-id="${x.id}" ${busy?'disabled':''}>Ordner ${folderStatus[x.id]?'ändern':'verbinden'}</button><button type="button" class="secondary-btn" data-action="smart49-rescan-folder" data-id="${x.id}" ${!folderStatus[x.id]||busy?'disabled':''}>Prüfen</button></div>`).join('')}</div>
 ${notice?`<p class="muted-line" role="status">${esc(notice)}</p>`:''}
 ${hasHealth?`<div class="smart494-file-period" aria-label="Zeitraum der erkannten Gesundheitsdateien">${filePeriodMarkup(healthPeriod)}<small>Aus Dateinamen abgeleitet – keine Aussage über tatsächlich gespeicherte Messwerte</small></div>`:''}
 ${storedCoverage&&(hasHealth||source==='health'||entries.some(e=>e.kind==='omron'))?`<div class="smart494-stored">${healthCoverageMarkup(storedCoverage)}</div>`:''}
 ${healthJob?`<div id="smart49-health-review" class="health-import-preview smart494-preview" role="status"><strong>Gesundheitsimport · ${healthJob.done}/${healthJob.total}</strong><progress max="${healthJob.total}" value="${healthJob.done}"></progress><p>${esc(healthJob.message)}</p><button class="secondary-btn" type="button" data-action="health-import-stop">Nach diesem Stapel stoppen</button></div>`:''}
 ${healthPreview&&!healthJob?`<div id="smart49-health-review" class="health-import-preview smart494-preview"><strong>Gesundheitsimport prüfen</strong>${healthPreview.bp70?`<p>OMRON · ${healthPreview.bp70.added} neue Einzelmessungen · ${healthPreview.bp70.skipped} Duplikate · ohne TruRead-Mittelwerte</p><label><input type="checkbox" id="bp70-context" checked> Messkontext „zu Hause“ (bei Bedarf abwählen)</label>`:""}${healthPreview.processed?`<p>${healthPreview.processed} Dateien ausgewertet · ${healthPreview.garminNights.length} Garmin-Nächte (${(healthPreview.garminNights||[]).filter(n=>Number.isFinite(n.sleepDurationMinutes)).length} mit Schlafdauer, ${(healthPreview.garminNights||[]).filter(n=>Number.isFinite(n.sleepScore)).length} mit Sleep Score, ${(healthPreview.garminNights||[]).filter(n=>Number.isFinite(n.sleepSpO2Mean)||Number.isFinite(n.sleepSpO2Min)).length} mit SpO₂) · ${(healthPreview.bodyTape||[]).length} Smart-Tape-Messstellen · ${(healthPreview.garminWellness||[]).length} Stress-/Energiepunkte.</p>`:""}${(healthPreview.garminStrengthUnmatched||[]).length?`<div class="health492-coverage"><strong>Garmin-Satzdetails zuordnen</strong><p>Wähle für jede CSV-Datei den passenden gespeicherten Trainingstag. Die Sätze werden gemeinsam übernommen.</p>${healthPreview.garminStrengthUnmatched.map((item,i)=>`<label class="health-manual-strength-row"><span><strong>${esc(item.fileName)}</strong><small>${item.detail?.sets?.length||0} Sätze · ${esc([...new Set((item.detail?.sets||[]).map(s=>s.exercise).filter(Boolean))].slice(0,5).join(', '))}</small></span><select data-garmin-strength-file="${esc(item.fileName)}" aria-label="Trainingstag für ${esc(item.fileName)} auswählen"><option value="">Trainingstag auswählen</option>${strengthTargets.map(t=>`<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('')}</select></label>`).join('')}</div>`:''}${healthPreview.notices?.length?`<div class="health492-coverage"><strong>Hinweise, keine Importfehler</strong><ul>${healthPreview.notices.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:""}${healthPreview.errors?.length?`<p class="error">${healthPreview.errors.length} Datei(en) mit Fehlern: ${healthPreview.errors.slice(0,10).map(esc).join(' · ')}</p>`:""}<p>Vorschaudaten noch nicht gespeichert.</p><div class="health-import-preview-actions"><button type="button" class="primary-btn" data-action="health-import-confirm">${entries.filter(e=>['health','omron'].includes(e.kind)&&!e.duplicate).length} Gesundheitsdateien übernehmen</button><button type="button" class="secondary-btn" data-action="health-import-cancel">Abbrechen</button></div></div>`:''}
 ${entries.length?`<div class="smart49-results"><div class="smart49-overview"><strong>${entries.length} Dateien · ${groups.length} Gruppen</strong><small>${pending} zu prüfen${duplicates?` · ${duplicates} identische Datei(en) bereits erkannt`:''}</small></div>
 ${entries.some(e=>e.kind==='health'&&e.duplicate)?`<button type="button" class="secondary-btn" data-action="smart49-health-backfill" ${busy?'disabled':''}>Ältere Gesundheitsarchive erneut auf fehlende Messwerte prüfen</button>`:''}
 ${totals.filter(([k])=>k!=="omron"||!totals.some(([x])=>x==="health")).map(([kind,count])=>`<button type="button" class="secondary-btn" data-action="smart49-preview-kind" data-id="${kind}" ${busy?'disabled':''}>${kind==="health"&&totals.some(([x])=>x==="omron")?"Gesundheitsdaten inkl. OMRON":esc(SMART_IMPORT_KINDS[kind])} · ${count+(kind==="health"?(totals.find(([x])=>x==="omron")?.[1]||0):0)} →</button>`).join('')}
 <div class="smart49-groups">${groups.map((g,i)=>`<div class="smart49-group"><div class="smart49-group-head"><div><strong>${g.indexes.length} × ${esc(g.indexes.length>1?'gleichartige Dateien':'Datei')} · ${esc(g.duplicate?'bereits erkannt':SMART_IMPORT_KINDS[g.kind])}</strong><small>${esc(g.examples.join(' · '))}${g.indexes.length>3?' …':''}</small><small>${esc(entries[g.indexes[0]]?.reason||'')}</small>${g.members.length?`<small>ZIP-Inhalt z. B.: ${esc(g.members.join(', '))}</small>`:''}</div>${!g.duplicate?`<select data-smart49-group="${i}" aria-label="Importtyp dieser ${g.indexes.length} Dateien gemeinsam festlegen">${Object.entries(SMART_IMPORT_KINDS).map(([key,label])=>`<option value="${key}" ${key===g.kind?'selected':''}>${esc(label)}</option>`).join('')}</select>`:''}</div><details><summary>Einzeldateien ansehen (${g.indexes.length})</summary><div class="smart49-list">${g.indexes.slice(0,30).map(idx=>{const e=entries[idx];return `<div class="smart49-row"><div><strong>${esc(e.name)}</strong><small>${esc(e.reason)} · ${e.size<1024?e.size+' B':e.size<1048576?(e.size/1024).toLocaleString('de-AT',{maximumFractionDigits:1})+' KB':(e.size/1048576).toLocaleString('de-AT',{maximumFractionDigits:1})+' MB'}</small></div>${!e.duplicate?`<select data-smart49-kind="${idx}" aria-label="Importtyp für ${esc(e.name)}">${Object.entries(SMART_IMPORT_KINDS).map(([key,label])=>`<option value="${key}" ${key===e.kind?'selected':''}>${esc(label)}</option>`).join('')}</select>`:''}</div>`}).join('')}${g.indexes.length>30?`<small>${g.indexes.length-30} weitere Dateien in dieser Gruppe; gemeinsame Zuordnung gilt für alle.</small>`:''}</div></details></div>`).join('')}</div>
 <p class="muted-line">Eine Zuordnung gilt für die ganze Gruppe. ZIPs werden anhand ihrer enthaltenen Dateinamen geprüft, nicht automatisch entpackt. Unbekannte Formate bleiben ungeprüft. Die Zielimporte prüfen Inhalte und Dubletten vor dem Speichern. Bereits gespeicherte historische Tage können erneut ergänzt werden.</p>
 <button type="button" class="secondary-btn" data-action="smart49-reset">Liste leeren</button></div>`:`<small class="muted-line">Auch gemischte Stapel sind möglich. Ordnerzugriff funktioniert in unterstützten Desktop-Browsern und nur mit deiner Erlaubnis.</small>`}
 <details class="smart49-help"><summary>Datenschutz & Hintergrundüberwachung</summary><p>Es werden weder Dateiinhalte noch Windows-Verzeichnisse an ChatGPT oder eine externe KI übertragen. Die Dateien verbleiben bis zur Vorschau im Arbeitsspeicher, bestätigte Daten im verschlüsselten Tresor. Nur gehashte, bestätigte Importdateien erscheinen im lokalen Importprotokoll. Windows-Ordner müssen nach einem Neustart erneut freigegeben werden. Eine dauerhafte Überwachung bei geschlossenem Browser benötigt einen separaten lokalen Begleitprozess.</p><small>${normalizeImportHistory(history).length} bestätigte Dateiimporte im lokalen Protokoll</small></details>
 </section>`;
}
