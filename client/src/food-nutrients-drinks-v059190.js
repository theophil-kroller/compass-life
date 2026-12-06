/** Compass 0.5.91.90: extended custom food nutrient schema and drink presets. */
export const MICRO_FIELDS_190=Object.freeze([
 ['sodium','Natrium','mg'],['vitaminA','Vitamin A','µg RAE'],['vitaminC','Vitamin C','mg'],['vitaminD','Vitamin D','µg'],['vitaminE','Vitamin E','mg'],['vitaminK','Vitamin K (K1/K2)','µg'],
 ['vitaminB1','Vitamin B1','mg'],['vitaminB2','Vitamin B2','mg'],['niacin','Vitamin B3 / Niacin','mg'],['pantothenicAcid','Vitamin B5 / Pantothensäure','mg'],['vitaminB6','Vitamin B6','mg'],['biotin','Vitamin B7 / Biotin','µg'],['folate','Folat','µg DFE'],['vitaminB12','Vitamin B12','µg'],
 ['calcium','Calcium','mg'],['phosphorus','Phosphor','mg'],['iron','Eisen','mg'],['iodine','Jod','µg'],['magnesium','Magnesium','mg'],['zinc','Zink','mg'],['selenium','Selen','µg'],['copper','Kupfer','mg'],['manganese','Mangan','mg'],['chromium','Chrom','µg'],['molybdenum','Molybdän','µg'],['potassium','Kalium','mg'],['choline','Cholin','mg'],['boron','Bor','mg']
]);
const units=Object.fromEntries(MICRO_FIELDS_190.map(([k,,unit])=>[k,unit]));
export function nutrientMax190(key){return key==='kcal'?1200:units[key]?.startsWith('µg')?100000000:units[key]==='mg'?100000:100;}
export const MICRO_PROMPT_190=MICRO_FIELDS_190.map(([key,label,unit])=>`${key} (${label}, ${unit})`).join('; ');
const generic='Grobe Modellschätzung für ein typisches Getränk, nicht produktspezifisch; kein gemessener Wert.';
const lassi={kcal:85,protein:2.6,carbs:13,sugar:12,fat:2.4,saturated:1.5,fiber:.3,calcium:85,phosphorus:65,potassium:140,magnesium:9,vitaminA:25,vitaminC:5,vitaminB2:.12,vitaminB12:.25};
const almdudler={kcal:33,protein:0,carbs:7.9,sugar:7.9,fat:0,saturated:0};
const beer={kcal:43,protein:.4,carbs:3.5,potassium:27,magnesium:6,phosphorus:14,niacin:.5,vitaminB6:.04,folate:5};
const definitions=[
 ['mango-lassi-small','Mango-Lassi klein','🥭',250,lassi,generic,'Joghurt, Mango und Zucker variieren je nach Rezept. Portionsgröße angenommen.'],
 ['mango-lassi-large','Mango-Lassi groß','🥭',500,lassi,generic,'Joghurt, Mango und Zucker variieren je nach Rezept. Portionsgröße angenommen.'],
 ['almdudler-small','Almdudler Original klein','🥤',250,almdudler,'Hersteller: https://almdudler.com/at/almdudler-das-original','Salz < 0,01 g/100 ml; kein exakter Wert, daher nicht als Zahl gespeichert. Mikronährstoffe nicht deklariert.'],
 ['almdudler-large','Almdudler Original groß','🥤',500,almdudler,'Hersteller: https://almdudler.com/at/almdudler-das-original','Salz < 0,01 g/100 ml; kein exakter Wert, daher nicht als Zahl gespeichert. Mikronährstoffe nicht deklariert.'],
 ['beer-small','Bier klein · Märzen/Lager','🍺',330,beer,generic,'Typisches alkoholhaltiges Bier, etwa 5 % vol. angenommen. Energie schließt Alkohol ein.'],
 ['beer-large','Bier groß · Märzen/Lager','🍺',500,beer,generic,'Typisches alkoholhaltiges Bier, etwa 5 % vol. angenommen. Energie schließt Alkohol ein.'],
 ['punch','Punsch · alkoholhaltig','☕',250,{kcal:95,carbs:12,sugar:11},generic,'Frucht-/Tee-Punsch mit Alkohol; Rezept, Zucker und Alkoholgehalt unbekannt.'],
 ['child-punch','Kinderpunsch · alkoholfrei','☕',250,{kcal:48,carbs:12,sugar:11},generic,'Fruchtsaft-/Tee-Punsch ohne Alkohol; Rezept und Verdünnung unbekannt.'],
 ['mulled-wine','Glühwein · alkoholhaltig','🍷',250,{kcal:85,carbs:9,sugar:8},generic,'Gesüßter Wein, Alkoholgehalt und Rezept unbekannt. Energie schließt Alkohol ein.']
];
const preset=(d)=>{const [key,title,emoji,ml,nutrients,source,note]=d;const id='drink-190-'+key;const recipeNote=`${source} ${note} Standardportion ${ml} ml (editierbar). Nicht aufgeführte Nährwerte sind unbekannt, nicht Null.`;return Object.freeze({id,emoji,title,group:'Getränke',defaultAmount:`${ml} ml`,kcalLow:Math.round(nutrients.kcal*ml/100),kcalHigh:Math.round(nutrients.kcal*ml/100),recipeNote,aliases:[title.replace('Mango-Lassi','Mangolassi')]});};
export const DRINK_FOODS_190=Object.freeze(definitions.map(preset));
export const DRINK_PROFILES_190=Object.freeze(Object.fromEntries(definitions.map(d=>{const [key,title,, ,nutrients,source,note]=d;return ['drink-190-'+key,Object.freeze({name:title,reference:{amount:100,unit:'ml'},nutrients:{...nutrients},source,extra:{},note,estimatedNutrients:source===generic?Object.keys(nutrients):[]})];})));
const byId=Object.fromEntries(DRINK_FOODS_190.map(f=>[f.id,f]));
export function drinkPortion190(id,amount='',defaultAmount=''){
 const food=byId[id];if(!food)return null;
 const t=String(amount||defaultAmount||food.defaultAmount).trim();
 const m=t.match(/^(\d+(?:[.,]\d+)?)\s*(ml|cl|l|liter)\b/i);
 if(!m)return null;
 const unit=m[2].toLowerCase(),ml=Number(m[1].replace(',','.'))*(unit==='cl'?10:unit==='ml'?1:1000);
 return Number.isFinite(ml)&&ml>0&&ml<=5000?{grams:ml,unit:'ml',portions:ml/Number(food.defaultAmount.split(' ')[0])}:null;
}
