/** Compass Life 0.5.91.78 · Individual frozen berries, not an implicit smoothie recipe.
 * A handful is a user-convenience MASS ASSUMPTION of 75 g, consistent with the
 * existing personal blueberry smoothie. Replace it with weighed grams anytime.
 * USDA reference values are NOT Hofer package label values; unsweetened fruit
 * is assumed unless the actual package specifies additives.
 */
export const FROZEN_BERRY_HANDFUL_GRAMS_178 = 75;
export const HOFER_FROZEN_BLUEBERRIES_ID_178 = 'hofer-frozen-blueberries-handful-20261129';
export const HOFER_FROZEN_STRAWBERRIES_ID_178 = 'hofer-frozen-strawberries-handful-20261129';
const items=Object.freeze([
  {
    id:HOFER_FROZEN_BLUEBERRIES_ID_178,
    emoji:'🫐',title:'Hofer TK-Heidelbeeren · gefroren',group:'Obst',
    aliases:['Hofer Blaubeeren tiefgekühlt','Blaubeeren gefroren','Hofer Heidelbeeren','TK Blaubeeren','Tiefkühl Heidelbeeren','Blaubeeren Hofer','Heidelbeeren TK'],
    nutrients:{kcal:51,protein:0.42,carbs:12.2,sugar:8.45,fat:0.64,saturated:0.05,fiber:2.7,vitaminC:2.5,vitaminK:16.4,folate:7,potassium:54,magnesium:5,iron:0.18},
    source:'USDA FoodData Central · Heidelbeeren gefroren (FNDDS 2709277), Referenz je 100 g',
    note:'1 Handvoll = ca. 75 g (ungewogene Portionsannahme, bereits beim persönlichen Smoothie verwendet). Ohne Zuckerzusatz angenommen. Nährwerte: generische USDA-TK-Heidelbeeren-Referenz, keine geprüften Hofer-Etikettwerte. Enthält Beeren; Daily Dozen zählt proportional 75 g = 1 Beerenportion. Weitere Zutaten wie Wasser oder Proteinpulver separat erfassen. Anthocyangehalt und konkrete Anti-Aging-Wirkung nicht aus dieser Menge ableitbar.'
  },
  {
    id:HOFER_FROZEN_STRAWBERRIES_ID_178,
    emoji:'🍓',title:'Hofer TK-Erdbeeren · gefroren',group:'Obst',
    aliases:['Hofer Erdbeeren tiefgekühlt','Erdbeeren gefroren','TK Erdbeeren','Tiefkühl Erdbeeren','Erdbeeren Hofer','Erdbeeren'],
    nutrients:{kcal:35,protein:0.43,carbs:9.1,sugar:4.6,fat:0.11,fiber:2.1,vitaminC:41},
    source:'USDA FoodData Central · Erdbeeren gefroren, ungesüßt (SR Legacy 168173), Referenz je 100 g',
    note:'1 Handvoll = ca. 75 g (vorläufige Mengenannahme, nicht gewogen). Ungesüßte TK-Erdbeeren angenommen. Nährwerte: generische USDA-TK-Erdbeeren-Referenz, keine geprüften Hofer-Etikettwerte. Enthält Beeren; Daily Dozen zählt proportional 75 g = 1 Beerenportion. Wasser und Proteinpulver separat erfassen. Weitere pflanzliche Inhaltsstoffe nicht als gemessene Mengen ausgeben.'
  }
]);
export const FROZEN_BERRIES_178 = Object.freeze(items.map(x=>Object.freeze({
 id:x.id,emoji:x.emoji,title:x.title,group:x.group,
 defaultAmount:'1 Handvoll (ca. 75 g)',
 kcalLow:Math.round(x.nutrients.kcal*0.75),kcalHigh:Math.round(x.nutrients.kcal*0.75),
 recipeNote:x.source+' · '+x.note,aliases:Object.freeze(x.aliases)
})));
export const FROZEN_BERRY_INDEX_178=Object.freeze(Object.fromEntries(items.map(x=>[x.id,Object.freeze(x)])));
export const FROZEN_BERRY_PROFILES_178=Object.freeze(Object.fromEntries(items.map(x=>[
 x.id,Object.freeze({
  name:x.title,reference:{amount:100,unit:'g'},nutrients:Object.freeze(x.nutrients),
  source:x.source,note:x.note,extra:{dailyDozen:['berries'],antiAgingEight:{credited:['berries observed in food log only']}},
  // Generic food composition values are measured in a reference food, not this branded batch.
  estimatedNutrients:Object.keys(x.nutrients)
 })
])));
/** Returns exact gram mass for a declared handful, portion, or weighed grams.
 * Keep this parser independent of generic 'handful=30g' used for nuts.
 */
export function frozenBerryPortion178(id,amount='',defaultAmount='1 Handvoll (ca. 75 g)'){
 if(!Object.hasOwn(FROZEN_BERRY_INDEX_178,id))return null;
 const text=String(amount||defaultAmount||'').trim().toLocaleLowerCase('de-AT').replace(/,/g,'.');
 const grams=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const handful=text.match(/^(\d+(?:\.\d+)?)\s*handvoll\b/);
 const pieces=text.match(/^(\d+(?:\.\d+)?)\s*portion(?:en)?\b/);
 const half=/^(?:½|halb(?:e|er|es)?)\s*(?:handvoll|portion)\b/.test(text);
 const one=/^(?:eine?|einer)\s*handvoll\b/.test(text);
 const mass=grams?Number(grams[1]):handful?Number(handful[1])*FROZEN_BERRY_HANDFUL_GRAMS_178:pieces?Number(pieces[1])*FROZEN_BERRY_HANDFUL_GRAMS_178:half?FROZEN_BERRY_HANDFUL_GRAMS_178/2:one?FROZEN_BERRY_HANDFUL_GRAMS_178:null;
 return Number.isFinite(mass)&&mass>0&&mass<=2000?{grams:mass,portions:mass/FROZEN_BERRY_HANDFUL_GRAMS_178}:null;
}
