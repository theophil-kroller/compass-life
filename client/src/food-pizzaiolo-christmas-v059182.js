/** Compass Life 0.5.91.82 — Austrian vegetarian restaurant foods and actual
 * Christmas-party meal on 01.12.2026. Restaurant descriptions are user-supplied;
 * all quantities and macro values are ILLUSTRATIVE ESTIMATES, NOT menu labels.
 * Nothing is inserted automatically into nutritionJournal.entries.
 * The combined meal is an ALTERNATIVE to five individual entries, never a sum
 * added behind the scenes. Existing Margherita and Aperol IDs stay stable.
 */
const DATE='2026-12-01';
const SOURCE='Nutzerangaben: Weihnachtsfeier 01.12.2026 und Pizzaiolo-Speisekarte; Portions- und Nährwertschätzungen, keine Restaurantangaben';
const pizza=(slug,title,grams,kcal,protein,carbs,fat,description,allergens='',aliases=[])=>({
 id:`pizzaiolo-pizza-${slug}-20261202`,title:`Pizzaiolo · Pizza ${title}`,emoji:'🍕',group:'Mahlzeiten',unit:'g',grams,
 portionName:'Pizza',kcal,protein,carbs,fat,description,allergens,aliases,
 notes:'Gewicht/Teiggröße, Öl- und Käsemenge vor Ort nicht bekannt; 1 Pizza ist eine Schätzportion. Auch ½ Pizza oder Grammzahl wählbar.'
});
const food=(id,title,emoji,group,unit,grams,portionName,kcal,protein,carbs,fat,description,allergens='',aliases=[],notes='')=>({
 id,title,emoji,group,unit,grams,portionName,kcal,protein,carbs,fat,description,allergens,aliases,notes
});
const PIZZA_ITEMS=Object.freeze([
 pizza('margherita','Margherita',350,830,31,104,32,'San-Marzano-Tomate, Fior di Latte, Basilikum, Olivenöl','A, G',['Pizza Margherita Pizzaiolo','Pizza Margerita']),
 pizza('marinara','Marinara',330,740,19,114,23,'San-Marzano-Tomate, Knoblauch, Oregano, Basilikum, Olivenöl; ohne Käse','A',['Pizza Marinara vegan']),
 pizza('bufalina','Bufalina',380,990,36,103,48,'San-Marzano-Tomate, Büffelmozzarella DOP, Basilikum, Olivenöl','A, G',['Pizza Bufalina Büffelmozzarella']),
 pizza('ortolana','Ortolana',400,940,31,115,39,'San-Marzano-Tomate, Fior di Latte, Melanzani, Zucchini, Paprika, Basilikum und Olivenöl; Chili optional','A, G',['Pizza Ortolana mit Chili','Ortolana mit Chilli','Gemüsepizza Ortolana']),
 pizza('genobari','Genobari',430,1270,40,107,76,'Fior di Latte, Schlagobers, Basilikumpesto, Pachino-Kirschtomaten, Burrata, Mandeln, Basilikum, Olivenöl','A, G',['Pizza Genobari Burrata Pesto']),
 pizza('parmigiana','Parmigiana',400,1050,38,113,49,'San-Marzano-Tomate, Fior di Latte, Knoblauch, Melanzani, Oregano, Parmigiano Reggiano, Minze, Olivenöl','A, G',['Pizza Parmigiana Melanzani']),
 pizza('olivia','Olivia',420,1140,40,110,60,'Friarielli-Creme, Büffelmozzarella, Provola, Taggiasca-Oliven, Pachino-Kirschtomaten, Basilikum, Olivenöl','A, E, G, H',['Pizza Olivia Friarielli Oliven']),
 pizza('prataiola','Prataiola',390,1040,35,111,51,'Fior di Latte, Stracchino, Steinpilze, Pachino-Kirschtomaten, schwarzer Pfeffer, Basilikum, Olivenöl','',['Pizza Prataiola Steinpilze']),
 pizza('formaggiosa','Formaggiosa',390,1190,45,103,69,'Fior di Latte, Parmigiano Reggiano, Gorgonzola, Pecorino, Basilikum, Olivenöl','',['Pizza Formaggiosa vier Käse']),
 pizza('non-e-la-rai','Non è la Rai',360,820,20,120,30,'San-Marzano-Tomate, Artischocken, Champignons, Kapern, Rucola, Basilikum, Olivenöl; ohne Käse','',['Pizza Non e la Rai vegan'])
]);
const SPECIALS=Object.freeze([
 food('pizzaiolo-selezione-di-formaggi-20261202','Pizzaiolo · Selezione di Formaggi','🧀','Mahlzeiten','g',180,'Platte',650,39,4,53,'Käseauswahl: Parmigiano Reggiano DOP Vacche Rosse 24 Monate, Pecorino, Gorgonzola, geräucherter Provola','G',['Käseplatte Pizzaiolo','Selezione di Formaggi'], 'Vorspeise, KEINE Pizza; Portionsgewicht vorläufig. Hartkäse kann tierisches Lab enthalten — streng vegetarische Eignung beim Restaurant erfragen.'),
 food('pizzaiolo-selezione-terra-20261202','Pizzaiolo · Selezione Terra','🥗','Mahlzeiten','g',240,'Platte',360,8,26,23,'Gemüseauswahl: Artischocken, Zucchini, Champignons, schwarze Taggiasca-Oliven, getrocknete Tomaten, Kapern','E, H',['Gemüsevorspeise Pizzaiolo','Selezione Terra'], 'Vorspeise, KEINE Pizza; Ölmenge/Portionsgewicht vorläufig; Allergene gemäß übermittelter Karte.'),
 food('weihnachtsfeier-tomatencremesuppe-20261201','Tomatencremesuppe · Weihnachtsfeier','🍅','Mahlzeiten','ml',300,'Schale',230,5,24,13,'Tomatencremesuppe; genaue Rezeptur und Schlagobersmenge unbekannt','',['Tomatensuppe cremig','Crema di pomodoro'], '1 Schale = 300 ml geschätzt. Enthaltene Milch und andere Allergene nicht bestätigt.'),
 food('weihnachtsfeier-panna-cotta-20261201','Panna cotta mit Waldbeeren · Weihnachtsfeier','🍮','Snacks','g',180,'Dessert',430,6,36,30,'Panna cotta mit Waldbeeren; Sahne, Zucker und Fruchtanteil ungewogen','G, E, H',['Panna Cotta','Pannacotta Frutti di Bosco'], '1 Dessert = 180 g geschätzt. Die Allergene beziehen sich auf das zuvor vorgeschlagene Dessertmenü und sind für die tatsächlich servierte Variante nicht bestätigt.'),
 food('weihnachtsfeier-radler-gross-20261201','Radler groß (500 ml) · Weihnachtsfeier','🍺','Getränke','ml',500,'Glas',215,1,39,0,'Ein großes Glas Radler (Bier-Limonaden-Mischgetränk); Alkohol- und Zuckeranteil unbekannt','A',['Radler 0,5 l','Großer Radler','Radler 500 ml'], 'Getränkeportion 500 ml angenommen; Nährwerte richten sich stark nach Marke und Mischungsverhältnis.'),
]);
const APEROL_PROFILE=Object.freeze({
 name:'Aperol Spritz · generisches Glas',reference:{amount:200,unit:'ml'},
 nutrients:{kcal:200,protein:0,carbs:22,fat:0},source:'Grobe Rezeptschätzung für 200 ml Aperol Spritz (Alkohol, Prosecco, Soda)',
 note:'Kein Herstelleretikett: Menge des Likörs, Prosecco und ggf. Sirup variiert. Der Alkohol liefert zusätzliche Energie, die nicht aus Protein/Kohlenhydraten/Fett abgeleitet werden kann. Bestehende Aperol-Spritz-Katalog-ID bleibt erhalten.',
 extra:{},estimatedNutrients:['kcal','protein','carbs','fat']
});
const actual=['pizzaiolo-pizza-ortolana-20261202','weihnachtsfeier-radler-gross-20261201','weihnachtsfeier-panna-cotta-20261201','aperol-spritz','weihnachtsfeier-tomatencremesuppe-20261201'];
const all=[...PIZZA_ITEMS,...SPECIALS];
const byId=Object.fromEntries(all.map(x=>[x.id,x]));
const aperol={kcal:APEROL_PROFILE.nutrients.kcal,protein:0,carbs:APEROL_PROFILE.nutrients.carbs,fat:0};
const sums=Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>[k,actual.reduce((n,id)=>n+(id==='aperol-spritz'?aperol[k]:byId[id][k]),0)]));
const COMBINED=Object.freeze({
 id:'weihnachtsfeier-tatsaechlich-gegessen-20261201',title:'Weihnachtsfeier · tatsächlich gegessen · 01.12.2026',
 emoji:'🎄',group:'Mahlzeiten',unit:'Portion',grams:1,portionName:'Menü',
 ...sums,
 description:'Pizza Ortolana mit Chili, 1 großer Radler (500 ml), Panna cotta, 1 Aperol Spritz (200 ml), Tomatencremesuppe',
 allergens:'Angaben nur teilweise bekannt; Pizza A, G; Suppe und Dessert ggf. Milch/Eier',
 aliases:['Weihnachtsfeier 1.12.2026','Weihnachtsfeier Menü Dezember','Weihnachtsfeier Pizza Ortolana'],
 notes:'Nur die tatsächlich berichteten fünf Bestandteile. Eine gemeinsame Buchungsoption anstelle der fünf Einzelpositionen. NICHT zusätzlich zu diesen fünf Einzelpositionen erfassen. Großes Radlerglas mit 500 ml angenommen. Sämtliche Portions- und Nährwerte sind grobe Restaurant-Schätzungen; keine Waage, kein Laborwert, keine verifizierte Restaurant-Nährwerttabelle. Nicht automatisch als gegessen gebucht.'
});
const ALL=Object.freeze([...all,COMBINED]);
export const CHRISTMAS_MENU_DATE_182=DATE;
export const CHRISTMAS_MENU_ID_182=COMBINED.id;
export const CHRISTMAS_ACTUAL_COMPONENT_IDS_182=Object.freeze(actual);
export const CHRISTMAS_MENU_ITEMS_182=ALL;
export const CHRISTMAS_MENU_BY_ID_182=Object.freeze(Object.fromEntries(ALL.map(x=>[x.id,x])));
export const CHRISTMAS_MENU_FOODS_182=Object.freeze(ALL.map(x=>Object.freeze({
 id:x.id,emoji:x.emoji,title:x.title,group:x.group,
 defaultAmount:`1 ${x.portionName} (${x.unit==='Portion'?'5 Positionen':`ca. ${x.grams} ${x.unit}`})`,
 kcalLow:Math.round(x.kcal*0.75/10)*10,kcalHigh:Math.round(x.kcal*1.3/10)*10,
 aliases:Object.freeze(x.aliases||[]),
 recipeNote:`${x.description}. ${x.notes||''} ${x.allergens?'Allergenhinweis laut vorliegender Karte: '+x.allergens+'.':''} Nährwert-Mittelwert nur grob geschätzt: ca. ${x.kcal} kcal; plausible Streuung je nach Restaurantzubereitung erheblich. Kein Etikett; keine automatisch validierten Daily-Dozen-Portionen.`
})));
export const CHRISTMAS_MENU_PROFILES_182=Object.freeze({
 ...Object.fromEntries(ALL.map(x=>[x.id,Object.freeze({
  name:x.title,reference:{amount:x.grams,unit:x.unit},
  nutrients:{kcal:x.kcal,protein:x.protein,carbs:x.carbs,fat:x.fat},
  source:SOURCE,note:CHRISTMAS_MENU_FOODS_182.find(f=>f.id===x.id).recipeNote,
  extra:{},estimatedNutrients:['kcal','protein','carbs','fat']
 })])),
 'aperol-spritz':APEROL_PROFILE
});
/** Portion names, grams and ml are accepted; rejects unparsable amounts rather
 * than silently treating bad user input as a full pizza. */
