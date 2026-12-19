import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bpPairedTrend122} from '../client/src/bp-dashboard-v059270.js';
const row=(day,time,systolic,diastolic)=>({day,measurementTime:time,systolic,diastolic,context:'home'});
test('BP insight compares only dates with both morning and evening sessions',()=>{
 const days=['2026-12-13','2026-12-14','2026-12-15','2026-12-16'];
 const rows=days.flatMap((d,i)=>[row(d,'07:00',100+i,60+i),row(d,'22:00',110+i,66+i)]);
 const html=bpPairedTrend122(rows,'2026-12-16');
 assert.match(html,/An 4 Tagen mit Morgen- und Abendmessung/);
 assert.match(html,/\+10\/\+6 mmHg gegenüber dem Morgen/);
 assert.doesNotMatch(html,/Diagnose|Kausal|klinisch/i);
});
test('BP chart sizing overrides the generic card icon height cap',()=>{
 const css=fs.readFileSync(new URL('../client/src/healthspan-v059191.css',import.meta.url),'utf8');
 assert.match(css,/\.bp118-chart-pair \.bp79-slots-chart\{max-height:none!important/);
});
