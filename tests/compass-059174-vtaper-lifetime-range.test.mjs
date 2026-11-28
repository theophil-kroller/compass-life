import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vtaperOverviewModel141,vtaperOverviewHtml141,vtaperDayOptions174} from '../client/src/vtaper-overview-v059141.js';
import {vtaperOverlayPanel143} from '../client/src/vtaper-overlay-v059143.js';
const dates=['2026-10-30','2026-11-04','2026-11-19','2026-11-29'];
const levels={shoulder:[120,121,122,123],waist:[90,90,88,87.8],chest:[102,102.4,103.3,104.7],hip:[99,99.2,99.3,99.4]};
const model=()=>({series:Object.entries(levels).map(([id,values])=>({id,points:dates.map((day,i)=>({day,at:day+'T07:15:00Z',valueCm:values[i],source:'fitdays-plus',method:'smart-tape',protocol:'Fitdays+ Smart Tape',qualityStatus:'confirmed'}))})),workoutCheckins:[]});
const build=(options={})=>vtaperOverviewModel141(model(),null,options);
test('recent mode preserves last two distinct dates and lifetime summary remains visible',()=>{
 const m=build();assert.equal(m.comparisonMode,'recent');assert.equal(m.first.day,'2026-11-19');assert.equal(m.latest.day,'2026-11-29');
 assert.equal(m.measures.find(x=>x.id==='shoulder').change,1);assert.equal(m.total.shoulderCm,3);assert.equal(m.total.waistCm,-2.2);
 assert.equal(m.total.first.day,'2026-10-30');assert.equal(m.total.last.day,'2026-11-29');
 const html=vtaperOverviewHtml141(m);assert.match(html,/GESAMTENTWICKLUNG/);assert.match(html,/Dein gesamter Ratio-Verlauf/);
 assert.match(html,/30\.10\.2026/);assert.match(html,/29\.11\.2026/);assert.match(html,/data-action="vtaper-compare-mode"/);
 assert.match(html,/Letzte Messung/);assert.match(html,/Seit Beginn/);assert.match(html,/Zeitraum wählen/);
});
test('total mode chooses first ever complete paired measurement for both numerical and silhouette comparison',()=>{
 const m=build({comparisonMode:'total'});assert.equal(m.first.day,'2026-10-30');assert.equal(m.latest.day,'2026-11-29');
 assert.equal(m.measures.find(x=>x.id==='shoulder').change,3);assert.equal(m.measures.find(x=>x.id==='waist').change,-2.2);
 assert.equal(m.ratioPct,m.total.ratioPct);
 const html=vtaperOverviewHtml141(m);assert.match(html,/Gesamtvergleich seit der ersten Messung/);assert.match(html,/30\.10\.2026 bis 29\.11\.2026/);
 assert.match(html,/Vorher \(2026-10-30\)/);assert.match(html,/Aktuell \(2026-11-29\)/);
});
test('custom mode uses selected measurement dates and calculates exact ratio + all regions from same sessions',()=>{
 const m=build({comparisonMode:'custom',fromDay:'2026-11-04',toDay:'2026-11-19'});
 assert.equal(m.first.day,'2026-11-04');assert.equal(m.latest.day,'2026-11-19');assert.equal(m.measures.find(x=>x.id==='shoulder').change,1);
 assert.equal(m.measures.find(x=>x.id==='chest').change,.9);
 const html=vtaperOverviewHtml141(m);assert.match(html,/data-vtaper-bound="from"/);assert.match(html,/data-vtaper-bound="to"/);
 assert.match(html,/value="2026-11-04" selected/);assert.match(html,/value="2026-11-19" selected/);
 assert.match(html,/Vorher \(2026-11-04\)/);assert.match(html,/Aktuell \(2026-11-19\)/);
});
test('invalid reversed or identical date ranges never fabricate a difference, while lifetime metrics remain',()=>{
 for(const [fromDay,toDay] of [['2026-11-29','2026-11-04'],['2026-11-19','2026-11-19']]){
  const m=build({comparisonMode:'custom',fromDay,toDay});assert.equal(m.comparable,false);assert.equal(m.ratioDelta,null);assert.equal(m.first,null);
  assert.equal(m.total.shoulderCm,3);assert.match(vtaperOverviewHtml141(m),/Startdatum muss vor dem Enddatum liegen/);
 }
});
test('same-day duplicate is treated as one displayed date, latest record represents that date',()=>{
 const tape=model(),date='2026-11-29';for(const entry of tape.series)entry.points.push({...entry.points.at(-1),at:date+'T18:15:00Z',valueCm:entry.points.at(-1).valueCm+.1});
 const m=vtaperOverviewModel141(tape);assert.equal(m.daySessions.length,4);assert.equal(m.latest.at,date+'T18:15:00Z');assert.equal(m.total.last.at,m.latest.at);
 assert.equal(vtaperDayOptions174(m.sessions).length,4);assert.equal((vtaperOverviewHtml141(m).match(/<circle /g)||[]).length,4);
});
test('incomplete and questionable source data excluded and no source mutation',()=>{
 const tape=model(),before=structuredClone(tape);const m=vtaperOverviewModel141(tape,{range:'28'});vtaperOverviewHtml141(m);
 assert.deepEqual(tape,before);assert.equal(m.daySessions.length,4);
 tape.series.find(x=>x.id==='waist').points[0].qualityStatus='questionable';
 assert.equal(vtaperOverviewModel141(tape).total.first.day,'2026-11-04');
});
test('real entrypoint wires compare mode and select controls with no vault mutation',()=>{
 const src=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(src,/action==='vtaper-compare-mode'/);assert.match(src,/data-vtaper-bound/);assert.match(src,/vtaperCompareFrom174=el.value/);
 assert.match(src,/vtaperCompareTo174=el.value/);assert.match(src,/comparisonMode:vtaperCompareMode174/);
 const css=readFileSync(new URL('../client/src/vtaper-overview-v059141.css',import.meta.url),'utf8');assert.match(css,/vt174-lifetime/);assert.match(css,/vt174-mode.is-current/);
});
