/** Multinorm Waldfrucht Magnesium-Stick. Label values per stick. */
export const MAGNESIUM_STICK_ID_125='multinorm-magnesium-stick-waldfrucht';
export const MAGNESIUM_STICK_FOOD_125=Object.freeze({
 id:MAGNESIUM_STICK_ID_125,emoji:'💊',title:'Multinorm Magnesium-Stick · Waldfrucht',group:'Supplements',
 defaultAmount:'1 Magnesium-Stick',
 aliases:['Magnesium-Stick','Magnesium Stick','Multinorm Magnesium','Waldfrucht Magnesium-Stick'],
 recipeNote:'Originaletikett · Nutzerfotos: 1 Stick (1,5 g) enthält 250 mg Magnesium (67 % NRV) und 12 mg Vitamin E (100 % NRV). Energie und Makronährstoffe sind nicht angegeben und bleiben unbekannt. Keine Daily-Dozen-Gutschrift.'
});
export const MAGNESIUM_STICK_PROFILE_125=Object.freeze({
 name:MAGNESIUM_STICK_FOOD_125.title,reference:{amount:1,unit:'Stick'},
 nutrients:{magnesium:250,vitaminE:12},
 source:'Originaletikett · Nutzerfotos · Nährwerte je Stick',extra:{},
 note:'1 Stick = 1,5 g · Magnesium 250 mg (67 % NRV) · Vitamin E 12 mg (100 % NRV). Energie und Makronährstoffe sind nicht deklariert, daher unbekannt. Keine Daily-Dozen-Gutschrift.',
 estimatedNutrients:[]
});
export function magnesiumStickPortion125(amount='',fallback=''){
 const text=String(amount||fallback||MAGNESIUM_STICK_FOOD_125.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const match=text.match(/^(\d+(?:\.\d+)?)\s*(?:magnesium\s*[- ]?\s*)?sticks?\b/i);
 const half=/^(?:½|1\/2|halb(?:e|er|es)?)\s*(?:magnesium\s*[- ]?\s*)?sticks?\b/i.test(text);
 const count=match?Number(match[1]):half?.5:null;
 return Number.isFinite(count)&&count>0&&count<=30?{grams:count,unit:'Stick',portions:count}:null;
}
