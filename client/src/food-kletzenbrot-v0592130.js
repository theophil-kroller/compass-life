/** Homemade Kletzenbrot preset. Recipe and slice weight were not supplied, so values are explicitly estimated. */
export const KLETZENBROT_ID_130='kletzenbrot-hausgemacht';
export const KLETZENBROT_SLICE_GRAMS_130=60;
export const KLETZENBROT_FOOD_130=Object.freeze({
 id:KLETZENBROT_ID_130,emoji:'🍞',title:'Kletzenbrot · hausgemacht',group:'Backwaren',
 defaultAmount:'1 mitteldicke Scheibe (ca. 60 g)',kcalLow:180,kcalHigh:180,
 aliases:['Kletzenbrot','Kletzen Brot','Früchtebrot mit Kletzen','Birnenbrot'],
 recipeNote:'Grobe Rezeptschätzung, da das konkrete Hausrezept und das Scheibengewicht nicht vorliegen. Standardportion: 1 mitteldicke Scheibe, hier mit ca. 60 g angesetzt. Nährwerte sind ein Näherungswert für Früchtebrot mit Trockenfrüchten und Mehl. Je nach Trockenfrucht-, Nuss-, Zucker- und Mehlanteil kann der tatsächliche Wert deutlich abweichen. Wenn du das Brot oder eine Scheibe wiegst, kannst du die Grammmenge eingeben.'
});
export const KLETZENBROT_PROFILE_130=Object.freeze({
 name:KLETZENBROT_FOOD_130.title,reference:{amount:100,unit:'g'},
 nutrients:{kcal:300,protein:6,carbs:60,sugar:32,fat:4,saturated:.6,fiber:7,salt:.4},
 source:'Grobe Rezeptschätzung für hausgemachtes Früchtebrot · Rezept nicht vorliegend',
 note:KLETZENBROT_FOOD_130.recipeNote,extra:{dailyDozen:{credited:[]}},
 estimatedNutrients:['kcal','protein','carbs','sugar','fat','saturated','fiber','salt']
});
export function kletzenbrotPortion130(amount='',fallback=KLETZENBROT_FOOD_130.defaultAmount){
 const s=String(amount||fallback||KLETZENBROT_FOOD_130.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const count=s.match(/^(\d+(?:\.\d+)?)\s*(?:scheiben?|portion(?:en)?)\b/);
 const medium=/^(?:1\s*)?(?:mittel(?:dicke|dickes?)\s+)?scheibe\b/.test(s)||/^(?:ein(?:e)?\s+)?mitteldicke scheibe\b/.test(s);
 const grams=g?Number(g[1]):count?Number(count[1])*KLETZENBROT_SLICE_GRAMS_130:medium?KLETZENBROT_SLICE_GRAMS_130:null;
 return Number.isFinite(grams)&&grams>0&&grams<=2000?{grams,unit:'g',portions:grams/KLETZENBROT_SLICE_GRAMS_130,estimatedMass:!g}:null;
}
