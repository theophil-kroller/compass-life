import test from 'node:test';
import assert from 'node:assert/strict';
import {parseFitdaysRows} from '../client/src/health-import.js';

test('Fitdays+ Time header and English month-first timestamp import real measurements',()=>{
 const rows=parseFitdaysRows([
  ['Time','Weight','BMI','Body Fat','Fat Mass','Muscle Rate','Muscle Mass','Skeletal Muscle','Bone Mass','Protein','Body Water','Subcutaneous Fat','Visceral Fat','Body Age','WHR','BMR','Fat-free Body Weight'],
  ['Dec.19,2026 11:59','83.1kg','24.5','22.0%','18.3kg','72.8%','60.5kg','42.5%','3.4kg','17.1%','57.2%','18.5%','6','43','0.91','1741kcal','64.8kg']
 ]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].day,'2026-12-19');
 assert.equal(rows[0].at,'2026-12-19T11:59:00');
 assert.equal(rows[0].weightKg,83.1);
 assert.equal(rows[0].bodyFatPct,22);
 assert.equal(rows[0].fatMassKg,18.3);
 assert.equal(rows[0].muscleKg,60.5);
 assert.equal(rows[0].waterPct,57.2);
 assert.equal(rows[0].visceralFat,6);
 assert.equal(rows[0].bodyAge,43);
 assert.equal(rows[0].whr,.91);
 assert.equal(rows[0].bmrKcal,1741);
});

test('Fitdays parser continues to accept the previous Date header and timestamp format',()=>{
 const row=parseFitdaysRows([['Date','Weight','Body Fat'],['2026-12-19T08:15',83.4,22.1]]);
 assert.equal(row.length,1);
 assert.equal(row[0].day,'2026-12-19');
 assert.equal(row[0].weightKg,83.4);
});
