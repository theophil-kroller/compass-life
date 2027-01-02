/** Menu additions 0.5.92.156. Package values are taken from the user's photos.
 * Generic Sugo, steamed beet and homemade pudding remain clearly marked estimates.
 */
export const FOOD_156_IDS=Object.freeze({
 camembert:'back-camembert-wildpreiselbeer-2-stueck',
 linguine:'hofer-linguine-al-peperoncino-trocken',
 wholegrain:'vollkornspaghetti-trocken',
 sugo:'hofer-tomatensugo',
 beet:'rote-ruebe-gedaempft',
 matcha:'matcha-wasser-stevia-500ml',
 bananaPudding:'bananenpudding-hausgemacht'
});
const estimated=(id,emoji,title,group,defaultAmount,kcal,nutrients,note,aliases=[])=>({
 id,emoji,title,group,defaultAmount,kcalLow:kcal,kcalHigh:kcal,aliases,recipeNote:note
});
const camNote='Packungsangaben aus Nutzerfoto. Die Verpackung nennt 4 Portionen à 87,5 g (je 1 Back-Camembert mit Preiselbeer-Dip): je Portion 264 kcal, 17 g Fett, 7,8 g gesättigte Fettsäuren, 16 g Kohlenhydrate, 6 g Zucker, 1,4 g Ballaststoffe, 12 g Eiweiß und 1,4 g Salz. Deine Standardportion sind 2 Stück, also 2 Packungsportionen = ca. 175 g und 528 kcal.';
const linguineNote='Originaletikett aus Nutzerfoto, trockenes Produkt. Je 100 g: 354 kcal, Fett 1,3 g (gesättigt 0,3 g), Kohlenhydrate 72 g (Zucker 2,5 g), Ballaststoffe 3,1 g, Eiweiß 12 g, Salz <0,01 g. Standardportion 80 g trocken. Nach dem Kochen ist das Gewicht höher, die Nährwerte beziehen sich weiterhin auf die trockene Menge.';
const wholegrainNote='Generische Schätzung für trockene Vollkornspaghetti, da kein konkretes Produktetikett vorliegt. Standardportion 80 g trocken. Als eigenständiger Vollkorn-Eintrag vom vorhandenen Dinkel-Spaghetti-Eintrag getrennt.';
const sugoNote='Nutzerfoto vom Sugo-Etikett: je 100 g 36 kcal, Fett 0,1 g, Kohlenhydrate 7 g (Zucker 6,7 g), Eiweiß 1,5 g, Salz 0,90 g. Ballaststoffe nicht deklariert und daher unbekannt. Standardportion 150 g ist geschätzt.';
const beetNote='Generische Nährwertschätzung für gedämpfte/gekochte Rote Rübe ohne zusätzliches Öl oder Salz. Standardportion hier mit 150 g angesetzt. Nährwerte und Portionsgewicht können je nach Sorte und Zubereitung abweichen.';
const matchaNote='Standardgetränk aus 1 TL Matchapulver (hier ca. 2 g) in 500 ml Wasser mit Stevia. Wasser und Stevia ohne relevante Kalorien angesetzt. Der Pulveranteil nutzt die vorhandene Matcha-Referenz und bleibt eine Näherung, sofern Löffelgewicht und konkrete Packungswerte abweichen.';
const puddingNote='Rezeptschätzung nach dem beschriebenen hausgemachten Bananenpudding ohne Kekse, mit Banane, Milch, Speisestärke und etwas Monin-Sirup. Die genaue Rezeptmenge wurde hier nicht übergeben. Rechenannahme für den ganzen Ansatz: 4 Bananen (je ca. 120 g essbarer Anteil), 500 ml Milch mit 1,5 % Fett, 40 g Speisestärke und 20 g Sirup. Standardportion ist ¼ Ansatz, ca. 260 g. Werte sind geschätzt und ändern sich mit Milch, Bananengröße und Sirupmenge.';

