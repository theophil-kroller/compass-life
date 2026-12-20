/** Fresh add-ons, homemade fruit jams and Hofer's Bio-Schafschnittkäse. */
const USDA_SR28='USDA National Nutrient Database for Standard Reference, Release 28 (2016)';

export const PARSLEY_ID_126='parsley-fresh-chopped';
export const HORSERADISH_ID_126='horseradish-fresh-grated';
export const RED_POINTED_PEPPER_ID_126='red-pointed-pepper-raw';
export const SHEEP_CHEESE_ID_126='hofer-zurueck-zum-ursprung-bio-sheep-cheese';
export const JAM_IDS_126=Object.freeze({blueberry:'homemade-blueberry-jam',apricot:'homemade-apricot-jam',jostaberry:'homemade-jostaberry-jam',strawberry:'homemade-strawberry-jam',kiwi:'homemade-kiwi-jam'});

export const FRESH_MENU_FOODS_126=Object.freeze([
 {id:PARSLEY_ID_126,emoji:'🌿',title:'Petersilie · frisch, gehackt',group:'Gemüse',defaultAmount:'1 kleines Glas (ca. 20 g)',aliases:['Frischer Petersil','Petersil gehackt','Petersilie gehackt'],recipeNote:'Portionsschätzung: ein kleines Glas gehackte Petersilie ≈ 20 g. Tatsächliches Volumen und Gewicht können variieren.'},
 {id:HORSERADISH_ID_126,emoji:'🌱',title:'Kren · frisch gerieben',group:'Gemüse',defaultAmount:'1 Handvoll (ca. 15 g)',aliases:['Frischer Kren','Meerrettich frisch gerieben','Kren gerieben'],recipeNote:'Portionsschätzung: eine kleine handgegriffene Menge frisch geriebenen Krens ≈ 15 g. Die Referenzwerte beruhen auf USDA „prepared horseradish“ und sind deshalb für frische Wurzel nur eine Näherung.'},
 {id:RED_POINTED_PEPPER_ID_126,emoji:'🫑',title:'Spitzpaprika · rot, roh',group:'Gemüse',defaultAmount:'1 rote Spitzpaprika (ca. 100 g essbar)',aliases:['Rote Spitzpaprika','Spitzpaprika rot','Paprika rot roh'],recipeNote:'USDA-Referenz für rohe rote süße Paprika. Portionsschätzung: 100 g essbarer Anteil je Spitzpaprika; Kerne und Stiel nicht mitgerechnet. Größe und Sorte variieren.'},
 ...Object.entries(JAM_IDS_126).map(([fruit,id])=>({
  id,emoji:'🍯',title:`${({blueberry:'Blaubeer',apricot:'Marillen',jostaberry:'Jostabeer',strawberry:'Erdbeer',kiwi:'Kiwi'})[fruit]}marmelade · hausgemacht`,group:'Süßes',defaultAmount:'1 EL (ca. 20 g)',
  aliases:({blueberry:['Blaubeermarmelade','Heidelbeermarmelade hausgemacht'],apricot:['Marillenmarmelade','Aprikosenmarmelade hausgemacht'],jostaberry:['Jostabeermarmelade','Josta-Marmelade'],strawberry:['Erdbeermarmelade','Erdbeer-Konfitüre hausgemacht'],kiwi:['Kiwi-Marmelade','Kiwimarmelade hausgemacht']})[fruit],
  recipeNote:'Grobe Rezeptschätzung pro Portion. Annahme: frische Früchte und Gelierzucker 2:1 (2 Teile Frucht : 1 Teil Gelierzucker), ohne weitere Zutaten. Frucht-Sorte, Kochverlust und tatsächliches Mischungsverhältnis verändern die Werte. Für genaue Werte das konkrete Rezept bzw. Endgewicht verwenden. Als gezuckerte Marmelade wird keine Daily-Dozen-Fruchtportion gutgeschrieben.'
 })),
 {id:SHEEP_CHEESE_ID_126,emoji:'🧀',title:'Zurück zum Ursprung Bio-Schafschnittkäse Natur · Hofer',group:'Milchprodukte',defaultAmount:'½ Portion (15 g)',aliases:['Hofer Bio-Schafkäse','Bio Schafkäse Natur','Hofer Schafkäse','Zurück zum Ursprung Schafkäse'],recipeNote:'Herstellerangaben pro 100 g. Standardportion hier als halbe Herstellerportion angesetzt: 15 g (Herstellerportion ca. 30 g). 200-g-Packung. Pasteurisierte Bio-Schafmilch, Salz und mikrobielles Lab.'}
]);

