import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bpModel209,bloodPressureView209} from '../client/src/healthspan-cardio-v059209.js';
import {smartImportHubView} from '../client/src/smart-import-hub-v49.js';
const today='2026-01-03';
const row=(day,measurementTime,context='home')=>({kind:'bp',unit:'mmHg',day,measurementTime,context,systolic:125,diastolic:74,pulse:65,source:'OMRON'});
test('afternoon readings are not an evening protocol; OMRON defaults to home context',()=>{
 const clinical=[row(today,'15:01','unknown'),row(today,'15:02','unknown')];
 const m={today,clinical,profile:{birthDate:'1982-01-12'},metrics:[{id:'hrv',allRows:[{day:today,value:48}]}]};
 const html=bloodPressureView209(m);
 for(const label of ['Zu Hause','Mit 43 Jahren','48 ms','Morgen','Abend','Zusätzliche Tagesmessungen'])assert.ok(html.includes(label),label);
 assert.doesNotMatch(html,/bp70-home|Messort für OMRON prüfen/);
 assert.equal(bpModel209(m).category,null);
});
test('home dashboard presents morning and evening separately without misleading connection lines',()=>{
 const clinical=['2026-01-01','2026-01-02',today].flatMap(d=>[
  {...row(d,'07:00'),systolic:108,diastolic:68},
  {...row(d,'07:02'),systolic:106,diastolic:67},
  {...row(d,'22:00'),systolic:111,diastolic:70},
  {...row(d,'22:02'),systolic:109,diastolic:69}
 ]);
 const html=bloodPressureView209({today,clinical,profile:{birthDate:'1982-01-12',sex:'male'},span:'7'});
 for(const label of ['Morgen','Abend','Letzte Messsitzung','7-Tage-Mittel','Sitzungen an 3 Tagen','Verlauf · Morgen und Abend'])assert.ok(html.includes(label),label);
 assert.match(html,/106,?\s*\/\s*67/);
 assert.equal((html.match(/class="bp79-slots-chart"/g)||[]).length,4);
 assert.match(html,/RKI-Altersgruppenmittel/);
 assert.match(html,/stroke-dasharray="6 5"/);
 assert.match(html,/ohne Verbindungslinien/);
 assert.doesNotMatch(html,/Verlauf als Diagramm ansehen/);
});
test('category only with morning and evening pairs',()=>{
 const clinical=['2026-01-01','2026-01-02',today].flatMap(d=>['07:00','07:02','18:00','18:01'].map(t=>row(d,t)));
 assert.equal(bpModel209({today,clinical}).category,'elevated');
 clinical.at(-1).measurementTime='18:06';
 assert.equal(bpModel209({today,clinical}).category,null);
});
test('mixed import has a single health review and confirm action',()=>{
 const entries=['omron','health'].map(kind=>({kind,name:kind+'.csv',size:50,reason:kind}));
 const html=smartImportHubView({entries,healthPreview:{processed:1,garminNights:[],bp70:{added:2,skipped:0}}});
 assert.equal(html.match(/data-action="smart49-preview-kind"/g).length,1);
 assert.equal(html.match(/data-action="health-import-confirm"/g).length,1);
 assert.match(html,/2 Gesundheitsdateien übernehmen/);
 assert.match(html,/bp70-context/);
});
import {todayBP70} from '../client/src/bp-today-v059270.js';
test('Today card distinguishes single readings, confirmed series, explicit device indicators and stale records',()=>{
 const r=row(today,'15:03','unknown'),s={healthspan191:{measurements:[r]}};
 assert.match(todayBP70(s,today),/Noch keine vollständige Heimserie/);
 assert.doesNotMatch(todayBP70(s,today),/Messort/);
 assert.doesNotMatch(todayBP70(s,today),/AFib/);
 r.diastolic=55;
 assert.match(todayBP70(s,today),/Niedriger Einzelwert/);
 r.afibIndicator='yes';r.systolic=186;
 assert.match(todayBP70(s,today),/144.*AFib/);
 assert.doesNotMatch(todayBP70(s,'2026-01-04'),/144|AFib/);
 assert.equal(todayBP70(s,'2026-02-01'),'');
 s.healthspan191.measurements=['2026-01-01','2026-01-02',today].flatMap(d=>['07:00','07:02','18:00','18:01'].map(t=>row(d,t)));
 assert.match(todayBP70(s,today),/Heimserie Ø 125 .*erhöhten Bereich/);
});
