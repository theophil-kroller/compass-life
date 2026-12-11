// Run with node --experimental-vm-modules. Link real ESM exports without executing the app.
import vm from 'node:vm';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,dirname,extname} from 'node:path';
const root=resolve(import.meta.dirname,'../client/src'),context=vm.createContext({}),cache=new Map();
function get(path){if(!cache.has(path)){const module=path==='virtual:pwa-register'?new vm.SyntheticModule(['registerSW'],()=>{},{context,identifier:path}):extname(path)==='.css'?new vm.SyntheticModule([],()=>{},{context,identifier:path}):new vm.SourceTextModule(readFileSync(path,'utf8'),{context,identifier:path});cache.set(path,module);}return cache.get(path);}
const linker=(specifier,from)=>{if(specifier==='virtual:pwa-register')return get(specifier);if(!specifier.startsWith('.'))throw Error(`Unvalidated external import: ${specifier} in ${from.identifier}`);return get(resolve(dirname(from.identifier),specifier));};
function walk(p){return readdirSync(p).flatMap(n=>{const f=resolve(p,n);return statSync(f).isDirectory()?walk(f):/\.(js|mjs)$/.test(f)?[f]:[];});}
for(const path of walk(root)){const mod=get(path);if(mod.status==='unlinked')await mod.link(linker);}
console.log(`Named import linking OK: ${[...cache.keys()].filter(x=>/\.(js|mjs)$/.test(x)).length} JS modules; CSS and virtual PWA stubbed, no evaluation.`);
