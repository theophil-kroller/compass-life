/** Compass Life 0.5.91.84 · Label-verified drink, photographed 2026-12-02.
 * NUTRITION IS PER 100 mL. Do not equate 520 g carton NET MASS with 500 mL volume.
 * `grams` is a legacy compatibility scalar consumed by foodPortion148; when unit='ml'
 * it represents millilitres, NOT physical grams. This is safe because the matching
 * nutrition reference is also expressed in mL. No density is inferred.
 */
export const MUCKI_ID_184='mucki-schwedenbomben-chocolate-coconut-protein-500ml-20261202';
const LABEL_100ML=Object.freeze({kcal:52,protein:8,carbs:3.8,sugar:3.6,fat:0.4,saturated:0.2,salt:0.09});
const NOTE='Originaletikett auf Nutzerfotos 02.12.2026: mucki Protein 40 g · Schwedenbomben · Chocolate & Coconut. 500 ml Trinkpackung = 260 kcal, 40 g Eiweiß, 19 g Kohlenhydrate (18 g Zucker), 2 g Fett (1 g gesättigt) und 0,45 g Salz. Nährwerte je 100 ml, nicht je 100 g; der Aufdruck 520 g beschreibt nicht das Nährwert-Bezugsvolumen. Milchbasierter Shake mit 75 % Magermilchkonzentrat, Wasser und 1 % Kakaopulver; mit Acesulfam K und Sucralose, laut Verpackung ohne Zuckerzusatz, mit natürlich vorkommendem Zucker. Laktosefrei laut Verpackung (<0,1 g/100 ml). Enthält Milch, nicht vegan. Nicht deklarierte Ballaststoffe, Vitamine und Mineralstoffe bleiben unbekannt. Keine Daily-Dozen-Pflanzenportion und keine angenommene Anti-Aging-Wirkung.';
export const MUCKI_FOOD_184=Object.freeze({
 id:MUCKI_ID_184,title:'mucki Protein 40 g · Schwedenbomben Chocolate & Coconut',emoji:'🥤',group:'Getränke',
 defaultAmount:'1 Packung (500 ml)',kcalLow:260,kcalHigh:260,recipeNote:NOTE,
 aliases:['mucki Schwedenbomben','mucki Schoko Kokos','Schwedenbomben Protein Drink','mucki Chocolate Coconut','mucki Proteinshake 40 g']
});
export const MUCKI_PROFILE_184=Object.freeze({
 name:MUCKI_FOOD_184.title,reference:{amount:100,unit:'ml'},nutrients:LABEL_100ML,
 source:'Originaletikett · Nutzerfotos 02.12.2026',extra:{},note:NOTE,estimatedNutrients:[]
});
const norm=x=>String(x??'').trim().toLocaleLowerCase('de-AT').replace(/,/g,'.');
/** Supports the whole tetra pack, measured ml/L and useful fractions of a pack. */
export function muckiPortion184(input='',defaultAmount=MUCKI_FOOD_184.defaultAmount){
 const s=norm(input||defaultAmount);if(!s||/^[−–-]/.test(s))return null;
 const numeric=s.match(/^(\d+(?:\.\d+)?)\s*(ml|milliliter|millilitre|l|liter|litre|packung(?:en)?|paket(?:e)?|tetrapak(?:s)?|glas|gl[aä]ser|portion(?:en)?)\b/);
 const half=s.match(/^(?:½|halb(?:e|er|es)?)\s*(packung|paket|tetrapak|glas|portion)\b/);
 let ml=null;
 if(numeric){const n=Number(numeric[1]);const u=numeric[2];ml=u==='l'||u==='liter'||u==='litre'?n*1000:/^(?:ml|milliliter|millilitre)$/.test(u)?n:/^gl/.test(u)?n*250:n*500;}
 else if(half)ml=half[1]==='glas'?125:250;
 if(!Number.isFinite(ml)||ml<=0||ml>5000)return null;
 return {grams:ml,unit:'ml',milliliters:ml,portions:ml/500};
}
