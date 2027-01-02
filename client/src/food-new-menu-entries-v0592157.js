/** Menu additions 0.5.92.157.
 * Pringles values were checked against the current official product page.
 * Ritter Sport values were supplied directly by the user.
 */
export const FOOD_157_IDS=Object.freeze({
 sekt:'sekt-trocken-100ml',
 pringles:'pringles-hot-spicy-185g',
 ritter:'ritter-sport-rum-trauben-nuss-100g'
});
const definitions=[
 {
  id:FOOD_157_IDS.sekt,emoji:'🥂',title:'Sekt · trocken',group:'Getränke',
  defaultAmount:'1 Glas (100 ml)',kcalLow:70,kcalHigh:70,
  aliases:['Sekt','Schaumwein','1 Glas Sekt','Sekt trocken'],
  recipeNote:'Generische Schätzung für trockenen Sekt, kein bestimmtes Etikett. Ein Glas ist hier mit 100 ml angesetzt. Brennwert ca. 70 kcal pro 100 ml einschließlich Alkohol. Zucker- und Alkoholgehalt unterscheiden sich nach Sorte und Dosage.'
 },
 {
  id:FOOD_157_IDS.pringles,emoji:'🌶️',title:'Pringles Hot & Spicy · ganze Packung (185 g)',group:'Süßigkeiten',
  defaultAmount:'1 ganze Packung (185 g)',kcalLow:964,kcalHigh:964,
  aliases:['Pringles Hot and Spicy','Pringles Hot & Spicy 185 g','Pringles scharf','Hot Spicy Pringles'],
  recipeNote:'Packung 185 g. Nährwerte je 100 g laut Nutzerangabe: 521 kcal, 30 g Fett, 2,9 g gesättigte Fettsäuren, 54 g Kohlenhydrate, 2,4 g Zucker, 4,3 g Ballaststoffe, 6,6 g Eiweiß und 1,1 g Salz. Brennwert 521 kcal je 100 g auf der aktuellen offiziellen Pringles-Produktseite bestätigt. Eine ganze Packung entspricht rechnerisch ca. 964 kcal.'
 },
 {
  id:FOOD_157_IDS.ritter,emoji:'🍫',title:'Ritter Sport Rum Trauben Nuss · ganze Packung (100 g)',group:'Süßigkeiten',
  defaultAmount:'1 ganze Packung (100 g)',kcalLow:492,kcalHigh:492,
  aliases:['Ritter Sport Rum-Trauben-Nuss','Ritter Sport Rum Trauben Nuss 100g','Ritter Sport Rum Rosinen Nuss'],
  recipeNote:'Nährwerte je 100 g laut Nutzerangabe: 492 kcal, 26 g Fett, 14 g gesättigte Fettsäuren, 56 g Kohlenhydrate, 54 g Zucker, 6,6 g Eiweiß und 0,17 g Salz. Standardportion ist eine ganze 100-g-Packung. Ballaststoffe wurden nicht angegeben und bleiben unbekannt.'
 }
];
export const FOOD_157=Object.freeze(definitions.map(x=>Object.freeze(x)));
export const FOOD_157_PROFILES=Object.freeze({
 [FOOD_157_IDS.sekt]:Object.freeze({
  name:FOOD_157[0].title,reference:{amount:100,unit:'ml'},
  nutrients:{kcal:70,carbs:1.5,sugar:1.5},source:'Generische Schätzung · trockener Sekt',
  note:FOOD_157[0].recipeNote,extra:{},estimatedNutrients:['kcal','carbs','sugar']
 }),
 [FOOD_157_IDS.pringles]:Object.freeze({
  name:FOOD_157[1].title,reference:{amount:100,unit:'g'},
  nutrients:{kcal:521,fat:30,saturated:2.9,carbs:54,sugar:2.4,fiber:4.3,protein:6.6,salt:1.1},
  source:'Nutzerangabe · Brennwert mit offizieller Pringles-Produktseite abgeglichen',
  note:FOOD_157[1].recipeNote,extra:{},estimatedNutrients:[]
 }),
 [FOOD_157_IDS.ritter]:Object.freeze({
  name:FOOD_157[2].title,reference:{amount:100,unit:'g'},
  nutrients:{kcal:492,fat:26,saturated:14,carbs:56,sugar:54,protein:6.6,salt:.17},
  source:'Nutzerangabe vom Ritter-Sport-Etikett',
  note:FOOD_157[2].recipeNote,extra:{},estimatedNutrients:[]
 })
});
export function food157Portion(id,amount='',fallback=''){
 const food=FOOD_157.find(x=>x.id===id);if(!food)return null;
 const s=String(amount||fallback||food.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 if(g&&id!==FOOD_157_IDS.sekt){const grams=Number(g[1]);return grams>0&&grams<=5000?{grams,unit:'g',portions:grams/100}:null;}
 const ml=s.match(/^(\d+(?:\.\d+)?)\s*(ml|cl|l|liter)\b/);
 if(ml&&id===FOOD_157_IDS.sekt){
  const n=Number(ml[1]),unit=ml[2],amount=unit==='cl'?n*10:unit==='ml'?n:n*1000;
  return amount>0&&amount<=5000?{grams:amount,unit:'ml',portions:amount/100}:null;
 }
 if(id===FOOD_157_IDS.sekt&&/^\d+(?:\.\d+)?\s*(?:glas|portion(?:en)?)\b/.test(s)){
  const portions=Number(s.match(/^(\d+(?:\.\d+)?)/)[1]);return portions>0&&portions<=20?{grams:portions*100,unit:'ml',portions}:null;
 }
 if(id!==FOOD_157_IDS.sekt){
  const n=s.match(/^(\d+(?:\.\d+)?)\s*(?:(?:ganze?|komplette?)\s+)?(?:packung(?:en)?|tafel(?:n)?|portion(?:en)?)\b/);
  if(n){const portions=Number(n[1]),packGrams=id===FOOD_157_IDS.pringles?185:100;return portions>0&&portions<=20?{grams:portions*packGrams,unit:'g',portions}:null;}
 }
 return null;
}