export function christmasMenuPortion182(id,amount='',defaultAmount=''){
 const item=CHRISTMAS_MENU_BY_ID_182[id]||(id==='aperol-spritz'?{unit:'ml',grams:200,portionName:'Glas'}:null);
 if(!item)return null;
 const source=String(amount||defaultAmount||'').trim().toLocaleLowerCase('de-AT').replace(/,/g,'.');
 if(!source||source.startsWith('-'))return null;
 const g=source.match(/^(\d+(?:\.\d+)?)\s*(g|gramm|ml)\b/);
 const piece=source.match(/^(\d+(?:\.\d+)?)\s*(pizza(?:s|en)?|glas|gläser|glaeser|schale(?:n)?|dessert(?:s)?|platte(?:n)?|menü(?:s)?|menu(?:s)?|portion(?:en)?)(?=$|[\s(])/);
 const half=source.match(/^(?:½|halb(?:e|er|es)?|1\/2)\s*(pizza|glas|schale|dessert|platte|menü|menu|portion)(?=$|[\s(])/);
 const one=source.match(/^(?:ein(?:e|er|es)?)\s*(pizza|glas|schale|dessert|platte|menü|menu|portion)(?=$|[\s(])/);
 const numeric=g?Number(g[1]):piece?Number(piece[1])*item.grams:half?item.grams/2:one?item.grams:null;
 if(g&&g[2]!==item.unit)return null;
 if(!Number.isFinite(numeric)||numeric<=0||numeric>(item.unit==='Portion'?3:item.unit==='ml'?4000:3000))return null;
 return {grams:numeric,unit:item.unit,portions:numeric/item.grams,estimatedMass:!g};
}
