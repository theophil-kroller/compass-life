import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {privateSyncReadiness177,reconcilePrivateStreams177} from '../client/src/device-sync-guidance-v059177.js';
const ready={unlocked:true,online:true,configured:true,authenticated:true,hasKey:true,mode:'receiver'};
test('a restored vault without a cloud session explains the reason for disabled sync',()=>{
 const result=privateSyncReadiness177({...ready,authenticated:false});
 assert.equal(result.reason,'login');assert.match(result.help,/erneut anmelden/);
 assert.match(result.help,/Tresor-Passwort allein/);
});
test('missing device pairing is distinct from a missing Google/Cloud login',()=>{
 const result=privateSyncReadiness177({...ready,hasKey:false});
 assert.equal(result.reason,'key');assert.match(result.help,/keinen neuen Tresor/);
});
test('offline/locked/unconfigured states have different non-destructive instructions',()=>{
 assert.equal(privateSyncReadiness177({...ready,online:false}).reason,'offline');
 assert.equal(privateSyncReadiness177({...ready,unlocked:false}).reason,'locked');
 assert.equal(privateSyncReadiness177({...ready,configured:false}).reason,'configured');
});
test('ready mode checks compatible source and receiver keys',()=>{
 assert.equal(privateSyncReadiness177(ready).ready,true);
 assert.equal(privateSyncReadiness177({...ready,mode:'source'}).ready,true);
 assert.equal(privateSyncReadiness177({...ready,mode:'invalid'}).ready,false);
});
test('source publishes imported health before syncing the workout journal',async()=>{
 const order=[];
 const result=await reconcilePrivateStreams177({mode:'source',publishHealth:async()=>order.push('upload-health'),receiveHealth:async()=>order.push('wrong'),syncJournal:async()=>{order.push('journal');return true;}});
 assert.deepEqual(order,['upload-health','journal']);assert.equal(result.allOk,true);
});
test('receiver retrieves health imports and merges its own workout journal',async()=>{
 const order=[];
 const result=await reconcilePrivateStreams177({mode:'receiver',publishHealth:async()=>order.push('wrong'),receiveHealth:async()=>order.push('download-health'),syncJournal:async()=>{order.push('journal');return true;}});
 assert.deepEqual(order,['download-health','journal']);assert.equal(result.allOk,true);
});
test('failed health transfer never prevents confirmed sets reaching the journal',async()=>{
 let wroteJournal=false;
 const result=await reconcilePrivateStreams177({mode:'source',publishHealth:async()=>{throw Error('health-upload-offline');},receiveHealth:async()=>{},syncJournal:async()=>{wroteJournal=true;return true;}});
 assert.equal(wroteJournal,true);assert.equal(result.healthOk,false);assert.equal(result.journalOk,true);assert.equal(result.allOk,false);assert.match(result.healthError,/health-upload-offline/);
});
test('failed journal does not invalidate confirmed health import',async()=>{
 const result=await reconcilePrivateStreams177({mode:'receiver',publishHealth:async()=>{},receiveHealth:async()=>{},syncJournal:async()=>{throw Error('journal-500');}});
 assert.equal(result.healthOk,true);assert.equal(result.journalOk,false);assert.equal(result.allOk,false);assert.match(result.journalError,/journal-500/);
});
test('an unconfirmed journal can never produce an all-synced success',async()=>{
 const result=await reconcilePrivateStreams177({mode:'source',publishHealth:async()=>{},receiveHealth:async()=>{},syncJournal:async()=>false});
 assert.equal(result.journalOk,false);assert.equal(result.allOk,false);assert.match(result.journalError,/nicht bestätigt/);
});
test('live Insights action checks both channels, system action is clickable, no false green success',()=>{
 const source=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(source,/async function syncTrainingAndHealth177\(\)/);
 assert.match(source,/publishHealth:async\(\)=>/);
 assert.match(source,/receiveHealth:async\(\)=>/);
 assert.match(source,/syncJournal:\(\)=>syncPersonalJournal\(\)/);
 assert.match(source,/if\(action==='str742-sync-now'\)/);
 assert.match(source,/await syncTrainingAndHealth177\(\)/);
 assert.match(source,/if\(action==='private-mirror-refresh'\)\{const result=await syncTrainingAndHealth177\(\)/);
 assert.match(source,/Verbindung prüfen und Abgleich ermöglichen/);
 assert.doesNotMatch(source,/data-action="private-mirror-refresh"\s*\$\{!authToken\|\|busy\?'disabled'/);
 assert.match(source,/Trainings- und Körperjournal/);
 assert.match(source,/Gesundheitsimporte/);
 assert.match(source,/Die Cloud-Sitzung fehlt oder ist abgelaufen/);
});
