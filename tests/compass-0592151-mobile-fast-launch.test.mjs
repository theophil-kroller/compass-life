import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const main=await readFile(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const config=await readFile(new URL('../client/vite.fullsource.config.js',import.meta.url),'utf8');
const css=await readFile(new URL('../client/src/fast-launch-v0592151.css',import.meta.url),'utf8');

test('mobile PWA exposes direct Workout and Menu shortcuts',()=>{
 assert.match(config,/name:'Workout starten'[\s\S]{0,250}\?launch=workout/);
 assert.match(config,/name:'Menü erfassen'[\s\S]{0,250}\?launch=food/);
});

test('locked-screen quick tiles open the existing local capture or post-unlock workout flow',()=>{
 assert.match(main,/class="fast-launch-tiles"[\s\S]*?data-id="workout"[\s\S]*?data-id="food"/);
 assert.match(main,/bootLaunch=\['workout','food'\]/);
 assert.match(main,/bootLaunch==='food'&&hasVault&&sealedCaptureAvailable\)\{nutritionQuickOpen=true/);
 assert.match(main,/runAction\('str620-guided-start'\)/);
 assert.match(main,/runAction\('pj92-food-open'\)/);
});

test('mobile does not automatically poll the desktop Outlook bridge',()=>{
 assert.match(main,/if\(!compactMobileLaunch218\(\)&&shouldRefreshCalendar218\([\s\S]*?outlook724Token/);
 assert.match(main,/!compactMobileLaunch218\(\)&&outlook724Token&&\['inbox','today'\]/);
});

test('fast launch renders its lightweight screen and defers Today analytics',()=>{
 assert.match(main,/function fastLaunchScreen\(\)/);
 assert.match(main,/if\(bootLaunch\|\|launchWorkoutAfterUnlock\|\|launchFoodAfterUnlock\)tab='fast'/);
 assert.match(main,/if\(!fastQuickLaunch\)\{schedulePersonalAnalysis280/);
 assert.match(main,/if\(tab!=='fast'\)void mountPremiumAnatomy/);
 assert.match(main,/function warmNutrition67\(\)[\s\S]*?tab==='fast'/);
});

test('mobile locked and unlocked headers place Menu and Workout buttons around the compass mark',()=>{
 assert.match(main,/class="brand">\$\{compactMobileLaunch218\(\)\?`<button[^`]*brand-fast-menu218[^`]*data-id="food"/);
 assert.match(main,/premium751-brandmark[^`]*\$\{compactMobileLaunch218\(\)\?`<button[^`]*brand-fast-workout218[^`]*data-id="workout"/);
 assert.match(main,/class="lock-brand-fast218">\$\{compactMobileLaunch218\(\)\?`<button[^`]*data-id="food"[\s\S]*?class="compass54-mark"[\s\S]*?data-id="workout"/);
 assert.match(css,/\.brand-fast-action218\{display:none\}/);
 assert.match(css,/@media\(max-width:700px\)\{\.brand-fast-action218\{display:inline-flex/);
});
