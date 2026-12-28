import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {dataSyncCenterMarkup123} from '../client/src/data-sync-center-v059123.js';
const state={importAudit:{health:'2026-12-19T10:00:00Z'},healthImports:{garminNights:[{day:'2026-12-15',sleepMinutes:420}],fitdays:[{day:'2026-12-18',weightKg:80}]},nutritionJournal:{entries:[{at:'2026-12-19T11:00:00Z'}]},tasks:{done:{completed:true,completedAt:'2026-12-18T16:30:00Z'}}};
test('Today sync center exposes the single action and per-source date ranges',()=>{
 const html=dataSyncCenterMarkup123(state,{today:'2026-12-19',authenticated:true});
 for(const value of ['Alle Daten synchronisieren','Datenstände anzeigen','Gesundheitsdaten nach Messart','Erledigte Aufgaben','Ernährung','Schlaf','Fitdays','15. Dez. 2026','18. Dez. 2026','Import 19.12.2026'])assert.ok(html.includes(value),value);
 assert.match(html,/19\.12\.2026, \d{2}:\d{2}/);
});
test('sync center keeps new file imports explicit and does not auto-claim completion',()=>{
 const html=dataSyncCenterMarkup123(state,{today:'2026-12-19',online:true,authenticated:true,busy:true,report:[{label:'Fitdays',status:'skip',message:'Dateiimport bitte bestätigen'}]});
 assert.match(html,/disabled aria-busy="true"/);assert.match(html,/Neue Importdateien bleiben in der Importprüfung/);assert.match(html,/Dateiimport bitte bestätigen/);
});
test('offline and signed-out states explain why cloud synchronization is unavailable',()=>{
 assert.match(dataSyncCenterMarkup123(state,{online:false,authenticated:true}),/Offline: Daten bleiben lokal/);
 const login=dataSyncCenterMarkup123(state,{online:true,authenticated:false});
 assert.match(login,/Compass ist nicht angemeldet/);assert.match(login,/sync-all-data123-setup/);
});
test('one action calls existing cloud, device, nutrition journal, health and calendar sync paths',async()=>{
 const main=await readFile(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 for(const token of ["action==='sync-all-data123'",'await syncNow()','syncTrainingAndHealth177()','await reloadHealth()','await reloadWatchSessions()','await fetchCalendar()','syncPersonalJournal()'])assert.ok(main.includes(token),token);
});
