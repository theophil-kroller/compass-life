/** Raw pomelo, USDA SR28 NDB 09295. Values per 100 g edible portion.
 * USDA's carbohydrate-by-difference includes fibre. For the EU-style
 * carbohydrate field subtract the separately reported dietary fibre.
 */
export const POMELO_ID='pomelo-raw';
export const POMELO_HALF_GRAMS=304.5;
export const POMELO_FOOD=Object.freeze({
 id:POMELO_ID,emoji:'🍊',title:'Pomelo · frisch',group:'Obst',
 defaultAmount:'½ Pomelo (ca. 305 g Fruchtfleisch)',kcalLow:116,kcalHigh:116,
 aliases:['Pomelo','Pummelo','Pummelo raw','Citrus maxima'],
 recipeNote:'Standard: ½ Pomelo, ca. 305 g essbares Fruchtfleisch. USDA nennt 609 g essbaren Anteil je Referenzfrucht; tatsächliche Größen variieren. Ohne Schale und Häute wiegen und Gramm eingeben, wenn bekannt. Nährwerte sind Referenzwerte für rohe Pomelo, keine Messung dieser Frucht.'
});
export const POMELO_PROFILE=Object.freeze({
 name:POMELO_FOOD.title,reference:{amount:100,unit:'g'},
 nutrients:{kcal:38,protein:.76,carbs:8.62,fat:.04,fiber:1,calcium:4,iron:.11,magnesium:6,phosphorus:17,potassium:216,sodium:1,zinc:.08,copper:.048,manganese:.017,vitaminC:61,vitaminB1:.034,vitaminB2:.027,niacin:.220,vitaminB6:.036},
 source:'USDA National Nutrient Database SR28 (2015), NDB 09295, Pummelo raw, https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg09.pdf#page=823',
 note:'Kohlenhydrate: USDA 9,62 g gesamt minus 1,0 g Ballaststoffe = 8,62 g je 100 g. Zucker, Folat und weitere nicht ausgewiesene Werte bleiben unbekannt. ½ Referenzfrucht = 304,5 g essbar. Daily Dozen: anderes Obst, anteilig nach essbarem Gewicht.',
 estimatedNutrients:['kcal','protein','carbs','fat','fiber','calcium','iron','magnesium','phosphorus','potassium','sodium','zinc','copper','manganese','vitaminC','vitaminB1','vitaminB2','niacin','vitaminB6'],
 extra:{dailyDozen:['fruit'],antiAgingEight:{credited:[]}}
});
export function pomeloPortion(amount='',fallback=''){
 let s=String(amount||fallback||POMELO_FOOD.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const grams=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const count=s.match(/^(\d+(?:\.\d+)?)\s*(?:pomelos?|stück|stueck|portion(?:en)?)\b/);
 const half=/^(?:½|1\/2|halb(?:e|er|es)?)\s*(?:pomelo|frucht|portion)\b/.test(s);
 const whole=/^(?:ein(?:e|er)?|ganze?)\s+pomelo\b/.test(s);
 const mass=grams?Number(grams[1]):count?Number(count[1])*609:half?304.5:whole?609:null;
 return Number.isFinite(mass)&&mass>0&&mass<=5000?{grams:mass,portions:mass/100,estimatedMass:!grams}:null;
}
