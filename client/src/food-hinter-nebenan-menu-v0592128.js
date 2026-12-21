/** User-described Mumbai Cuisine lunch. Recipe/serving composition is estimated. */
export const MUMBAI_CUISINE_CURRY_RICE_ID_129='hinter-nebenan-basmati-rice-vegetarian-curry';
export const MUMBAI_CUISINE_CHAPATI_ID_129='hinter-nebenan-chapati';
const meal=Object.freeze({
 id:MUMBAI_CUISINE_CURRY_RICE_ID_129,emoji:'🍛',title:'Mumbai Cuisine · Basmati-Reis & vegetarisches Curry',group:'Mahlzeiten',
 defaultAmount:'1 Mitnehm-Schüssel (½ Basmati-Reis, ½ vegetarisches Curry; ca. 500 g)',
 kcalLow:500,kcalHigh:800,
 aliases:['Mumbai Cuisine Curry mit Reis','Basmati-Reis und vegetarisches Curry','Vegetarisches Curry mit Basmati-Reis','Mumbai Cuisine Mittagsmenü'],
 recipeNote:'Grobe Rezeptschätzung für eine Mitnehm-Schüssel mit ungefähr gleichen Anteilen gekochtem Basmati-Reis und vegetarischem Curry, zusammen ca. 500 g. Curryrezept, Öl, Kokosmilch, Hülsenfrüchte, tatsächliches Gewicht und Salzgehalt sind unbekannt. Die Kalorienbandbreite von ca. 500–800 kcal ist eine Orientierung, kein gemessener Restaurantwert. Keine Daily-Dozen-Portionen automatisch gutgeschrieben.'
});
const chapati=Object.freeze({
 id:MUMBAI_CUISINE_CHAPATI_ID_129,emoji:'🫓',title:'Chapati · Mumbai Cuisine',group:'Brot & Gebäck',
 defaultAmount:'1 Stück (ca. 40 g)',kcalLow:100,kcalHigh:140,
 aliases:['Chapati','Chapatis','Chapati Brot','Roti','Mumbai Cuisine Chapati'],
 recipeNote:'Grobe Referenzschätzung pro Chapati mit ca. 40 g. Größe und Rezept (Vollkornanteil, Öl/Ghee, Salz) können abweichen. Für zwei Stück die Menge als „2 Stück“ eingeben.'
});
export const MUMBAI_CUISINE_FOODS_129=Object.freeze([meal,chapati]);
const profile=(name,nutrients,note)=>Object.freeze({name,reference:{amount:100,unit:'g'},nutrients,source:'Generische Zutatenreferenz · geschätzte Restaurantportion, Rezept unbekannt',extra:{},note,estimatedNutrients:Object.keys(nutrients)});
export const MUMBAI_CUISINE_PROFILES_129=Object.freeze({
 [MUMBAI_CUISINE_CURRY_RICE_ID_129]:profile(meal.title,{kcal:125,protein:3.4,carbs:20,fat:3.2,saturated:1,fiber:1.6,sugar:2.4,salt:.55},meal.recipeNote),
 [MUMBAI_CUISINE_CHAPATI_ID_129]:profile(chapati.title,{kcal:297,protein:9,carbs:52,fat:7,saturated:1.2,fiber:7.5,sugar:1.5,salt:.6},chapati.recipeNote)
});

const number=s=>Number(String(s).replace(',','.'));
export function mumbaiCuisinePortion129(id,amount='',fallback=''){
 const text=String(amount||fallback||'').trim().toLowerCase().replace(/,/g,'.');
 if(!text)return null;
 const grams=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 if(grams){const g=number(grams[1]);return g>0&&g<=5000?{grams:g,unit:'g',portions:g/100}:null;}
 if(id===MUMBAI_CUISINE_CURRY_RICE_ID_129){
  const m=text.match(/^(\d+(?:\.\d+)?)\s*(?:mitnehm-)?(?:sch[üu]ssel|men[üu]|portion(?:en)?)\b/);
  if(m){const g=number(m[1])*500;return g<=2500?{grams:g,unit:'g',portions:g/500}:null;}
 }
 if(id===MUMBAI_CUISINE_CHAPATI_ID_129){
  const m=text.match(/^(\d+(?:\.\d+)?)\s*(?:st[üu]ck(?:e)?|chapatis?|roti)\b/);
  if(m){const g=number(m[1])*40;return g<=1000?{grams:g,unit:'g',portions:number(m[1])}:null;}
 }
 return null;
}
