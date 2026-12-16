import test from 'node:test';
import assert from 'node:assert/strict';
import {workClockRows115,clockLabels115,clockRange115,workClockTable115} from '../client/src/worktime-chronology-v0592115.js';
const at=(day,time)=>new Date(day+'T'+time+':00').toISOString();
const range={from:'2026-12-01',to:'2026-12-31'};
test('only work stamps in range, excluding Garmin, family, deleted and invalid intervals',()=>{
 const base={start:at('2026-12-14','08:00'),end:at('2026-12-14','12:00'),category:'work'};
 const rows=workClockRows115([{...base,id:'a'},{...base,id:'b',category:'family'},{...base,id:'c',source:'watch'},{...base,id:'d',deleted:true},{...base,id:'e',end:'invalid'},{...base,id:'f',start:at('2026-11-30','08:00')}],{},range);
 assert.equal(rows.length,1);
 assert.deepEqual(clockLabels115(rows[0]),{date:'14.12.2026',weekday:'Montag',in:'08:00',out:'12:00'});
 assert.match(workClockTable115(rows),/Eingestempelt/);
});
test('running work is explicit, never invents an end and avoids duplicate start',()=>{
 const start=at('2026-12-14','08:00'),end=at('2026-12-14','10:00');
 assert.equal(clockLabels115(workClockRows115([],{activeStart:start,activeCategory:'work'},range)[0]).out,'läuft');
 assert.equal(workClockRows115([{id:'a',start,end,category:'work'}],{activeStart:start},range).length,1);
 assert.equal(workClockRows115([],{activeStart:start,activeCategory:'family'},range).length,0);
});
test('cross-midnight end includes its date; invalid ranges have no rows',()=>{
 const rows=workClockRows115([{id:'a',start:at('2026-12-14','23:30'),end:at('2026-12-15','00:30'),category:'work'}],{},range);
 assert.equal(clockLabels115(rows[0]).out,'15.12.2026 00:30');
 assert.deepEqual(workClockRows115([],{}, {from:'2026-02-30',to:'2026-12-31'}),[]);
 assert.deepEqual(clockRange115(7,new Date(2026,11,16,12)),{from:'2026-12-10',to:'2026-12-16'});
});
