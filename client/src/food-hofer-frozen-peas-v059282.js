/** Compass Life 0.5.92.82 · HOFER Zurück zum Ursprung BIO-Junge Erbsen.
 * Product-label macros are from the Hofer-owned brand's product page.
 * Micronutrients and fibre are generic frozen-pea reference values, explicitly
 * estimates rather than this pack's label. A handful is an editable 75 g guess.
 */
export const HOFER_PEAS_HANDFUL_GRAMS_282=75;
export const HOFER_FROZEN_PEAS_ID_282='hofer-zurueck-zum-ursprung-bio-junge-erbsen-tk';
export const HOFER_FROZEN_PEAS_NUTRIENTS_282=Object.freeze({
 kcal:59,protein:5,carbs:5.5,sugar:3,fat:0.9,saturated:0.2,salt:0.01,
 fiber:4.5,calcium:22,iron:1.53,magnesium:26,phosphorus:82,potassium:153,sodium:108,zinc:0.82,copper:0.124,manganese:0.336,selenium:1.9,
 vitaminC:18,thiamin:0.259,riboflavin:0.1,niacin:1.723,pantothenic:0.547,vitaminB6:0.083,folate:53,vitaminA:103,choline:27
});
const aliases=Object.freeze(['Hofer Tiefkühlerbsen','Hofer TK-Erbsen','Zurück zum Ursprung BIO-Junge Erbsen','Bio junge Erbsen Hofer','Tiefkühlerbsen','TK-Erbsen','Erbsen tiefgekühlt']);
const note='Produktidentifikation: HOFER-Eigenmarke Zurück zum Ursprung BIO-Junge Erbsen, 750-g-Beutel, Zutaten nur Erbsen. Herstellerseite je 100 g: 59 kcal, 5 g Eiweiß, 5,5 g Kohlenhydrate (davon 3 g Zucker), 0,9 g Fett (0,2 g gesättigt), 0,01 g Salz. Die Packung nennt keine Ballaststoffe oder Mikronährstoffe; diese Werte stammen deshalb als Näherung aus USDA SR Legacy, „Peas, green, frozen, unprepared“ (NDB 11312), darunter 4,5 g Ballaststoffe, 18 mg Vitamin C, 53 µg Folat, 153 mg Kalium und weitere ausgewiesene Mineralstoffe/Vitamine. Nicht chargen- oder produktspezifisch. 1 Handvoll = geschätzte 75 g, nicht gewogen; für genauere Mengen bitte Gramm eingeben. Keine Zubereitungsfette oder Salzzugabe eingerechnet.';
export const HOFER_FROZEN_PEAS_FOOD_282=Object.freeze({
 id:HOFER_FROZEN_PEAS_ID_282,emoji:'🟢',title:'Hofer BIO-Tiefkühlerbsen · Zurück zum Ursprung',group:'Gemüse',
 defaultAmount:'1 Handvoll (ca. 75 g)',kcalLow:44,kcalHigh:44,recipeNote:note,aliases
});
export const HOFER_FROZEN_PEAS_PROFILE_282=Object.freeze({
 name:HOFER_FROZEN_PEAS_FOOD_282.title,reference:{amount:100,unit:'g'},nutrients:HOFER_FROZEN_PEAS_NUTRIENTS_282,
 source:'HOFER / Zurück zum Ursprung product page for labelled macros; USDA National Nutrient Database SR Legacy, NDB 11312 for estimated fibre and micronutrients',
 note,extra:{dailyDozen:['vegetables (green peas; 120 g reference portion)'],antiAgingEight:{credited:[]}},estimatedNutrients:['fiber','calcium','iron','magnesium','phosphorus','potassium','sodium','zinc','copper','manganese','selenium','vitaminC','thiamin','riboflavin','niacin','pantothenic','vitaminB6','folate','vitaminA','choline']
});
export function hoferFrozenPeasPortion282(amount='',fallback=HOFER_FROZEN_PEAS_FOOD_282.defaultAmount){
 const text=String(amount||fallback||'').trim().toLocaleLowerCase('de-AT').replace(/,/g,'.');
 const grams=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/),handful=text.match(/^(\d+(?:\.\d+)?)\s*handvoll\b/),portions=text.match(/^(\d+(?:\.\d+)?)\s*portion(?:en)?\b/);
 const half=/^(?:½|halb(?:e|er|es)?)\s*(?:handvoll|portion)\b/.test(text),one=/^(?:eine?|einer)\s*handvoll\b/.test(text);
 const mass=grams?Number(grams[1]):handful?Number(handful[1])*HOFER_PEAS_HANDFUL_GRAMS_282:portions?Number(portions[1])*HOFER_PEAS_HANDFUL_GRAMS_282:half?HOFER_PEAS_HANDFUL_GRAMS_282/2:one?HOFER_PEAS_HANDFUL_GRAMS_282:null;
 return Number.isFinite(mass)&&mass>0&&mass<=2000?{grams:mass,portions:mass/HOFER_PEAS_HANDFUL_GRAMS_282,unit:'g',estimatedMass:!grams}:null;
}
