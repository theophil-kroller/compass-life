import test from 'node:test';
import assert from 'node:assert/strict';
import {vtaperOrientation75,VTAPER_ORIENTATION_BANDS75,vtaperOverviewHtml141,vtaperOverviewModel141} from '../client/src/vtaper-overview-v059141.js';

test('orientation bands have explicit readable boundaries without presenting them as medical norms',()=>{
 assert.equal(VTAPER_ORIENTATION_BANDS75.length,5);
 for(const [ratio,index] of [[1.0,0],[1.1499,0],[1.15,1],[1.22,1],[1.249,1],[1.25,2],[1.349,2],[1.35,3],[1.449,3],[1.45,4],[1.618,4]]){
  assert.equal(vtaperOrientation75(ratio).index,index,`ratio ${ratio}`);
 }
 assert.equal(vtaperOrientation75(1.22).band.label,'Leichter V-Taper');
 assert.equal(vtaperOrientation75(1.22).nextThreshold,1.25);
 assert.equal(vtaperOrientation75(1.7).nextThreshold,null);
 assert.equal(vtaperOrientation75(NaN).band,null);
 assert.equal(vtaperOrientation75(null).band,null);
});
const date=(day)=>day+'T08:00:00Z';
const fakeTape=()=>({series:[
 {id:'shoulder',points:[{day:'2026-11-19',at:date('2026-11-19'),valueCm:115},{day:'2026-11-29',at:date('2026-11-29'),valueCm:122}]},
 {id:'waist',points:[{day:'2026-11-19',at:date('2026-11-19'),valueCm:100},{day:'2026-11-29',at:date('2026-11-29'),valueCm:100}]}
]});
test('V-taper orientation contains last complete ratio, suitable label and disclaims research normalization',()=>{
 const m=vtaperOverviewModel141(fakeTape());
 const html=vtaperOverviewHtml141(m);
 assert.match(html,/Wie ausgeprägt ist dein V-Taper/);
 assert.match(html,/1,220/);
 assert.match(html,/Leichter V-Taper/);
 assert.match(html,/Nächste Orientierung ab 1,25/);
 assert.match(html,/keine wissenschaftlich validierten Normwerte/);
 assert.match(html,/1,618 gilt nicht als wissenschaftlich belegtes Ideal/);
 assert.match(html,/Schulter-/);
 assert.match(html,/29\.11\.2026/);
 assert.match(html,/vt175-marker/);
});
test('custom historical range retains orientation of current check-in, not an old range',()=>{
 const m=vtaperOverviewModel141(fakeTape(),null,{comparisonMode:'custom',fromDay:'2026-11-19',toDay:'2026-11-19'});
 const html=vtaperOverviewHtml141(m);
 assert.equal(m.comparable,false);
 assert.match(html,/1,220 · Leicht/);
 assert.match(html,/29\.11\.2026/);
});
test('empty or insufficient measurements gracefully render without claiming a score',()=>{
 const html=vtaperOverviewHtml141(vtaperOverviewModel141({series:[]}));
 assert.match(html,/Sobald Schultern und Taille im selben Check-in vorliegen/);
 assert.doesNotMatch(html,/class="vt175-marker"/);
});
