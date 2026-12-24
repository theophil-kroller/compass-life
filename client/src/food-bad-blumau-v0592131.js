/** Bad Blumau and Landliebe food presets. Generic house dishes are estimates. */
const estimated=(id,emoji,title,group,defaultAmount,kcal,nutrients,note,aliases=[])=>Object.freeze({
 food:Object.freeze({id,emoji,title,group,defaultAmount,kcalLow:kcal,kcalHigh:kcal,aliases,recipeNote:note}),
 profile:Object.freeze({name:title,reference:{amount:100,unit:'g'},nutrients,source:'Grobe Rezeptschätzung · Rezept nicht vorliegend',note,extra:{dailyDozen:{credited:[]}},estimatedNutrients:Object.keys(nutrients)})
});
const soupNote='Grobe Schätzung für eine Schüssel Kartoffelcremesuppe (ca. 300 g). Rezept, Rahm-/Buttermenge und tatsächliche Portionsgröße sind unbekannt. Keine Mikronährstoffe aus unbekannten Zutaten ergänzt.';
const pannaNote='Grobe Schätzung für eine Portion klassisches Panna cotta (ca. 150 g). Rezept und Portionsgröße variieren; Nährwerte sind nicht gemessen.';
const cakeNote='Grobe Schätzung für ein Stück Blutorangen-Panna-cotta-Kuchen (ca. 150 g). Rezept, Boden, Glasur und Portionsgröße sind unbekannt.';
const winterNote='„Veg. Wintergenuss Wirsi“ · Rogner Bad Blumau, Restaurant RegenTag. Nutzer erinnert Wirsing und möglicherweise Dinkel. Zutaten, Portionsgröße und Rezept konnten online nicht bestätigt werden. Modellportion ca. 450 g; Nährwerte sind eine grobe Schätzung, keine Restaurantangabe.';
export const BAD_BLUMAU_IDS_131=Object.freeze({soup:'bad-blumau-kartoffelcremesuppe',panna:'panna-cotta-klassisch',cake:'bad-blumau-blutorangen-panna-cotta-kuchen',winter:'bad-blumau-veg-wintergenuss-wirsi'});
const SOUP=estimated(BAD_BLUMAU_IDS_131.soup,'🥣','Kartoffelcremesuppe · Bad Blumau','Mahlzeiten','1 Schüssel (ca. 300 g)',260,{kcal:87,protein:2.2,carbs:10,fat:4.2,saturated:2.2,fiber:1.4,salt:.65},soupNote,['Kartoffelcremesuppe','Kartoffelcremesuppe Bad Blumau']);
const PANNA=estimated(BAD_BLUMAU_IDS_131.panna,'🍮','Panna cotta · klassisch','Desserts','1 Portion (ca. 150 g)',300,{kcal:200,protein:3.2,carbs:17,sugar:16,fat:13,saturated:8,fiber:0,salt:.1},pannaNote,['Panna cotta','Panna Cotta klassisch']);
const CAKE=estimated(BAD_BLUMAU_IDS_131.cake,'🍰','Blutorangen-Panna-cotta-Kuchen · Bad Blumau','Desserts','1 Stück (ca. 150 g)',390,{kcal:260,protein:4.5,carbs:31,sugar:20,fat:13,saturated:7,fiber:1.2,salt:.3},cakeNote,['Blutorangen Panna cotta Kuchen','Blutorangen-Panna-cotta-Kuchenstück']);
const WINTER=estimated(BAD_BLUMAU_IDS_131.winter,'🥬','Veg. Wintergenuss Wirsi · RegenTag','Mahlzeiten','1 Teller (ca. 450 g)',540,{kcal:120,protein:5.5,carbs:17,fat:3.5,saturated:.6,sugar:2.5,fiber:4,salt:.7},winterNote,['Veg Wintergenuss Wirsi','Wintergenuss Wirsi','Wirsing Dinkel vegan Bad Blumau']);
export const BAD_BLUMAU_FOODS_131=Object.freeze([SOUP.food,PANNA.food,CAKE.food,WINTER.food]);
export const BAD_BLUMAU_PROFILES_131=Object.freeze({[SOUP.food.id]:SOUP.profile,[PANNA.food.id]:PANNA.profile,[CAKE.food.id]:CAKE.profile,[WINTER.food.id]:WINTER.profile});
export const LANDLIEBE_GRIESSPUDDING_ID_131='landliebe-griesspudding-zimt-125g';
export const LANDLIEBE_GRIESSPUDDING_FOOD_131=Object.freeze({id:LANDLIEBE_GRIESSPUDDING_ID_131,emoji:'🍮',title:'Landliebe Grießpudding · Zimt',group:'Desserts',defaultAmount:'1 kleiner Becher (125 g)',kcalLow:156,kcalHigh:156,aliases:['Landliebe Grießpudding Zimt','Landliebe Grießpudding','Grießpudding Zimt klein'],recipeNote:'Herstellerangaben für den kleinen 125-g-Becher (4 × 125 g): pro 100 g 125 kcal, Fett 5,1 g, gesättigte Fettsäuren 3,4 g, Kohlenhydrate 16 g, Zucker 11 g, Eiweiß 3,5 g, Salz 0,13 g. Pro Becher rechnerisch 156 kcal. Zutaten laut Hersteller: Vollmilch, Sahne, Zucker, 7,5 % Hartweizengrieß, Zimt. Enthält Milch und Gluten; mögliche Spuren anderer Getreide, Senf, Soja und Lupinen. Mikronährstoffe nicht angegeben.'});
export const LANDLIEBE_GRIESSPUDDING_PROFILE_131=Object.freeze({name:LANDLIEBE_GRIESSPUDDING_FOOD_131.title,reference:{amount:100,unit:'g'},nutrients:{kcal:125,protein:3.5,carbs:16,sugar:11,fat:5.1,saturated:3.4,salt:.13},source:'Landliebe Herstellerangaben · Grießpudding Zimt, 4 × 125-g-Becher',note:LANDLIEBE_GRIESSPUDDING_FOOD_131.recipeNote,extra:{dailyDozen:{credited:[]}},estimatedNutrients:[]});
export function badBlumauPortion131(id,amount='',fallback=''){
 const defaults={
  [BAD_BLUMAU_IDS_131.soup]:'1 Schüssel (ca. 300 g)',
  [BAD_BLUMAU_IDS_131.panna]:'1 Portion (ca. 150 g)',
  [BAD_BLUMAU_IDS_131.cake]:'1 Stück (ca. 150 g)',
  [BAD_BLUMAU_IDS_131.winter]:'1 Teller (ca. 450 g)',
  [LANDLIEBE_GRIESSPUDDING_ID_131]:'1 kleiner Becher (125 g)'
 };
 const s=String(amount||fallback||defaults[id]||'').trim().toLowerCase().replace(/,/g,'.');if(!s)return null;
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);if(g){const grams=Number(g[1]);return Number.isFinite(grams)&&grams>0&&grams<=3000?{grams,unit:'g'}:null;}
 const count=s.match(/^(\d+(?:\.\d+)?)\s*(?:portion(?:en)?|schüssel(?:n)?|teller|stück(?:e)?|becher)\b/);
 const byId={
  [BAD_BLUMAU_IDS_131.soup]:300,[BAD_BLUMAU_IDS_131.panna]:150,[BAD_BLUMAU_IDS_131.cake]:150,[BAD_BLUMAU_IDS_131.winter]:450,
  [LANDLIEBE_GRIESSPUDDING_ID_131]:125
 };
 let base=byId[id];if(!base)return null;
 if(!count){const aliases={
  [BAD_BLUMAU_IDS_131.soup]:/^(?:1\s*)?(?:schüssel|portion)\b/,
  [BAD_BLUMAU_IDS_131.panna]:/^(?:1\s*)?(?:portion|panna\s*cotta)\b/,
  [BAD_BLUMAU_IDS_131.cake]:/^(?:1\s*)?(?:stück|portion)\b/,
  [BAD_BLUMAU_IDS_131.winter]:/^(?:1\s*)?(?:teller|portion)\b/,
  [LANDLIEBE_GRIESSPUDDING_ID_131]:/^(?:1\s*)?(?:kleiner\s+becher|becher|portion)\b/
 };if(!aliases[id]?.test(s))return null;}
 const n=count?Number(count[1]):1,grams=n*base;return Number.isFinite(grams)&&grams>0&&grams<=3000?{grams,unit:'g',portions:n}:null;
}
