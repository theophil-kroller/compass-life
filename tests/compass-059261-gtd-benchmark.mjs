// Run: node tests/compass-059261-gtd-benchmark.mjs /path/to/extracted-.60
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {researchProjectScope61,researchCockpitModel221} from '../client/src/research-cockpit-v059221.js';
import {yesterdayIntentions} from '../client/src/yesterday-intentions-v57710.js';
const base=process.argv[2];if(!base)throw Error('Provide extracted .60 directory');
const old=await import(pathToFileURL(resolve(base,'client/src/research-cockpit-v059221.js'))),oldYesterday=await import(pathToFileURL(resolve(base,'client/src/yesterday-intentions-v57710.js')));
const day='2026-12-11';
const median=fn=>{for(let i=0;i<3;i++)fn();const samples=[];for(let i=0;i<9;i++){const start=performance.now();fn();samples.push(performance.now()-start);}return +samples.sort((a,b)=>a-b)[4].toFixed(3);};
for(const n of [1000,3000]){
 const projects={r:{id:'r',title:'Dissertation',status:'active',kind:'folder'}};
 for(let i=0;i<100;i++)projects['p'+i]={id:'p'+i,title:'Projekt '+i,status:'active',kind:'project',parentId:i<50?'r':null};
 const tasks={};for(let i=0;i<n;i++)tasks['t'+i]={id:'t'+i,title:'Task '+i,projectId:'p'+i%100,workflow:'next',category:'Lehre',plannedDate:i%2===0?'2026-12-10':null};
 const s={projects,tasks};assert.deepEqual([...old.researchCockpitModel221(s,day).ids],[...researchProjectScope61(s).ids]);assert.deepEqual(old.researchCockpitModel221(s,day),researchCockpitModel221(s,day));assert.deepEqual(oldYesterday.yesterdayIntentions(s,day),yesterdayIntentions(s,day));
 console.log(JSON.stringify({tasks:n,projectMembershipOldMs:median(()=>old.researchCockpitModel221(s,day).ids.has('p99')),projectMembershipNewMs:median(()=>researchProjectScope61(s).ids.has('p99')),yesterdayOldMs:median(()=>oldYesterday.yesterdayIntentions(s,day)),yesterdayNewMs:median(()=>yesterdayIntentions(s,day))}));
}
