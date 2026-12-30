import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fitdaysInterpretationView,fitdaysBodyTypeZone,resolvedBodyMetrics,fitdaysBodyHistoryWindow} from '../client/src/fitdays-interpretation-v57759402517.js';
const sample={day:'2026-10-29',at:'2026-10-29T07:00:00',weightKg:87.1,bodyFatPct:24.4,visceralFat:8,bmrKcal:1791,fatFreeKg:65.9};
const make=(r=sample,opts={})=>fitdaysInterpretationView([r],{today:'2026-10-30',range:'28',heightCm:184,...opts});
test('Report shows eleven body type cells, Fitdays-style categorical strips, and accurate point',()=>{
 const html=make();
 for(const name of ['Athletes','Muscular fat','Overweight','Muscle','Fit','Slightly fat','Muscular slim','Slim','Invisible fat','Too thin','Thin'])assert.match(html,new RegExp(name));
 assert.equal((html.match(/class="fdi-type-region /g)||[]).length,11);
 for(const section of ['Obesity assessment','Body fat rate','Body type assessment','Other indicators','Visceral fat grade','Basal metabolic rate','Fat-free body weight'])assert.match(html,new RegExp(section));
 assert.match(html,/data-type="overweight"/);
 assert.match(html,/25,7/);assert.match(html,/24,4/);assert.match(html,/1[\s\u00a0.]791/);assert.match(html,/65,9/);
 assert.match(html,/fdi-type-point/);assert.match(html,/fdi-crosshair-y/);assert.match(html,/fdi-crosshair-x/);
 assert.match(html,/fdi-report-segment selected/);
 assert.match(html,/25,0/);assert.match(html,/18,5/);assert.match(html,/20,0/);
 assert.equal(fitdaysBodyTypeZone(25.7,24.4),'Overweight');
});
test('No target is fabricated and no 116% copied from sample screenshot',()=>{
 const s=make();assert.match(s,/Kein Zielgewicht hinterlegt/);assert.doesNotMatch(s,/116\s?%/);
 const withGoal=make(sample,{targetWeightKg:80});assert.match(withGoal,/Zielgewicht 80 kg/);assert.match(withGoal,/108,9/);
});
test('Missing measurements render without fake BMR or explicit manufacturer classification',()=>{
 const html=make({day:sample.day,at:sample.at,weightKg:87.1,bodyFatPct:24.4});
 assert.match(html,/Fettfreie Masse/);assert.match(html,/berechnet/);assert.match(html,/Basal metabolic rate/);
 assert.match(html,/–/);assert.doesNotMatch(html,/1791/);
 assert.match(html,/grafische Annäherung/);assert.match(html,/keine validierte Körpertypdiagnose/);
});
test('Outside diagram bounds has no fake plotted marker; missing BMI uses missing state',()=>{
 assert.equal(fitdaysBodyTypeZone(NaN,24),null);
 assert.equal(fitdaysBodyTypeZone(17,33),null);
 const o=make({...sample,bodyFatPct:34});assert.doesNotMatch(o,/class="fdi-type-point"/);
 const missing=fitdaysInterpretationView([{...sample,bmi:null}],{today:'2026-10-30',heightCm:null});
 assert.match(missing,/BMI wird nicht aus einer angenommenen Körpergröße berechnet/);
});
test('Unexported arm and leg muscle index is omitted; body-type history is available on demand',()=>{
 const records=[
  {...sample,day:'2026-09-04',at:'2026-09-04T18:04:00',bmi:25.2,bodyFatPct:24.8},
  {...sample,day:'2026-10-04',at:'2026-10-04T07:00:00',bmi:24.9,bodyFatPct:23.1},
  {...sample,day:'2026-10-29',at:'2026-10-29T07:00:00',bmi:24.5,bodyFatPct:21.2}
 ];
 const html=fitdaysInterpretationView(records,{today:'2026-10-30',range:'28',heightCm:184});
 assert.doesNotMatch(html,/Muskelindex Arme\/Beine/);
 assert.match(html,/Historische Entwicklung · 3 Monate · 3 Messungen/);
 assert.match(html,/fdi-history-path/);
 assert.match(html,/2026-09-04 → 2026-10-29/);
});
test('Only selected body matrix visualization changes; transformation, configured height, release and original measurements remain',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 const release=readFileSync(new URL('../client/src/compass-release-v57759402519.js',import.meta.url),'utf8');
 assert.match(main,/fitdaysInterpretationView\(state\?\.healthImports\?\.fitdays\|\|\[\],\{today:localDate\(\),range:insightPeriod/);
 assert.match(main,/heightCm:bodyHeightCm,targetWeightKg:/);
 assert.doesNotMatch(main,/heightCm:184,targetWeightKg:/);
 assert.match(main,/\+bodyTransformationView\(state,/);
 assert.match(main,/\+healthBodyView\(/);
 assert.match(release,/0\.5\.92\.155/);
 const b=JSON.stringify(sample);make();assert.equal(JSON.stringify(sample),b);
 assert.equal(resolvedBodyMetrics(sample,184).bmiOrigin,'computed');
});
test('Body type history defaults to three months, offers longer windows, and colors total-history years',()=>{
 const records=[
  {...sample,day:'2024-09-04',at:'2024-09-04T07:00:00',bmi:25.2,bodyFatPct:24.8},
  {...sample,day:'2025-12-29',at:'2025-12-29T07:00:00',bmi:25.0,bodyFatPct:23.8},
  {...sample,day:'2026-03-29',at:'2026-03-29T07:00:00',bmi:24.9,bodyFatPct:23.1},
  {...sample,day:'2026-09-29',at:'2026-09-29T07:00:00',bmi:24.7,bodyFatPct:22.3},
  {...sample,day:'2026-12-29',at:'2026-12-29T07:00:00',bmi:24.5,bodyFatPct:21.2}
 ];
 assert.deepEqual(fitdaysBodyHistoryWindow(records,'3m').map(x=>x.day),['2026-09-29','2026-12-29']);
 assert.equal(fitdaysBodyHistoryWindow(records,'6m').length,2);
 assert.equal(fitdaysBodyHistoryWindow(records,'9m').length,3);
 assert.equal(fitdaysBodyHistoryWindow(records,'1y').length,4);
 assert.equal(fitdaysBodyHistoryWindow(records,'all').length,5);
 const recent=fitdaysInterpretationView(records,{today:'2026-12-29',range:'all',heightCm:184});
 assert.match(recent,/Historische Entwicklung · 3 Monate · 2 Messungen/);
 assert.match(recent,/data-id="6m"/);assert.match(recent,/data-id="9m"/);assert.match(recent,/data-id="1y"/);assert.match(recent,/data-id="all"/);
 const all=fitdaysInterpretationView(records,{today:'2026-12-29',range:'all',heightCm:184,bodyHistoryPeriod:'all'});
 assert.match(all,/Historische Entwicklung · Gesamt · 5 Messungen/);
 assert.match(all,/2024/);assert.match(all,/2025/);assert.match(all,/2026/);
 assert.match(all,/fdi-history-year/);assert.match(all,/fdi-history-legend/);
});
