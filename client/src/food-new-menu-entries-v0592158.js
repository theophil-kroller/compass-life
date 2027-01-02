/** Menu additions 0.5.92.158. Product and recipe sources are recorded per profile. */
export const FOOD_158_IDS=Object.freeze({
 tomatoes:'bio-verde-sonnengetrocknete-tomaten-600g',
 martini:'porn-star-martini-iba'
});
const tomatoNote='Herstellerangaben für bio-verde Tomaten sonnengetrocknet, 600 g, Artikel 10698. Zutaten: 88 % getrocknete Tomaten, Sonnenblumenöl, Meersalz, Branntweinessig, Olivenöl, Basilikum, Oregano. Die Herstellerwerte für Energie und Makros gelten pro 100 g. Ballaststoffe und Mikronährstoffe sind grobe Vergleichsschätzungen anhand getrockneter Tomaten in Öl (USDA SR Legacy 169384), keine Messwerte dieses Produkts. Salz kann deutlich abweichen; Hersteller nennt 5 g pro 100 g. 30 g als angenommene Standardportion, ganze Packung 600 g.';
const martiniNote='Eine Portion nach IBA-Rezept inklusive separat servierten 50 ml Champagner (alternativ Sekt). 50 ml Vanille-Wodka, 20 ml Passionsfruchtlikör, 50 ml Passionsfruchtpüree, 2 Barlöffel Vanillezucker (hier ca. 8 g). Nährwerte sind grobe Rezeptschätzungen. Alkohol liefert zusätzliche Energie. Likör, Zuckermenge und Schaumwein verändern den Brennwert erheblich.';
export const FOOD_158=Object.freeze([
 {id:FOOD_158_IDS.tomatoes,emoji:'🍅',title:'bio-verde · Tomaten sonnengetrocknet in Öl',group:'Gemüse',defaultAmount:'1 Portion (30 g)',kcalLow:88.5,kcalHigh:88.5,
 aliases:['Bioweide Tomaten sonngetrocknet','Bio Verde Tomaten','bioverde sonnengetrocknete Tomaten','Getrocknete Tomaten in Öl','Tomaten sonnengetrocknet 600 g'],recipeNote:tomatoNote},
 {id:FOOD_158_IDS.martini,emoji:'🍸',title:'Porn Star Martini · mit Champagner',group:'Getränke',defaultAmount:'1 Cocktail',kcalLow:265,kcalHigh:265,
 aliases:['Pornstar Martini','Porn Star Martini','Passion Star Martini','Pornstar Cocktail'],recipeNote:martiniNote}
]);
const tomatoNutrients={
 kcal:295,fat:20,saturated:2.3,carbs:23,sugar:13,protein:6.3,salt:5,sodium:2000,
 fiber:5.8,calcium:47,iron:2.7,magnesium:81,phosphorus:139,potassium:1565,
 zinc:.8,copper:.47,manganese:.47,selenium:3,vitaminA:64,vitaminC:102,
 vitaminB1:.19,vitaminB2:.38,niacin:3.6,vitaminB6:.32,folate:23,pantothenicAcid:.48
};
export const FOOD_158_PROFILES=Object.freeze({
 [FOOD_158_IDS.tomatoes]:{
  name:FOOD_158[0].title,reference:{amount:100,unit:'g'},nutrients:tomatoNutrients,
  source:'Hersteller · https://www.bio-verde.de/produkt/tomaten-sonnengetrocknet-600-g/ ; Ballaststoffe und Mikronährstoffe geschätzt nach USDA SR Legacy 169384 · https://fdc.nal.usda.gov/food-details/169384/nutrients',
  note:tomatoNote,extra:{},estimatedNutrients:Object.keys(tomatoNutrients).filter(k=>!['kcal','fat','saturated','carbs','sugar','protein','salt'].includes(k))
 },
 [FOOD_158_IDS.martini]:{
  name:FOOD_158[1].title,reference:{amount:1,unit:'portion'},nutrients:{kcal:265,protein:.5,carbs:24,sugar:21,fat:.3},
  source:'Rezept IBA · https://iba-world.com/iba-cocktail/porn-star-martini/ ; Nährwerte geschätzt',
  note:martiniNote,extra:{alcohol:{label:'Alkohol (geschätzt)',value:24,unit:'g',mode:'estimate'}},
  estimatedNutrients:['kcal','protein','carbs','sugar','fat']
 }
});
export function food158Portion(id,amount='',fallback=''){
 const food=FOOD_158.find(x=>x.id===id);if(!food)return null;
 const s=String(amount||fallback||food.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 if(id===FOOD_158_IDS.tomatoes){
  if(g){const grams=Number(g[1]);return grams>0&&grams<=5000?{grams,unit:'g',portions:grams/30}:null;}
  const n=s.match(/^(\d+(?:\.\d+)?)\s*(?:ganze\s+)?(packung(?:en)?|portion(?:en)?)\b/);
  if(n){const count=Number(n[1]),grams=count*(n[2].startsWith('pack')?600:30);return count>0&&grams<=5000?{grams,unit:'g',portions:grams/30}:null;}
  return null;
 }
 const n=s.match(/^(\d+(?:\.\d+)?)\s*(?:cocktails?|drinks?|portion(?:en)?|martinis?)\b/);
 if(n){const count=Number(n[1]);return count>0&&count<=20?{grams:count,unit:'portion',portions:count}:null;}
 return null;
}
