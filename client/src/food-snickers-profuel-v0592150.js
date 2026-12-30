/** Label values from the user's Brazilian Snickers and ProFuel sachet photos. */
const flavors=[
 ['schoko-erdnuss-karamell','Schokolade-Erdnuss-Karamell',107,22,1.9,null,.9,.5,1.9,.80],
 ['zimt-cerealien','Zimt-Cerealien',110,24,1.6,null,.8,.4,1,.87],
 ['salted-caramel','Gesalzenes Karamell',106,23,1.5,null,.7,.3,.9,1.9],
 ['zitronen-kaesekuchen','Zitronen-Käsekuchen',110,24,1.3,.6,.7,.3,.9,.87],
 ['vanille-kekse','Vanille-Kekse',110,24,1.5,.6,.7,.3,.9,.87],
 ['mango','Mango',111,23,1.7,null,.8,.4,.9,.87],
 ['bananenmilch','Bananenmilch',110,24,1,null,.8,.4,.9,.90]
];
const proteinId=slug=>`profuel-vegan-8k-${slug}-30g`;
export const SNICKERS_MARACUJA_ID_150='snickers-mousse-maracuja-brasilien-40g';
export const SNICKERS_PROFUEL_FOODS_150=Object.freeze([
 {id:SNICKERS_MARACUJA_ID_150,emoji:'🍫',title:'Snickers Mousse de Maracujá · Brasilien',group:'Süßigkeiten',defaultAmount:'1 Riegel (40 g)',kcalLow:195,kcalHigh:195,
  aliases:['Snickers Maracuja','Snickers Passionsfrucht','Snickers Mousse de Maracujá','Snickers Brasilien'],
  recipeNote:'Originaletikett · Nutzerfoto, brasilianische 40-g-Packung. Enthält Erdnüsse, Milch, Soja und Ei. Ein Riegel: 195 kcal, 3,3 g Eiweiß, 23 g Kohlenhydrate, 20 g Zucker, 9,9 g Fett, 3,7 g gesättigte Fettsäuren, 1,1 g Ballaststoffe und 90 mg Natrium. Zugesetzter Zucker 19 g. Salzäquivalent aus Natrium berechnet.'},
 ...flavors.map(([slug,label,kcal])=>({id:proteinId(slug),emoji:'🥤',title:`ProFuel V-Protein Vegan 8K Blend · ${label}`,group:'Getränke',defaultAmount:'1 Sachet (30 g Pulver)',kcalLow:kcal,kcalHigh:kcal,
  aliases:[`Pro Fuel ${label}`,`V-Protein ${label}`,`Vegan 8K ${label}`,`ProFuel Protein ${label}`],
  recipeNote:'Originaletikett · Nutzerfoto, 30-g-Sachet. Mit Wasser zubereitet; weitere Zutaten separat erfassen. Enthält Soja und Süßungsmittel.'}))
]);
export const SNICKERS_PROFUEL_PROFILES_150=Object.freeze({
 [SNICKERS_MARACUJA_ID_150]:{name:SNICKERS_PROFUEL_FOODS_150[0].title,reference:{amount:40,unit:'g'},
  nutrients:{kcal:195,protein:3.3,carbs:23,sugar:20,fat:9.9,saturated:3.7,fiber:1.1,sodium:90,salt:.225},
  source:'Originaletikett · Nutzerfoto · 40 g',note:SNICKERS_PROFUEL_FOODS_150[0].recipeNote,extra:{dailyDozen:[]},estimatedNutrients:[]},
 ...Object.fromEntries(flavors.map(([slug,label,kcal,protein,carbs,sugar,fat,saturated,fiber,salt])=>{
  const id=proteinId(slug),limit=sugar===null;
  return [id,{name:`ProFuel V-Protein Vegan 8K Blend · ${label}`,reference:{amount:30,unit:'g'},
   nutrients:{kcal,protein,carbs,sugar:limit?.25:sugar,fat,saturated,fiber,salt},
   source:'Originaletikett · Nutzerfoto · 30 g Pulver',
   note:`Etikett je 30-g-Sachet · ${label}. ${limit?'Zucker < 0,5 g; 0,25 g ist nur ein Rechenmittelpunkt der Obergrenze. ':''}Mit Wasser zubereiten. Nicht deklarierte Mikronährstoffe bleiben unbekannt.`,
   extra:{dailyDozen:[],...(limit?{upperBounds:{sugar:.5}}:{})},estimatedNutrients:limit?['sugar']:[],...(limit?{upperBounds:{sugar:.5}}:{})}];
 }))
});
export function snickersProfuelPortion150(id,amount='',fallback=''){
 const food=SNICKERS_PROFUEL_FOODS_150.find(f=>f.id===id);if(!food)return null;
 const base=id===SNICKERS_MARACUJA_ID_150?40:30;
 const s=String(amount||fallback||food.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const count=s.match(/^(\d+(?:\.\d+)?)\s*(?:riegel|sachets?|beutel|portion(?:en)?|st[üu]ck(?:e)?)\b/);
 const half=/^(?:½|1\/2|halb(?:e|er|es)?)\s*(?:riegel|sachet|beutel|portion|st[üu]ck)\b/.test(s);
 const grams=g?Number(g[1]):count?Number(count[1])*base:half?base/2:null;
 return Number.isFinite(grams)&&grams>0&&grams<=5000?{grams,unit:'g',portions:grams/base}:null;
}
