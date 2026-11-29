/** Compass Life 0.5.91.79 · Rapunzel dried mango, Brooks variety.
 * Manufacturer values transcribed from user's original packaging on 29 Nov 2026.
 * User weighed 20 individual strips at 124 g (container tared per scale photo),
 * hence 6.2 g per strip is a personal average, NOT a fixed manufacturer size.
 * No additional micronutrients are invented; unspecified values stay unknown.
 */
export const RAPUNZEL_DRIED_MANGO_ID_179='rapunzel-bio-dried-mango-hih-brooks-piece-20261129';
export const RAPUNZEL_MANGO_MEASURED_PIECES_179=20;
export const RAPUNZEL_MANGO_MEASURED_GRAMS_179=124;
export const RAPUNZEL_MANGO_GRAMS_PER_PIECE_179=RAPUNZEL_MANGO_MEASURED_GRAMS_179/RAPUNZEL_MANGO_MEASURED_PIECES_179;
export const RAPUNZEL_DRIED_MANGO_LABEL_179=Object.freeze({
 kcal:341,fat:0.9,saturated:0.3,carbs:76.1,sugar:67.9,fiber:8.2,protein:1.2
});
export const RAPUNZEL_DRIED_MANGO_FOOD_179=Object.freeze({
 id:RAPUNZEL_DRIED_MANGO_ID_179,emoji:'🥭',
 title:'Rapunzel Bio-Mangos HIH · getrocknet (Brooks)',group:'Obst',
 defaultAmount:'1 Stück (ca. 6,2 g)',
 kcalLow:Math.round(RAPUNZEL_DRIED_MANGO_LABEL_179.kcal*RAPUNZEL_MANGO_GRAMS_PER_PIECE_179/100),
 kcalHigh:Math.round(RAPUNZEL_DRIED_MANGO_LABEL_179.kcal*RAPUNZEL_MANGO_GRAMS_PER_PIECE_179/100),
 aliases:['Rapunzel Mango getrocknet','Rapunzel getrocknete Mangos','Trockenmango','Trockenmangos','Mango Streifen','Mango getrocknet','Bio Mangos Brooks','Brooks getrocknete Mango','Rapunzel Mango HIH','Delikatessen Mango'],
 recipeNote:'ORIGINALETIKETT (Nutzerfoto 29.11.2026): 100 g = 341 kcal, 0,9 g Fett (0,3 g gesättigt), 76,1 g Kohlenhydrate (67,9 g Zucker), 8,2 g Ballaststoffe, 1,2 g Eiweiß; Salz <0,01 g (Obergrenze, kein exakter Wert). 20 selbst abgewogene getrocknete Mangostreifen = 124 g, daher 1 Stück im Mittel ca. 6,2 g und 21 kcal; einzelne Streifen können erheblich variieren. Portionsgrößen in Stück oder exakten Gramm. Als Trockenobst für Daily Dozen: 40 g Orientierungsportion; nicht als Beeren zählen. Vitamin- und Mineralstoffwerte nicht deklariert (unbekannt, nicht Null). Keine besondere Anti-Aging-Wirkung unterstellt.'
});
export const RAPUNZEL_DRIED_MANGO_PROFILE_179=Object.freeze({
 name:RAPUNZEL_DRIED_MANGO_FOOD_179.title,reference:{amount:100,unit:'g'},
 nutrients:RAPUNZEL_DRIED_MANGO_LABEL_179,
 source:'Rapunzel Bio getrocknete Mangos HIH, Sorte Brooks · Herstelleretikett auf Nutzerfoto 29.11.2026',
 note:RAPUNZEL_DRIED_MANGO_FOOD_179.recipeNote,
 extra:{dailyDozen:['fruit (dried mango, 40 g reference portion)'],antiAgingEight:{credited:[]},saltUpperBound:0.01},
 upperBounds:{salt:0.01},estimatedNutrients:[]
});
/** No vague "handful" conversion: user's measurement establishes only piece mass.
 * Direct weighed grams override the strip average.
 */
export function rapunzelDriedMangoPortion179(amount='',defaultAmount=RAPUNZEL_DRIED_MANGO_FOOD_179.defaultAmount){
 const value=String(amount||defaultAmount||'').trim().toLocaleLowerCase('de-AT').replace(/,/g,'.');
 const grams=value.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const pieces=value.match(/^(\d+(?:\.\d+)?)\s*(?:st[üu]ck(?:e)?|mangostreifen|streifen|portion(?:en)?)\b/);
 const half=/^(?:½|halb(?:e|er|es)?)\s*(?:st[üu]ck|mangostreifen|streifen|portion)\b/.test(value);
 const single=/^(?:ein(?:e|er|es)?)\s*(?:st[üu]ck|mangostreifen|streifen)\b/.test(value);
 const packs=value.match(/^(\d+(?:\.\d+)?)\s*packung(?:en)?\b/);
 const mass=grams?Number(grams[1]):pieces?Number(pieces[1])*RAPUNZEL_MANGO_GRAMS_PER_PIECE_179:half?RAPUNZEL_MANGO_GRAMS_PER_PIECE_179/2:single?RAPUNZEL_MANGO_GRAMS_PER_PIECE_179:packs?Number(packs[1])*1000:null;
 return Number.isFinite(mass)&&mass>0&&mass<=5000?{grams:mass,portions:mass/RAPUNZEL_MANGO_GRAMS_PER_PIECE_179,estimatedMass:!grams}:null;
}
