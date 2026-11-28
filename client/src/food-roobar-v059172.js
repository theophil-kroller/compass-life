/** Compass .73: Verified RooBar Plant Protein Hazelnuts label (40g).
 * Keep the original internal ID for backward compatibility with any earlier logs;
 * its 30g-suffixed key does NOT define portion weight. All new portions use 40g.
 */
export const ROOBAR_ID_172='roobar-organic-raw-bar-generic-30g-20261128';
export const ROOBAR_GRAMS_172=40;
export const ROOBAR_FOOD_172=Object.freeze({
 id:ROOBAR_ID_172,emoji:'🍫',title:'RooBar Bio Plant Protein Hazelnuts · Schokoriegel',group:'Snacks',
 defaultAmount:'1 Riegel (40 g)',kcalLow:202,kcalHigh:202,
 aliases:['RooBar','RooBar Hazelnuts','Roobar Protein Haselnuss','Roobar Bio Riegel','Roo Bar','Roo Bar Rohkostriegel','RooBar Plant Protein'],
 recipeNote:'ORIGINALETIKETT · Nutzerfoto 28.11.2026: 1 Riegel = 40 g, 202 kcal, 8 g Eiweiß, 13 g Kohlenhydrate (12 g Zucker), 13 g Fett, 2 g Ballaststoffe, 0,10 g Salz. Rückseite pro 100 g: 504 kcal, 20 g Protein, 32 g KH (29 g Zucker), 32 g Fett, 5,1 g Ballaststoffe, 0,24 g Salz. Die Angabe für gesättigte Fettsäuren ist durch eine Packungsfalte verdeckt und bleibt deshalb unbekannt. Bestätigte Zutat: 12 % geröstete Haselnüsse = 4,8 g/Riegel, dazu Datteln, Kakao und Reisprotein; Dattelanteil/übrige Anteile nicht sicher lesbar. Daily Dozen: nur anteilige Haselnussmenge, keine volle Portion. Nicht deklarierte Mikronährstoffe unbekannt, nicht null; keine Health-Claims.'
});
export const ROOBAR_PROFILE_172=Object.freeze({
 name:ROOBAR_FOOD_172.title,reference:{amount:40,unit:'g'},
 nutrients:{kcal:202,protein:8,carbs:13,sugar:12,fat:13,fiber:2,salt:.10},
 source:'RooBar Bio Plant Protein Hazelnuts, Originaletikett je 40g · Nutzerfotos 28.11.2026',
 note:ROOBAR_FOOD_172.recipeNote,extra:{dailyDozen:['nuts (12% hazelnuts)'],antiAgingEight:{credited:[]}},
 estimatedNutrients:[]
});
export function roobarPortion172(amount='',defaultAmount=ROOBAR_FOOD_172.defaultAmount){
 const text=String(amount||defaultAmount||'').toLocaleLowerCase('de-AT').trim().replace(/,/g,'.');
 const g=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const p=text.match(/^(\d+(?:\.\d+)?)\s*(?:riegel|stück|stueck|portion(?:en)?|packung(?:en)?)\b/);
 const half=/^(?:halb(?:e[rs]?)?|½)\s*(?:riegel|stück|stueck|portion|packung)\b/.test(text);
 const mass=g?Number(g[1]):p?Number(p[1])*ROOBAR_GRAMS_172:half?ROOBAR_GRAMS_172/2:null;
 return Number.isFinite(mass)&&mass>0&&mass<=1000?{grams:mass,portions:mass/ROOBAR_GRAMS_172}:null;
}
