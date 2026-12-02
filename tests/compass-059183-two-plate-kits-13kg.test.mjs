import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
 DEFAULT_EQUIPMENT_115, normalizeEquipment115, availableLoads115,
 exactLoad115, nextLoad115, equipmentDecision115, plateText115
} from '../client/src/strength-equipment-v059115.js';

const legacy={version:1,activeSetId:'home-original',sets:[{id:'home-original',handles:2,plates:[
 {kg:1,count:4},{kg:1.5,count:4},{kg:2,count:4},{kg:2.5,count:4}
 ]}]};

test('current home inventory explicitly combines both 28kg plate kits (56kg total)',()=>{
 assert.equal(DEFAULT_EQUIPMENT_115.version,2);
 const plates=DEFAULT_EQUIPMENT_115.sets[0].plates;
 assert.equal(plates.reduce((n,p)=>n+p.kg*p.count,0),56);
 assert.deepEqual(plates.map(x=>x.count),[8,8,8,8]);
});
test('previously saved v1 equipment is migrated on read without doubling on the next read',()=>{
 const upgraded=normalizeEquipment115(legacy);
 assert.equal(upgraded.version,2);
 assert.deepEqual(upgraded.sets[0].plates.map(x=>x.count),[8,8,8,8]);
 assert.deepEqual(normalizeEquipment115(upgraded).sets[0].plates,upgraded.sets[0].plates);
});
test('12→13 kg per dumbbell is possible using 2×2.5kg and 1×1.5kg PER SIDE',()=>{
 const upgraded=normalizeEquipment115(legacy);
 const step=nextLoad115(upgraded,12,2);
 assert.equal(step.plateKg,13);
 assert.deepEqual(step.perSide,[{kg:2.5,count:2},{kg:1.5,count:1}]);
 assert.equal(step.perSide.reduce((n,p)=>n+2*p.kg*p.count,0),13);
 assert.match(plateText115(step),/2 × 2,5 kg \+ 1,5 kg/);
 const gate=equipmentDecision115({profile:upgraded,exerciseId:'dumbbell-lateral-raise',lastKg:12,rirModel:{action:'increase-load',message:'RIR bestätigt'},plateWeightKnown:true});
 assert.equal(gate.suggestedKg,13);
});
test('custom v2 physical count remains user-controlled and is never inflated',()=>{
 const customized=structuredClone(DEFAULT_EQUIPMENT_115);
 customized.sets[0].plates.find(x=>x.kg===2.5).count=4;
 const normalized=normalizeEquipment115(customized);
 assert.equal(normalized.sets[0].plates.find(x=>x.kg===2.5).count,4);
 assert.equal(normalizeEquipment115(normalized).sets[0].plates.find(x=>x.kg===2.5).count,4);
});
test('legacy custom handle weight is preserved while confirmed workout records stay out of scope',()=>{
 const upgraded=normalizeEquipment115({...legacy,sets:[{...legacy.sets[0],handleWeightKg:1.2}]});
 assert.equal(upgraded.sets[0].handleWeightKg,1.2);
 assert.equal(exactLoad115(upgraded,13,2).totalKg,14.2);
 const coach=readFileSync(new URL('../client/src/strength-coach-v5775910.js',import.meta.url),'utf8');
 const player=readFileSync(new URL('../client/src/strength-guided-v5775920.js',import.meta.url),'utf8');
 assert.match(coach,/56 kg Scheiben insgesamt/);
 assert.match(player,/normalizeEquipment115\(plan\.equipmentProfile\)/);
 assert.match(player,/snapshot\.workingWeights/);
});
