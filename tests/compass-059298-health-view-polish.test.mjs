import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {healthspanView191} from '../client/src/healthspan-v059191.js';
import {nutritionCoachDashboard52} from '../client/src/nutrition-coach-v059152.js';

const source=path=>readFileSync(resolve(fileURLToPath(new URL('..',import.meta.url)),path),'utf8');
test('health subviews start at their cards without repeated section headings',()=>{
 const body=healthspanView191({healthImports:{fitdays:[{day:'2026-12-13',at:'2026-12-13T08:00:00',weightKg:80,bodyFatPct:20}]}},{today:'2026-12-13',healthTab:'body'});
 assert.doesNotMatch(body,/<h3>Körperzusammensetzung &amp; V-Taper<\/h3>/);
 const recovery=healthspanView191({healthImports:{garminNights:[{day:'2026-12-13',sleepMinutes:480}],garminHrv:[{day:'2026-12-13',nightAverageMs:50}]}},{today:'2026-12-13',healthTab:'recovery'});
 assert.doesNotMatch(recovery,/<h3>(?:Metabolic Intelligence|Erholung &amp; Energie|HRV &amp; Belastung im Verlauf)<\/h3>/);
});
test('clinical and experiment sections keep their explanatory details below the data',()=>{
 const labs=healthspanView191({}, {today:'2026-12-13',healthTab:'labs'});
 assert.doesNotMatch(labs,/<h3>[^<]*(?:Nährstoffversorgung|Labor-Empfehlungen)/);
 assert.match(labs,/Zeitraum, Referenzen &amp; Methodik/);
 const experiments=healthspanView191({}, {today:'2026-12-13',healthTab:'experiments'});
 assert.doesNotMatch(experiments,/<h3>Personal Health Experiments<\/h3>/);
 assert.match(experiments,/Neues Personal Health Experiment planen/);
});
test('nutrition overview leads with its interpretation, without a period-count preamble',()=>{
 const day='2026-12-13';
 const state={nutritionJournal:{entries:[{id:'one',foodId:'food',at:day+'T08:00:00',amount:'100 g'}],customFoods:[{id:'food',title:'Haferflocken',group:'Getreide',unit:'g',defaultAmount:'100 g',nutrients:{kcal:380,protein:13}}]}};
 const html=nutritionCoachDashboard52(state,{days:28,anchor:day,today:day});
 assert.ok(html.indexOf('Was sagen mir die Daten?')<html.indexOf('Ernährungsverlauf'));
 assert.doesNotMatch(html,/protokollierte Tage · .*Einträge im Zeitraum/);
});
test('experiments period controls disclose that their own intervention dates define the view',()=>{
 const main=source('client/src/main-full-v57759402510.js');
 assert.match(main,/const periodIndependent=insightTab==='healthspan'&&healthspanTab205==='experiments'/);
 assert.match(main,/Experimente werden nach ihren eigenen Laufzeiten ausgewertet/);
});
test('volume charts explain why provisional MV and MEV bands do not force set increases',()=>{
 const chart=source('client/src/strength-premium-v57738.js');
 assert.match(chart,/kein automatischer Satzauftrag/);
 assert.match(chart,/derzeit nicht aus MV\/MEV\/MRV abgeleitet/);
});
