import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
if(!process.argv[2])throw Error('Usage: node tests/compass-059257-workday-benchmark.mjs /path/to/extracted-0.5.92.56');
const base=resolve(process.argv[2]);
const old=await import(pathToFileURL(resolve(base,'client/src/tasks.js'))),fresh=await import('../client/src/tasks.js');
const oldDay=await import(pathToFileURL(resolve(base,'client/src/workday-v059237.js'))),newDay=await import('../client/src/workday-v059237.js');
const day='2026-12-14',now=new Date(day+'T07:00:00'),ts=t=>+new Date(day+'T'+t+':00');
const forecast={status:'ready',from:day,through:day,days:[{day,slots:[{start:ts('09:00'),end:ts('17:00'),minutes:480}]}],slots:[{start:ts('09:00'),end:ts('17:00'),minutes:480}]};
function state(n){const tasks={};for(let i=0;i<n;i++){const id='t'+i;tasks[id]={id,title:'Aufgabe '+i,workflow:i%19===0?'waiting':'next',category:['Lehre','Verwaltung','Forschung'][i%3],estimateMinutes:60,projectId:'p'+i%20,...(i%13===0&&i>0?{parentTaskId:'t'+(i-1)}:{}),...(i%7===0?{dueDate:'2026-12-20'}:{})};}return {tasks,projects:Object.fromEntries(Array.from({length:20},(_,i)=>['p'+i,{id:'p'+i,title:'Projekt '+i,status:'active',projectType:i%4===0?'sequential':'parallel'}])),uiPreferences:{dailyPlanBlocks:[]}};}
function bench(f,n=9){f();const a=[];for(let i=0;i<n;i++){const t=performance.now();f();a.push(performance.now()-t);}return a.sort((a,b)=>a-b)[Math.floor(n/2)];}
for(const n of [100,500,1000,3000]){const s=state(n);const a=()=>old.nextActions(s,day),b=()=>fresh.nextActions(s,day);assert.deepEqual(a(),b());const c=()=>oldDay.workdayModel237(s,forecast,day,[],now,null,{skipCarry:true}),d=()=>newDay.workdayModel237(s,forecast,day,[],now,null,{skipCarry:true});assert.deepEqual(c(),d());console.log(JSON.stringify({tasks:n,next56:bench(a),next57:bench(b),day56:bench(c),day57:bench(d)}));}
