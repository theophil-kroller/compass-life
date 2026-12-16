// User-described alternative to today's Mensa meal. Recipe and quantities are estimates.
export const WOK_ID_116='mensa-wok-bulgur-gemuese-tofu-personal';
export const WOK_DAY_116='2026-12-16';
export const WOK_INGREDIENTS_116=Object.freeze([
 {name:'Bulgur, gekocht',g:150,n:{kcal:83,protein:3.08,carbs:14.08,fat:.24,fiber:4.5,iron:.96,magnesium:32,phosphorus:40,potassium:68}},
 {name:'Karotten, gegart',g:60,n:{kcal:35,protein:.76,carbs:5.22,fat:.18,fiber:3.0,vitaminA:852,vitaminK:13.7,potassium:235}},
 {name:'Brokkoli, gegart',g:60,n:{kcal:35,protein:2.38,carbs:3.88,fat:.41,fiber:3.3,vitaminC:64.9,vitaminK:141.1,folate:108,potassium:293}},
 {name:'Erbsen, gegart',g:40,n:{kcal:84,protein:5.36,carbs:10.1,fat:.22,fiber:5.5,folate:63,vitaminC:14.2,potassium:256}},
 {name:'Sojasprossen',g:40,n:{kcal:122,protein:13.09,carbs:6.72,fat:6.7,fiber:1.1,iron:2.1,folate:160}},
 {name:'Fester Tofu',g:120,n:{kcal:144,protein:17.27,carbs:.48,fat:8.72,fiber:2.3,iron:2.66,magnesium:58,phosphorus:190,potassium:237,zinc:1.57}},
 {name:'Bratöl',g:10,n:{kcal:884,protein:0,carbs:0,fat:100,fiber:0,vitaminE:14}}
]);
export const WOK_MASS_116=WOK_INGREDIENTS_116.reduce((s,x)=>s+x.g,0);
// Nutrients missing from any component are partial estimates, not complete totals.
const keys=new Set(WOK_INGREDIENTS_116.flatMap(x=>Object.keys(x.n)));
const totals=Object.fromEntries([...keys].map(k=>[k,Math.round(WOK_INGREDIENTS_116.reduce((s,x)=>s+(x.n[k]||0)*x.g/100,0)*100)/100]));
export const WOK_FOOD_116=Object.freeze({id:WOK_ID_116,emoji:'🥢',title:'Mensa-Wok · Bulgur, Wokgemüse & Tofu',group:'Mahlzeiten',
 defaultAmount:'1 Teller (ca. 480 g)',kcalLow:Math.round(totals.kcal*.8),kcalHigh:Math.round(totals.kcal*1.25),
 aliases:['Wok','Bulgur','Karotten','Brokkoli','Erbsen','Sojasprossen','Tofu','Mensa Alternative'],
 recipeNote:'Nutzerbeschreibung vom 16.12.2026. Modellportion: 150 g gekochter Bulgur, 200 g Gemüse (Karotten, Brokkoli, Erbsen, Sojasprossen), 120 g Tofu, 10 g Öl angenommen. Sauce, Ölmenge und tatsächliche Zutaten unbekannt. Mikronährstoffe sind teils nur aus einzelnen Zutaten geschätzt.'});
export const WOK_PROFILE_116=Object.freeze({name:WOK_FOOD_116.title,reference:{amount:WOK_MASS_116,unit:'g'},nutrients:totals,
 source:'USDA SR Legacy, generische Zutatenwerte, modellierte Rezeptportion',
 note:WOK_FOOD_116.recipeNote,extra:{},estimatedNutrients:Object.keys(totals),partialNutrients:[...keys].filter(k=>WOK_INGREDIENTS_116.some(x=>!Object.hasOwn(x.n,k)))});
export function wokPortion116(amount='',fallback=WOK_FOOD_116.defaultAmount){
 const s=String(amount||fallback).trim().toLowerCase().replace(',','.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*g\b/),p=s.match(/^(\d+(?:\.\d+)?)\s*(?:teller|portion(?:en)?)\b/);
 const n=g?Number(g[1]):p?Number(p[1])*WOK_MASS_116:null;
 return Number.isFinite(n)&&n>0&&n<=2500?{grams:n,unit:'g',portions:n/WOK_MASS_116}:null;
}
