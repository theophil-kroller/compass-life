/** Generic historical laboratory archive. Private records are imported locally, not bundled. */
export const LAB_ARCHIVE_SCHEMA='compass_lab_archive_v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))throw Error('Ungültiger Text im Laborimport.');return v;};
const clean=r=>({id:r.id,day:r.day,label:r.label,unit:r.unit,value:r.value,reference:r.reference,source:r.source,note:r.note});
export function parseLabArchive192(input,today){
 if(!dateOK(today)||!input||input.schema!==LAB_ARCHIVE_SCHEMA||!Array.isArray(input.records)||input.records.length<1||input.records.length>10000)throw Error('Unbekanntes Laborarchiv-Format (compass_lab_archive_v1 erwartet).');
 const ids=new Set();return input.records.map(r=>{
  if(!r||typeof r!=='object'||Array.isArray(r)||!dateOK(r.day)||r.day<'1900-01-01'||r.day>today||typeof r.value!=='number'||!Number.isFinite(r.value))throw Error('Ungültiges Messdatum oder ungültiger Laborwert.');
  const id=text(r.id,150,true);if(!/^[a-zA-Z0-9._:-]+$/.test(id)||ids.has(id))throw Error('Ungültige oder doppelte Labor-ID im Import.');ids.add(id);
  return clean({id,day:r.day,label:text(r.label,180,true),unit:text(r.unit,80),value:r.value,reference:text(r.reference??'',240),source:text(r.source,300,true),note:text(r.note??'',500)});
 });
}
export function labArchiveRows192(state){return Array.isArray(state?.healthspan191?.labArchive192)?state.healthspan191.labArchive192:[];}
export function importLabArchive192(state,input,today){
 if(!state||typeof state!=='object')throw Error('Tresor fehlt.');
 const rows=parseLabArchive192(input,today),old=labArchiveRows192(state),box=state.healthspan191;
 if(box&&(box.version!==1||!Array.isArray(box.measurements)||(box.labArchive192!==undefined&&!Array.isArray(box.labArchive192))))throw Error('Unbekanntes Healthspan-Datenformat.');
 const existing=new Map(old.map(r=>[r.id,r])),added=[];let skipped=0;
 for(const row of rows){const prev=existing.get(row.id);if(prev){if(JSON.stringify(clean(prev))!==JSON.stringify(row))throw Error('Labor-ID-Konflikt. Kein Eintrag wurde geändert.');skipped++;}else added.push(row);}
 if(old.length+added.length>50000)throw Error('Laborarchiv zu groß.');
 if(added.length){state.healthspan191??={version:1,profile:{},measurements:[]};state.healthspan191.labArchive192=[...old,...added];}
 return {added:added.length,skipped};
}
export function deleteLabArchive192(state,id){const box=state?.healthspan191;if(!Array.isArray(box?.labArchive192))return false;const i=box.labArchive192.findIndex(r=>r.id===id);if(i<0)return false;box.labArchive192.splice(i,1);return true;}
// Explicit, conservative name/unit pairs. No guessed units or conversion of ambiguous GFR, ferritin, etc.
const map=[['Cholesterin','mg/dl','totalChol'],['HDL-Cholesterin','mg/dl','hdl'],['LDL-Cholesterin','mg/dl','ldl'],['Triglyceride','mg/dl','triglycerides'],['Glucose','mg/dl','glucose'],['Kreatinin','mg/dl','creatinine'],['CRP','mg/l','crp'],['Hämoglobin A1c','%','hba1c'],['Leukozyten','Gi/l','wbc'],['Leukozyten','G/l','wbc'],['Lymphozyten rel.','%','lymphocytes'],['MCV','fl','mcv'],['RDW-CV','%','rdw'],['AP','U/l','alp']];
const norm=s=>String(s??'').trim().toLowerCase();
const pairs=new Map(map.map(([l,u,k])=>[norm(l)+'|'+norm(u),k]));
export function archiveClinicalProjection192(state,defs,today){return labArchiveRows192(state).flatMap(r=>{const kind=pairs.get(norm(r.label)+'|'+norm(r.unit)),def=kind&&defs[kind];if(!def||!dateOK(r.day)||r.day>today||!Number.isFinite(r.value)||r.value<def[2]||r.value>def[3])return [];return [{id:'archive:'+r.id,kind,day:r.day,value:r.value,unit:def[1],source:r.source,note:[r.reference,r.note].filter(Boolean).join(' · '),createdAt:'',archive:true}];});}
export function labArchiveGroups192(state){const groups=new Map();for(const r of labArchiveRows192(state)){const key=norm(r.label)+'|'+norm(r.unit);if(!groups.has(key))groups.set(key,{label:r.label,unit:r.unit,rows:[]});groups.get(key).rows.push(r);}return [...groups.values()].sort((a,b)=>a.label.localeCompare(b.label,'de')).map(g=>({...g,rows:g.rows.sort((a,b)=>b.day.localeCompare(a.day)||a.id.localeCompare(b.id))}));}
const fmt=v=>Number.isFinite(v)?v.toLocaleString('de-AT',{maximumFractionDigits:6}):'—';
function plot(rows,label){if(rows.length<2)return '';const sorted=[...rows].reverse(),dates=sorted.map(r=>Date.parse(r.day)),values=sorted.map(r=>r.value),a=Math.min(...dates),b=Math.max(...dates),lo=Math.min(...values),hi=Math.max(...values);return `<svg viewBox="0 0 300 76" role="img" aria-label="${esc(label)} · einzelne Messpunkte" style="width:100%;max-width:350px;color:#b8944e"><title>${esc(label)} · keine Interpolation</title>${sorted.map((r,i)=>`<circle cx="${12+(a===b?.5:(dates[i]-a)/(b-a))*276}" cy="${12+(lo===hi?.5:(hi-values[i])/(hi-lo))*50}" r="3" fill="currentColor"><title>${esc(r.day)}: ${fmt(r.value)} ${esc(r.unit)}</title></circle>`).join('')}</svg>`;}
export function labArchiveView192(state){const rows=labArchiveRows192(state),groups=labArchiveGroups192(state),days=[...new Set(rows.map(r=>r.day))].sort();return `<details class="hs191-panel" open><summary>Laborarchiv · ${rows.length} Werte · ${days.length} Messtage</summary><p>${days.length?esc(days[0])+' bis '+esc(days.at(-1)):'Noch keine historischen Laborwerte.'} · ${groups.length} Parameter/Einheiten-Reihen. Historische Ergebnisse sind keine aktuellen Befunde.</p><form id="hs192-archive-import" class="hs191-form"><label>Private Laborarchiv-Datei (JSON)<input type="file" name="archive" accept=".json,application/json" required></label><button class="secondary-btn" type="submit">Datei prüfen &amp; importieren</button></form><p class="hs191-muted">Die Datei wird lokal gelesen und nach Bestätigung im verschlüsselten Tresor gespeichert. Gleiche Import-ID wird nicht nochmals gespeichert; unterschiedliche Messungen am selben Tag bleiben erhalten. Referenzen stammen aus der jeweiligen Quelle. Keine automatische medizinische Bewertung oder Einheitenumrechnung.</p>${groups.length?`<div class="hs191-history">${groups.map(g=>`<details class="hs191-panel"><summary>${esc(g.label)} (${esc(g.unit||'Einheit nicht angegeben')}) · ${g.rows.length} Messungen</summary>${plot(g.rows,g.label)}${g.rows.map(r=>`<article><div><strong>${esc(r.day)} · ${fmt(r.value)} ${esc(r.unit)}</strong><small>${esc(r.reference||'Kein Referenzbereich angegeben')}</small><small>${esc(r.source)} ${esc(r.note)}</small></div><button type="button" class="secondary-btn" data-hs192-delete="${esc(r.id)}">Löschen</button></article>`).join('')}</details>`).join('')}</div>`:''}</details>`;}
