/** Milka classic Alpine milk chocolate, whole 100 g bar preset. */
export const MILKA_100G_ID_132='milka-alpenmilch-tafel-100g';
export const MILKA_100G_FOOD_132=Object.freeze({
 id:MILKA_100G_ID_132,emoji:'🍫',title:'Milka Alpenmilch · ganze Tafel (100 g)',group:'Süßigkeiten',
 defaultAmount:'1 ganze Tafel (100 g)',kcalLow:539,kcalHigh:539,
 aliases:['Milka Schokolade 100 g','Milka Alpenmilch 100g','ganze Milka Tafel','Milka ganze Tafel'],
 recipeNote:'Milka Alpenmilch (klassische Vollmilchschokolade) · Nährwerte je 100 g laut Hersteller: 539 kcal, Fett 31 g, davon gesättigt 19 g, Kohlenhydrate 57 g, davon Zucker 55 g, Ballaststoffe 2,3 g, Eiweiß 6,5 g, Salz 0,28 g. Standardportion hier: eine ganze Tafel mit 100 g, wie vom Nutzer beschrieben. Die aktuell gelistete österreichische Standardtafel kann 90 g haben; bei einer anderen Sorte oder Packungsgröße bitte Etikett prüfen. Mikronährstoffe nicht hinterlegt.'
});
export const MILKA_100G_PROFILE_132=Object.freeze({
 name:MILKA_100G_FOOD_132.title,reference:{amount:100,unit:'g'},
 nutrients:{kcal:539,protein:6.5,carbs:57,sugar:55,fat:31,saturated:19,fiber:2.3,salt:.28},
 source:'Milka Hersteller · Alpenmilch · Nährwertangaben je 100 g',note:MILKA_100G_FOOD_132.recipeNote,
 extra:{dailyDozen:{credited:[]}},estimatedNutrients:[]
});
export function milka100gPortion132(amount='',fallback=''){
 const s=String(amount||fallback||MILKA_100G_FOOD_132.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);if(g){const grams=Number(g[1]);return Number.isFinite(grams)&&grams>0&&grams<=1000?{grams,unit:'g'}:null;}
 const n=s.match(/^(\d+(?:\.\d+)?)\s*(?:(?:ganze?|komplette?)\s+)?(?:tafel(?:n)?|portion(?:en)?)\b/);if(!n)return null;
 const count=Number(n[1]);return Number.isFinite(count)&&count>0&&count<=10?{grams:count*100,unit:'g',portions:count}:null;
}
