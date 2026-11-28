/** Compass 0.5.91.72 · provisional RooBar entry.
 * Exact flavour/label of the uploaded Roobar bar was not recoverable for
 * this release; all macros are clearly marked as approximate category values.
 * Replace with exact package profile when the label can be confirmed.
 */
export const ROOBAR_ID_172='roobar-organic-raw-bar-generic-30g-20261128';
export const ROOBAR_GRAMS_172=30;
export const ROOBAR_FOOD_172=Object.freeze({
 id:ROOBAR_ID_172,emoji:'🍫',title:'RooBar Bio Rohkostriegel · Sorte noch offen',group:'Snacks',
 defaultAmount:'1 Riegel (30 g, vorläufig)',kcalLow:110,kcalHigh:110,
 aliases:['RooBar','Roobar Bio Riegel','Roo Bar','Roo Bar Rohkostriegel'],
 recipeNote:'VORLÄUFIGE KATEGORIESCHÄTZUNG, nicht von einem bestätigten RooBar-Sortenetikett! Die bekannten RooBar-Sorten unterscheiden sich in Zutaten und Gewicht (Rohkost-Riegel häufig 30 g, Protein-Varianten auch 40 g). Bis Sorte und Packungsnährwerte eindeutig bestätigt sind, nur grob geschätzt: ca. 110 kcal je 30 g, 1,7 g Protein, 15,6 g KH (11,1 g Zucker), 3,9 g Fett (0,9 g gesättigt), 2,1 g Ballaststoffe. Keine automatisch gutgeschriebenen Daily-Dozen-Beeren-, Obst-, Nuss- oder Samenportionen. Mikronährstoffe unbekannt, nicht Null.'
});
const n={kcal:366.7,protein:5.7,carbs:52,sugar:37,fat:13,saturated:3,fiber:7,salt:0.1};
export const ROOBAR_PROFILE_172=Object.freeze({
 name:ROOBAR_FOOD_172.title,reference:{amount:100,unit:'g'},nutrients:n,
 source:'Grobe Sorten-übergreifende Rohkostriegel-Schätzung; NICHT vom konkreten Produktetikett bestätigt',
 note:ROOBAR_FOOD_172.recipeNote,extra:{dailyDozen:[],antiAgingEight:{credited:[]}},
 estimatedNutrients:Object.keys(n)
});
export function roobarPortion172(amount='',defaultAmount=ROOBAR_FOOD_172.defaultAmount){
 const text=String(amount||defaultAmount||'').toLocaleLowerCase('de-AT').trim().replace(/,/g,'.');
 const g=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const p=text.match(/^(\d+(?:\.\d+)?)\s*(?:riegel|stück|stueck|portion(?:en)?|packung(?:en)?)\b/);
 const half=/^(?:halb(?:e[rs]?)?|½)\s*(?:riegel|stück|stueck|portion|packung)\b/.test(text);
 const mass=g?Number(g[1]):p?Number(p[1])*ROOBAR_GRAMS_172:half?ROOBAR_GRAMS_172/2:null;
 return Number.isFinite(mass)&&mass>0&&mass<=1000?{grams:mass,portions:mass/ROOBAR_GRAMS_172}:null;
}
