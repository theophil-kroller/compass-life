import {performance} from 'node:perf_hooks';
import {actionIndex57,isActionAvailable} from '../client/src/tasks.js';
const day='2026-12-11';const state={projects:{p:{id:'p',title:'Forschung',status:'active',kind:'project',projectType:'parallel'}},tasks:{}};
for(let i=0;i<3000;i++){const id='t'+i;state.tasks[id]={id,title:id,projectId:i<500?'p':null,workflow:'next',sortOrder:i,parentTaskId:i%7===0&&i>0?'t'+(i-1):null};}
const rows=Object.values(state.tasks).slice(0,500);const old=()=>rows.map(t=>isActionAvailable(state,t,day));const next=()=>{const index=actionIndex57(state);return rows.map(t=>isActionAvailable(state,t,day,index));};
if(JSON.stringify(old())!==JSON.stringify(next()))throw Error('mismatch');const a=[],b=[];for(let i=0;i<9;i++){let s=performance.now();old();a.push(performance.now()-s);s=performance.now();next();b.push(performance.now()-s);}console.log(JSON.stringify({old:a.sort((a,b)=>a-b)[4],new:b.sort((a,b)=>a-b)[4],total:3000,visible:500}));
