import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPerformanceTrace} from '../client/src/performance-trace-v57719.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
test('menu toggle updates only mounted sidebar and ARIA; full render only fallback',()=>{
 const body=main.slice(main.indexOf('function paintMobileMenu53()'),main.indexOf('function refreshNavigation53('));
 const buttons=[{setAttribute(k,v){this[k]=v;}},{setAttribute(k,v){this[k]=v;}}];
 const sidebar={dataset:{},querySelectorAll:()=>buttons};
 const app={querySelector:()=>sidebar};
 const fn=new Function('app','cm930MobileMenuOpen',body+'return paintMobileMenu53();');
 assert.equal(fn(app,true),true);assert.equal(sidebar.dataset.cm930MenuOpen,'true');assert.ok(buttons.every(b=>b['aria-expanded']==='true'));
 assert.equal(fn(app,false),true);assert.ok(buttons.every(b=>b['aria-expanded']==='false'));
 assert.equal(fn({querySelector:()=>null},true),false);
 assert.match(main,/if\(action==='cm930-menu-toggle'\)\{[^\n]*if\(!paintMobileMenu53\(\)\)render\(true\)/);
});
test('navigation groups use one renderer and scoped binding; full navigation still routes',()=>{
 const body=main.slice(main.indexOf('function refreshNavigation53('),main.indexOf('function chrome('));
 assert.match(body,/old\.replaceWith\(next\);compass55BindDataActions\(next\);bindTabNavigation53\(next\);paintMobileMenu53\(\)/);
 assert.doesNotMatch(body,/\b(render|mutate|persist|workday45Model)\(/);
 assert.match(main,/\$\{navigationMarkup53\(num\)\}/);
 assert.match(main,/function bindTabNavigation53\(root\)\{\s*root\.querySelectorAll\('\[data-tab\]'\)/);
 assert.match(main,/bindTabNavigation53\(app\)/);
 assert.match(main,/if\(!state\)\{cm930MobileMenuOpen=false;mobileTodayInitialized51=false/);
});
test('performance instrumentation remains opt-in, local and versioned',()=>{
 let now=100;const trace=createPerformanceTrace({now:()=>now});
 trace.end('Menü: DOM umschalten','today',0);assert.equal(trace.entries().length,0);
 trace.setEnabled(true);const start=trace.start();now=103;trace.end('Menü: DOM umschalten','today',start);
 assert.deepEqual(trace.entries(),[{type:'Menü: DOM umschalten',view:'today',ms:3}]);
 assert.match(main,/ev\.isTrusted&&Number\.isFinite\(ev\.timeStamp\)&&ev\.timeStamp>=0&&ev\.timeStamp<=started/);
 assert.match(main,/download\('compass-performance-'\+COMPASS_CLIENT_VERSION\+'\.json'/);
});