export const FOOD_156=[
 estimated(FOOD_156_IDS.camembert,'🧀','Back-Camembert mit Wildpreiselbeer-Dip · 2 Stück','Mahlzeiten','1 Portion (2 Stück, ca. 175 g)',528,
  {kcal:528,protein:24,carbs:32,sugar:12,fat:34,saturated:15.6,fiber:2.8,salt:2.8},camNote,['Überbackener Camembert mit Preiselbeeren','Camembert Preiselbeeren','Back-Camembert Preiselbeeren']),
 estimated(FOOD_156_IDS.linguine,'🌶️','Linguine al Peperoncino · trocken','Mahlzeiten','80 g trocken',283.2,
  {kcal:354,protein:12,carbs:72,sugar:2.5,fat:1.3,saturated:.3,fiber:3.1,salt:.005},linguineNote,['Peperoncino Linguine','Linguine mit Chili','Gourmet Finest Cuisine Linguine']),
 estimated(FOOD_156_IDS.wholegrain,'🍝','Vollkornspaghetti · trocken','Mahlzeiten','80 g trocken',280,
  {kcal:350,protein:13,carbs:65,sugar:3,fat:2.5,saturated:.5,fiber:8.5,salt:.03},wholegrainNote,['Vollkorn-Spaghetti','Vollkornspaghetti gekocht','Spaghetti Vollkorn']),
 estimated(FOOD_156_IDS.sugo,'🍅','Tomatensugo · Hofer/Aldi','Mahlzeiten','150 g',54,
  {kcal:36,protein:1.5,carbs:7,sugar:6.7,fat:.1,saturated:0,salt:.9},sugoNote,['Tomatensugo','Sugo','Hofer Sugo','Aldi Sugo']),
 estimated(FOOD_156_IDS.beet,'🫜','Rote Rübe · gedämpft','Gemüse','1 Portion (ca. 150 g)',66,
  {kcal:44,protein:1.7,carbs:10,sugar:7,fat:.2,saturated:.03,fiber:2,salt:.1},beetNote,['Gedämpfte rote Rübe','Rote Bete gedämpft','Rote Rüben gekocht','Rote Rübe gekocht']),
 estimated(FOOD_156_IDS.matcha,'🍵','Matcha mit Wasser und Stevia · 500 ml','Getränke','1 Glas (500 ml; 1 TL Matcha)',7,
  {kcal:3.5,protein:.31,carbs:.67,sugar:.03,fat:.06,saturated:.01,fiber:.2,salt:0},matchaNote,['Matcha Wasser Stevia','Matcha-Tee mit Stevia','Matcha 500 ml']),
 estimated(FOOD_156_IDS.bananaPudding,'🍌','Bananenpudding · hausgemacht, ohne Kekse','Desserts','¼ Ansatz (ca. 260 g)',220,
  {kcal:220,protein:5.6,carbs:46.4,sugar:24.6,fat:2.3,saturated:1.2,fiber:3.1,salt:.12},puddingNote,['Bananen Pudding hausgemacht','Bananenpudding mit Speisestärke','Bananenpudding Monin'])
];
const profiles=[
 {name:FOOD_156[0].title,reference:{amount:87.5,unit:'g'},nutrients:{kcal:264,protein:12,carbs:16,sugar:6,fat:17,saturated:7.8,fiber:1.4,salt:1.4},source:'Packungsangabe · Nutzerfoto',note:camNote},
 {name:FOOD_156[1].title,reference:{amount:100,unit:'g'},nutrients:{kcal:354,protein:12,carbs:72,sugar:2.5,fat:1.3,saturated:.3,fiber:3.1,salt:.005},source:'Originaletikett · Nutzerfoto',note:linguineNote},
 {name:FOOD_156[2].title,reference:{amount:100,unit:'g'},nutrients:{kcal:350,protein:13,carbs:65,sugar:3,fat:2.5,saturated:.5,fiber:8.5,salt:.03},source:'Generische Vollkornspaghetti-Referenz · Schätzung',note:wholegrainNote},
 {name:FOOD_156[3].title,reference:{amount:100,unit:'g'},nutrients:{kcal:36,protein:1.5,carbs:7,sugar:6.7,fat:.1,saturated:0,salt:.9},source:'Sugo-Etikett · Nutzerfoto',note:sugoNote},
 {name:FOOD_156[4].title,reference:{amount:100,unit:'g'},nutrients:{kcal:44,protein:1.7,carbs:10,sugar:7,fat:.2,saturated:.03,fiber:2,salt:.1},source:'Generische Referenz für gekochte Rote Rübe · Schätzung',note:beetNote},
 {name:FOOD_156[5].title,reference:{amount:1,unit:'g'},nutrients:{kcal:3.5,protein:.155,carbs:.335,sugar:.015,fat:.03,saturated:.005,fiber:.1,salt:0},source:'Matcha-Pulver-Referenz · ca. 2 g pro TL geschätzt',note:matchaNote},
 {name:FOOD_156[6].title,reference:{amount:100,unit:'g'},nutrients:{kcal:84.6,protein:2.15,carbs:17.85,sugar:9.46,fat:.88,saturated:.46,fiber:1.19,salt:.046},source:'Rezeptschätzung · ¼ Ansatz, Rezeptmengen angenommen',note:puddingNote}
];
export const FOOD_156_PROFILES=Object.freeze(Object.fromEntries(FOOD_156.map((food,i)=>[food.id,Object.freeze({
 ...profiles[i],extra:{dailyDozen:{credited:[]}},estimatedNutrients:i===0||i===1||i===3?[]:Object.keys(profiles[i].nutrients)
})])));
const toNumber=m=>Number(m[1].replace(',','.'));
export function food156Portion(id,amount='',fallback=''){
 const food=FOOD_156.find(x=>x.id===id);if(!food)return null;
 const s=String(amount||fallback||food.defaultAmount).trim().toLowerCase().replace(/,/g,'.');
 const g=s.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 if(g){const grams=toNumber(g);return grams>0&&grams<=5000?{grams,unit:'g',portions:grams/(id===FOOD_156_IDS.camembert?87.5:100)}:null;}
 const n=s.match(/^(\d+(?:\.\d+)?)/),count=n?toNumber(n):1;
 if(id===FOOD_156_IDS.camembert){
  if(/^(?:1\s*)?(?:portion|standardportion)\b/.test(s)||/^2\s*(?:st[üu]ck(?:e)?|camembert)\b/.test(s))return {grams:175,unit:'g',portions:2};
  if(/^1\s*(?:st[üu]ck|camembert)\b/.test(s))return {grams:87.5,unit:'g',portions:1};
  if(/^4\s*(?:st[üu]ck(?:e)?|camembert)\b/.test(s))return {grams:350,unit:'g',portions:4};
 }
 if(id===FOOD_156_IDS.linguine||id===FOOD_156_IDS.wholegrain){
  if(/gekocht|gegart/.test(s))return {grams:count*80,unit:'g',portions:count,sourceMass:'dry-equivalent'};
  if(/^\d+(?:\.\d+)?\s*(?:portion(?:en)?|teller)\b/.test(s))return {grams:count*80,unit:'g',portions:count};
  if(/^\d+(?:\.\d+)?\s*(?:g|gramm)\b/.test(s))return {grams:toNumber(g),unit:'g'};
 }
 if(id===FOOD_156_IDS.sugo||id===FOOD_156_IDS.beet){
  const grams=id===FOOD_156_IDS.sugo?150:150;
  if(/^\d+(?:\.\d+)?\s*(?:portion(?:en)?|glas|sch[üu]ssel)\b/.test(s))return {grams:count*grams,unit:'g',portions:count};
 }
 if(id===FOOD_156_IDS.matcha){
  if(/^\d+(?:\.\d+)?\s*(?:glas|portion(?:en)?)\b/.test(s)||/^500\s*ml\b/.test(s))return {grams:count*2,unit:'g',portions:count};
  if(/^\d+(?:\.\d+)?\s*(?:ml|milliliter)\b/.test(s))return {grams:toNumber(s.match(/^(\d+(?:\.\d+)?)/))*2/500,unit:'g'};
 }
 if(id===FOOD_156_IDS.bananaPudding){
  if(/^1\s*(?:portion|viertel)\b/.test(s)||/^¼(?:\s|$)/.test(s)||/^1\/4\s*(?:ansatz|menge|rezept)/.test(s))return {grams:260,unit:'g',portions:1};
  if(/^(\d+(?:\.\d+)?)\s*(?:portion(?:en)?|ansatz|menge|rezepte?)\b/.test(s)){
   const servings=Number(s.match(/^(\d+(?:\.\d+)?)/)[1]);
   return {grams:servings*260,unit:'g',portions:servings};
  }
  if(/^(\d+)\s*¼(?:\s|$)/.test(s)){const servings=Number(s.match(/^(\d+)/)[1]);return {grams:servings*260,unit:'g',portions:servings};}
 }
 return null;
}
