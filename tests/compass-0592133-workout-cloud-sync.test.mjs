import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const guide=readFileSync(new URL('../client/src/strength-guided-v5775920.js',import.meta.url),'utf8');
test('completed guided workout waits for encrypted journal round-trip and reports cloud confirmation',()=>{
 const store=main.slice(main.indexOf('async function storeStrengthGuidedSession'),main.indexOf('function habitQuickOverlay'));
 assert.match(store,/await vault\.appendCoreGtdDelta\(delta\)/);
 assert.match(store,/if\(updated\.completed===true\)[\s\S]*?await syncPersonalJournal\(targetRevision\)/);
 assert.match(store,/cloudConfirmed:journalLastConfirmedRevision>=targetRevision&&journalSyncStatus==='ok'/);
 assert.match(main,/journalLastConfirmedRevision=0/);
 assert.match(main,/journalLastConfirmedRevision<requiredRevision\)return syncPersonalJournal\(requiredRevision\)/);
 assert.match(main,/journalLastConfirmedRevision=Math\.max\(journalLastConfirmedRevision,startRevision\)/);
 assert.match(store,/scheduleJournalSync\(1200,true\)/);
 assert.match(store,/scheduleJournalSync\(1800\)/);
 assert.match(guide,/result\?\.cloudConfirmed===true\?'cloud':'local'/);
 assert.match(guide,/Cloud bestätigt/);assert.match(guide,/Lokal gesichert/);
});
