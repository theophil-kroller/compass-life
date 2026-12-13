import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {insights750TargetForGroup,insights750Subtabs} from '../client/src/insights-navigation-v57750.js';
import {insightsStatus292} from '../client/src/insights-status-v059292.js';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const source=path=>readFileSync(resolve(root,path),'utf8');

test('Insights lazy loading rerenders the active route on its first completed load',()=>{
 const main=source('client/src/main-full-v57759402510.js');
 assert.match(main,/if\(tab===kind\)render\(\);\s*\}\)\.catch\(err=>\{[\s\S]*?if\(tab===kind\)render\(\);/);
 assert.doesNotMatch(main,/Das GTD-Arbeitssystem bleibt davon unabhängig/);
 assert.match(main,/const start=\(\)=>\{if\(tab===kind\)compass54Load\(kind\);\};/);
});

test('Health group opens Training & Performance and marks its selected subtab',()=>{
 const target=insights750TargetForGroup('health','healthspan');
 assert.equal(target,'strength');
 const nav=insights750Subtabs('strength','strength');
 assert.match(nav,/data-id="strength"[^>]*class="ins750-subtab is-active"/);
});

test('period controls stay at the same leading edge and muscle chart headings can wrap',()=>{
 const css=source('client/src/project-workspace-v57758.css');
 assert.match(css,/\.premium751 \.insight-workspace>\.insight-view-header\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/\.premium751 \.insight-workspace>\.insight-view-header \.insight-periods\{grid-row:1/);
 assert.match(css,/\.premium751 \.insight-workspace>\.insight-view-header \.insight-heading-main\{grid-row:2/);
 const chart=source('client/src/strength-hypertrophy-v059277.css');
 assert.match(chart,/\.str277-insight-title\{display:flex;flex-wrap:wrap/);
 assert.match(chart,/\.str277-legend span\{display:inline-flex/);
});

test('missing optional safety record does not throw during status derivation or turn into an alert',()=>{
 const status=insightsStatus292({strengthJournal:{}},null,'2026-12-13');
 assert.equal(status.strength.tone,'unknown');
 const main=source('client/src/main-full-v57759402510.js');
 assert.match(main,/todayTrainingSnapshotOpen292=true/);
 assert.match(main,/data-training-snapshot-disclosure/);
});