const fresh=(name,nutrients,source,note,estimatedNutrients=[])=>Object.freeze({name,reference:{amount:100,unit:'g'},nutrients,source,extra:{},note,estimatedNutrients});
export const FRESH_MENU_PROFILES_126=Object.freeze({
 [PARSLEY_ID_126]:fresh('Petersilie · frisch, gehackt',{kcal:36,protein:2.97,carbs:6.33,sugar:.85,fat:.79,saturated:.132,fiber:3.3,calcium:138,iron:6.2,magnesium:50,phosphorus:58,potassium:554,sodium:56,zinc:1.07,copper:.149,manganese:.16,vitaminA:421,vitaminC:133,vitaminK:1640,folate:152},`${USDA_SR28} · NDB 11297 · https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg11.pdf#page=1162`,'Kleine-Glas-Portion ist mit ca. 20 g geschätzt.',[]),
 [HORSERADISH_ID_126]:fresh('Kren · frisch gerieben',{kcal:48,protein:1.18,carbs:11.29,sugar:7.99,fat:.69,saturated:.09,fiber:3.3},`${USDA_SR28} · NDB 02055 · prepared horseradish · https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg02.pdf#page=9`,'Die Rohwurzel ist nicht direkt analysiert. Näherung aus USDA „prepared horseradish“; Gewürze, Essig oder Salz einer konkreten Fertigzubereitung werden nicht mitgebucht.', ['kcal','protein','carbs','sugar','fat','saturated','fiber']),
 [RED_POINTED_PEPPER_ID_126]:fresh('Spitzpaprika · rot, roh',{kcal:31,protein:.99,carbs:6.03,sugar:4.2,fat:.3,saturated:.027,fiber:2.1,calcium:7,iron:.43,magnesium:12,phosphorus:26,potassium:211,sodium:4,vitaminA:157,vitaminC:127.7,vitaminE:1.58,vitaminK:4.9,folate:46},`${USDA_SR28} · NDB 11821 · Peppers, sweet, red, raw · https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg11.pdf#page=1351`,'Nährwerte je 100 g essbare rohe rote Paprika. Das Einzelgewicht einer Spitzpaprika ist geschätzt.', ['kcal','protein','carbs','sugar','fat','saturated','fiber','calcium','iron','magnesium','phosphorus','potassium','sodium','vitaminA','vitaminC','vitaminE','vitaminK','folate']),
 [SHEEP_CHEESE_ID_126]:fresh('Zurück zum Ursprung Bio-Schafschnittkäse Natur · Hofer',{kcal:394,protein:26,carbs:.5,sugar:.5,fat:32,saturated:22,salt:1.5},'Herstellerangaben · https://www.zurueckzumursprung.at/produkte/bio-schafschnittkaese-natur-200g/','Herstellerwerte pro 100 g. ½ der angegebenen Herstellerportion von ca. 30 g = 15 g.',[]),
 ...Object.fromEntries(Object.entries(JAM_IDS_126).map(([fruit,id])=>[id,{
  name:`${({blueberry:'Blaubeer',apricot:'Marillen',jostaberry:'Jostabeer',strawberry:'Erdbeer',kiwi:'Kiwi'})[fruit]}marmelade · hausgemacht`,reference:{amount:100,unit:'g'},
  nutrients:({blueberry:{kcal:207,protein:.5,carbs:50,sugar:44,fat:.2,saturated:.02,fiber:1.4},apricot:{kcal:206,protein:.6,carbs:49,sugar:42,fat:.2,saturated:.02,fiber:1.5},jostaberry:{kcal:207,protein:.7,carbs:49,sugar:41,fat:.2,saturated:.02,fiber:2.1},strawberry:{kcal:204,protein:.5,carbs:49,sugar:42,fat:.2,saturated:.02,fiber:1.3},kiwi:{kcal:211,protein:.7,carbs:50,sugar:42,fat:.3,saturated:.02,fiber:1.6}})[fruit],
  source:'Grobe Rezeptschätzung · angenommene Mischung 2 Teile frische Frucht : 1 Teil Gelierzucker 2:1',extra:{},
  note:'Schätzwert, kein Etikett- oder Rezeptmesswert. Zugrunde gelegt sind frische Frucht und Gelierzucker 2:1, ohne weitere Zutaten. Tatsächliche Werte hängen von Frucht, Wasserverlust und Endgewicht ab. Keine Daily-Dozen-Gutschrift als ganze Fruchtportion.',
  estimatedNutrients:['kcal','protein','carbs','sugar','fat','saturated','fiber']
 }]))
});

function amountNumber(match){return Number(match[1].replace(',','.'));}
export function foodMenuPortion126(id,amount='',fallback=''){
 const text=String(amount||fallback||'').trim().toLowerCase().replace(/,/g,'.');
 if(!text)return null;
 if(id===SHEEP_CHEESE_ID_126&&/^(?:½|1\/2)\s*(?:portion|herstellerportion)\b/.test(text))return {grams:15,unit:'g',portions:.15};
 const n=text.match(/^(\d+(?:\.\d+)?)/);if(!n)return null;
 const count=amountNumber(n);
 let grams=null;
 if(id===PARSLEY_ID_126){if(/^\d+(?:\.\d+)?\s*(?:kleines?\s*)?(?:glas|gläser|glaeser)\b/.test(text))grams=count*20;}
 else if(id===HORSERADISH_ID_126){if(/^\d+(?:\.\d+)?\s*handvoll\b/.test(text))grams=count*15;}
 else if(id===RED_POINTED_PEPPER_ID_126){if(/^\d+(?:\.\d+)?\s*(?:rote\s+)?(?:spitz)?paprika\b/.test(text))grams=count*100;}
 else if(id===SHEEP_CHEESE_ID_126){if(/^1\s*(?:portion|herstellerportion)\b/.test(text))grams=30;}
 else if(Object.values(JAM_IDS_126).includes(id)){if(/^\d+(?:\.\d+)?\s*(?:el|esslöffel|essloeffel)\b/.test(text))grams=count*20;}
 const mass=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);if(mass)grams=amountNumber(mass);
 return Number.isFinite(grams)&&grams>0&&grams<=5000?{grams,unit:'g',portions:grams/100}:null;
}
