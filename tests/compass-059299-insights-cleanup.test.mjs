import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const main=readFileSync(resolve(root,'client/src/main-full-v57759402510.js'),'utf8');

test('recovery build restores known-good Insights rendering and release identity',()=>{
 const version=JSON.parse(readFileSync(resolve(root,'client/package.json'),'utf8')).version;
 assert.ok(main.includes(`const COMPASS_CLIENT_VERSION='${version}'`));
 assert.match(main,/const tabDef=insightTab==='healthspan'\?/);
 assert.match(main,/\+healthBodyView\(state\?\.healthImports/);
 assert.match(main,/insightTab==='strength'\?vTaperView88/);
});
