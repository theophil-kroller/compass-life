import {mergePlanning67} from './planning-sync-v059267.js';
import {mergePriority62} from './priority-control-v059262.js';
import {mergeTeaching47} from './teaching-intelligence-v059247.js';
import {mergeMeetings46} from './meeting-intelligence-v059246.js';
import {mergeThemes44} from './time-theming-v059244.js';
import {mergeDissertation42} from './dissertation-first-v059242.js';
import {mergeResearchGoal215} from './research-balance-v059215.js';
import {mergeHealthspan212} from './healthspan-sync-v059212.js';
import {foodQuantity189} from './food-user-catalog-v059189.js';
import {mergeOutlookCalendars61} from './outlook-calendar-v059161.js';
import {mergeNutritionDayCompleteness132} from './nutrition-day-completeness-v0592132.js';
import {FOODS_148,PROFILES_148,HOMEMADE_148,HOMEMADE_BAKING_148,foodPortion148} from './food-additions-v059148.js';
import {FOOD_FILTERS_148,foodCategory148,foodTags148,foodSearch148} from './food-menu-v059148.js';
import {PROTEIN_CUPS_147,parseProteinCup147,proteinCupKcal147} from './protein-cup-serving-v059147.js';
import {ALPRO_PUDDING_PACKAGES,parseAlproPuddingPortion,alproPuddingKcal} from './alpro-pudding-serving-v059138.js';
import {HOFER_PRETZEL_BUTTER_ID,HOFER_PRETZEL_DEFAULT,parseHoferPretzelButterPortion,hoferPretzelButterKcal} from './hofer-pretzel-butter-serving-v059139.js';
import {mergeStrengthCycles35} from './strength-cycle-v5775935.js';
import {MCT_C8_FOOD_ID,parseMctC8Serving,mctC8Kcal} from './mct-c8-serving-v059123.js';
import {SKYR_PACKAGES,parseSkyrPortion,skyrKcal} from './skyr-serving-v059133.js';
import {DR_GOERG_COCONUT_MILK_ID,COPAYA_RAW_COCOA_ID,parseCoconutMilkPortion,parseRawCocoaPortion,labelledProductKcal} from './coconut-cocoa-serving-v059134.js';
import {activityToJournalArea} from './worktime-category-v0587.js';
import {mergePeopleDirectory} from './people-sync-v57719.js';
import {mergeMorningData} from './miracle-morning-v570.js';
import {mergeHabitQuick} from './habit-device-sync-v5731.js';
import {mergeCalendarArchives} from './calendar-cache-v574.js';
import {mergeStrengthJournal} from './strength-device-sync-v57742.js';
import {mergeDreamJournals} from './dream-journal-v57743.js';
import {mergeReceiptJournals} from './receipt-gpt-v57743.js';
import {mergeMensaCatalog,mensaDuplicateDays59} from './mensa-journal-v57759402512.js';
import {energyGoalSettings,energyGoalView} from './energy-goal-v575.js';
import {PERSONAL_RECIPE_PRESETS,PERSONAL_RECIPE_IDS,recipeSnapshot,personalRecipeKcal,personalRecipeEditor} from './personal-recipes-v57737.js';
import {smoothieRecipe,smoothieKcalEstimate,smoothieEditFields} from './nutrition-smart-smoothie-v57736.js';
import {mergeInspirationEntries} from './task-inspiration-v57759402523.js';
import {isAustrianWorkday,austrianPublicHoliday} from './waiting-followup-v57715.js';
import {clockRange115,workClockRows115,workClockTable115} from './worktime-chronology-v0592115.js';
/** Compass 0.5.69.2 – Personal Time Journal + nutrition; pure data transformations. */
export const TIME_AREAS=[
 ['work','💼','Berufliche Arbeit'],['project','🛠️','Privatprojekt'],['family','❤️','Familie & Beziehungen'],
 ['leisure','⚽','Sport & Freizeit'],['health','🌿','Gesundheit & Erholung'],['personal','🏡','Alltag'],['other','○','Unklassifiziert']
];
export const FOOD_PRESETS=[
 // Existing `matcha` ID deliberately retained: older nutrition entries remain compatible.
 // 500 ml describes the prepared drink (mostly water), not 500 ml of oat milk.
 // 0.5.90 · restored personal recipes with stable IDs; old log entries stay valid.
 ['lyttos-greek-natur','🥣','Lyttos Greek Style Natur · Hofer','Zutaten','150 g',173,173],
 ['honey','🍯','Honig','Zutaten','15 g',45,47],
 ['koro-pistachio-puree','🥜','KoRo Bio Pistazienmus pur','Zutaten','15 g',98,99],
 ['koro-black-tahini','⚫','KoRo schwarzes Bio Tahini','Zutaten','15 g',92,93],
 ['lyttos-pistachio-breakfast','🥣','Griechischer Joghurt mit Honig & Pistazienmus','Frühstück','150 g Joghurt + 15 g Honig + 15 g Pistazienmus',315,319],
 ['lyttos-tahini-breakfast','🥣','Griechischer Joghurt mit Honig & schwarzem Tahini','Frühstück','150 g Joghurt + 15 g Honig + 15 g Tahini',308,313],
 ['matcha-oat-plain','🍵','MatchaTherapy mit Hafermilch (ohne Honig)','Frühstück','1 Becher (ca. 500 ml; 75 ml Hafermilch)',41,45],
 ['matcha','🍯','MatchaTherapy mit Hafermilch & Honig','Frühstück','1 Becher (ca. 500 ml; 75 ml Hafermilch)',62,67],
 ['oat-latte','☕','Hafermilch-Latte mit Monin Salted Caramel','Getränke','200 ml Hafermilch; 10 ml Sirup',125,140],
 ['milk-my-vay','🥛','My Vay Barista Haferdrink','Zutaten','100 ml',48,48],
 ['monin-caramel','🍮','Monin Salted Caramel Sirup','Zutaten','10 ml',32,33],
 ['matcha-powder','🍃','MatchaTherapy 30+ Matchapulver','Zutaten','1 TL (2 g)',5,9],
 ['bio-kornbrot','🍞','Zurück zum Ursprung Bio Nur-Kornbrot','Zutaten','1 Scheibe (50 g)',134,134],
 ['happy-harvest-steinofen-kornspitz','🥖','Happy Harvest Steinofen-Kornspitz · HOFER','Snacks','1 Stück',218,218],
 [HOFER_PRETZEL_BUTTER_ID,'🥨','HOFER BACKBOX Laugenbreze mit Butter','Snacks',HOFER_PRETZEL_DEFAULT,372,372],
 ['butter-hofer','🧈','Hofer Bio-Butter','Zutaten','10 g',72,76],
 ['water-glass','💧','Wasser','Getränke','1 Glas (250 ml)',0,0],
 ['smoothie','🥤','Smoothie','Getränke','1 Glas (300 ml)',120,280],['green-tea-chinese','🍵','Chinesischer Grüntee · ungesüßt','Getränke','1 Tasse (250 ml)',0,3],['tea-unsweetened','🍵','Tee ungesüßt','Getränke','1 Tasse (250 ml)',0,5],['tea-honey','🫖','Tee mit Honig','Getränke','1 Tasse (250 ml)',20,75],
 ['turmeric','🟡','Kurkuma-Latte mit Honig','Getränke','1 Tasse (250 ml)',130,270],['coffee','☕','Kaffee','Getränke','1 Tasse (200 ml)',0,10],
 ['latella','🥛','Lattella','Getränke','500 ml',250,360],
 ['aperol-spritz','🍹','Aperol Spritz','Getränke','1 Glas (200 ml)',160,250],
 ['red-wine','🍷','Rotwein','Getränke','1 Glas (125 ml)',95,120],
 ['white-wine','🥂','Weißwein','Getränke','1 Glas (125 ml)',85,115],
 ['whiskey','🥃','Whiskey','Getränke','1 Glas (40 ml)',85,105],
 ['mensa','🍲','Mensaessen','Mahlzeiten','1 Teller',400,1000],
 ['pizza-margherita','🍕','Pizza Margherita','Mahlzeiten','1 Pizza (300 g; geschätzt)',650,900],
 ['krautsalat','🥬','Krautsalat mit Dressing','Mahlzeiten','1 Beilage (150 g)',70,200],
 ['stangenbohnensalat','🫛','Stangenbohnensalat','Mahlzeiten','1 Beilage (150 g)',65,180],
 ['champagne','🥂','Champagner','Getränke','1 Glas (125 ml)',85,115],
 ['chocolate-cookie','🍪','Chocolate Cookie','Snacks','1 Cookie (80 g)',330,450],
 ['whipped-cream','🍦','Schlagsahne / Schlagobers','Zutaten','1 Portion (40 g)',100,145],
 ['chocolate-cookie-cream','🍪','Chocolate Cookie mit Schlagsahne','Snacks','80 g Cookie + 40 g Schlagobers',440,600],
 ['wholegrain-toast-butter-jam','🍞','Vollkorn-Toast mit Butter & Marmelade','Frühstück','1 Stück',140,260],
 ['fried-egg','🍳','Spiegelei','Frühstück','1 Stück',95,160],
 ['dark-bread-butter','🍞','Bio Nur-Kornbrot mit Hofer Bio-Butter','Frühstück','1 Scheibe (50 g) + Butter (10 g; geschätzt)',202,214],
 ['mensa-study-veggie','🥗','Vegetarischer Study-Teller','Mahlzeiten','1 Teller',450,900],
 ['hofer-germknoedel','🥟','HOFER Germknödel','Snacks','1 Portion (187 g; Packungsgröße prüfen)',480,530],
['buffet','🍽️','Buffet / auswärts','Mahlzeiten','1 Portion',450,1100],
 ['bread-cheese','🥪','Bio Nur-Kornbrot mit Cheddar & Butter','Mahlzeiten','1 Stück',295,330],['cheddar','🧀','SPAR würziger Cheddar','Snacks','1 Scheibe (25 g; geschätzt)',102,106],
 ['cheddar-hofer','🧀','Hofer BBQ Cheddar','Snacks','1 Scheibe (33 g)',127,131],
 ['peanuts','🥜','Hofer gesalzene Erdnüsse','Snacks','1 Handvoll (30 g; geschätzt)',175,190],['mixed-nuts','🌰','MorgenLand Bio Kerniger Nuss Mix','Snacks','1 Handvoll (30 g)',193,197],
 ['dried-mango','🥭','SPAR Vital Bio-Mangohälften','Snacks','1 Packung (200 g)',590,600],
 ['spar-bio-flaxseed','🌱','SPAR Bio-Leinsamen · gekaut','Snacks','1 TL (3 g)',16,16],
 ['sbudget-topfencreme-vanilla','🍮','S-BUDGET Topfencreme Vanille','Snacks','1 Becher (180 g)',178,179],['rice-pudding','🍚','S-BUDGET Milchreis Zimt · SPAR','Snacks','1 Becher (200 g)',225,230],
 ['apple-shortcrust-cake','🍰','Apfelkuchen mit Mürbteig','Snacks','1 Stück (125 g)',230,350],
 ['apple','🍎','Apfel','Snacks','1 Stück',60,120],
 ['banana','🍌','Banane (roh)','Snacks','1 Stück (120 g essbar)',100,115],
 ['profuel-alphaminos-bcaa','🥤','PROFUEL Alphaminos BCAA','Nahrungsergänzung','13 g',35,35],
 ['chocolate','🍫','Schokoriegel','Snacks','1 Riegel (50 g)',220,300],
 ['snickers','🍫','Snickers','Snacks','1 Riegel (50 g)',225,275],
 ['kitkat-chunky-peanut-butter','🍫','KitKat Chunky Peanut Butter','Snacks','1 Riegel (42 g)',222,222],
 ['braineffect-mct-c8-oil','🥥','BRAINEFFECT MCT C8 Öl · >97 % C8','Zutaten','1 EL (15 ml ≈ 14 g)',126,126],
 ['milsani-skyr-maracuja-150g','🥣','Milsani Skyr Maracuja · 150 g','Snacks','1 Becher (150 g)',71,71],
 ['ehrmann-high-protein-skyr-natural-450g','🥣','Ehrmann High Protein Skyr Natural · 450 g','Snacks','1 Becher (450 g)',230,230],
 ['ehrmann-high-protein-vegan-chocolate-200g','🍫','Ehrmann High Protein Vegan · Chocolate Pudding','Snacks','1 Becher (200 g)',150,150],
 ['ehrmann-high-protein-vanilla-pudding-200g','🍮','Ehrmann High Protein · Vanilla Pudding (200 g)','Snacks','1 Becher (200 g)',152,152],
 ['spar-naturpur-bio-skyr-mango-maracuja-400g','🥭','SPAR Natur*pur Bio-Skyr Mango-Maracuja','Snacks','1 Becher (400 g)',288,288],
 ['alpro-plant-protein-vanilla-pudding-200g','🍮','Alpro Plant Protein Pudding · Vanille','Snacks','1 Becher (200 g)',184,184],
 ['alpro-plant-protein-chocolate-pudding-200g','🍫','Alpro Plant Protein Pudding · Schokolade','Snacks','1 Becher (200 g)',190,190],
 ['wholegrain-bread-slice','🍞','Vollkornbrot (echtes Vollkorn) · 1 Scheibe','Zutaten','1 Scheibe (50 g)',120,130],
 ['dr-goerg-organic-coconut-milk-200ml','🥥','Dr. Goerg Bio-Kokosmilch · 100 % Kokos · 200-ml-Packung','Zutaten','100 ml',186,186],
 ['copaya-organic-raw-cocoa-powder','🍫','Copaya Bio-Rohkakaopulver · Criollo','Zutaten','1 EL (≈ 6 g)',20,20],
 ['zotter-labooko-himbeer-kokos','🍫','Zotter Labooko Himbeer-Kokos · vegan','Snacks','1 Stück (10 g; Annahme)',59,59],
 ['organic-hemp-fruit-protein-bar-35g','🌱','Schalk Mühle Bio Hanfprotein-Fruchtriegel · Dattel/Rosine/Feige/Maca','Snacks','1 Riegel (35 g)',144,144],
 ['pistachio-butter-cups','🍬','Better Pistachio Butter Cups','Snacks','3 Stück (39 g)',238,242],
 ['pringles','🥔','Pringles','Snacks','1 Dose (165 g)',830,920],
 ['chio-chips','🥔','Chio Chips','Snacks','1 Packung (150 g)',740,830],
 ['supplement-bluebonnet-one-men','💊','Bluebonnet ONE for Men · Multivitamin','Nahrungsergänzung','1 Kapsel',null,null],
 ['supplement-fuerstenmed','💊','FürstenMED Kombinationspräparat','Nahrungsergänzung','1 Kapsel',null,null],
 ...FOODS_148.map(food=>[food.id,food.emoji,food.title,food.group,food.defaultAmount,food.kcalLow,food.kcalHigh]),
 ['other-food','➕','Anderes','Sonstiges']
].map(([id,emoji,title,group,defaultAmount='',kcalLow=null,kcalHigh=null])=>({
 id,emoji,title,group,defaultAmount,kcalLow,kcalHigh,
 ...(FOODS_148.find(food=>food.id===id)?{recipeNote:FOODS_148.find(food=>food.id===id).recipeNote,aliases:FOODS_148.find(food=>food.id===id).aliases||[]} :{}),
 ...(id==='apple-shortcrust-cake'?{recipeNote:'1 Stück = ca. 125 g (nicht abgewogen). Referenz: Bundeslebensmittelschlüssel (BLS 4.0), Apfelkuchen gedeckt (Mürbeteig), Energieangabe je 100 g in der Referenzdatenbank; je nach Rezept/Portionsgröße starke Abweichungen möglich. Menge im Tagebuch anpassbar.'}:{}),
 ...(id==='lyttos-greek-natur'?{recipeNote:'150 g Lyttos Greek Style Natur: ca. 173 kcal. Vorläufige Drittanbieter-Schätzung, Produktetikett bitte prüfen.'}:{}),
 ...(id==='honey'?{recipeNote:'1 EL = ca. 15 g, angenommene Portionsmenge. Generische Honigwerte.'}:{}),
 ...(id==='koro-pistachio-puree'?{recipeNote:'KoRo Bio Pistazienmus, Herstellerwert 658 kcal/100 g (Produkt MUS_060), 15 g Esslöffel geschätzt.'}:{}),
 ...(id==='koro-black-tahini'?{recipeNote:'KoRo Bio Schwarzes Tahin, Herstellerwert 616 kcal/100 g (Produkt MUS_037), 15 g Esslöffel geschätzt.'}:{}),
 ...(['lyttos-pistachio-breakfast','lyttos-tahini-breakfast'].includes(id)?{recipeNote:'Persönlicher Joghurt-Snack: Standard 150 g Joghurt, 15 g Honig und 15 g Mus; alle Grammangaben im Tagebuch editierbar. Joghurt generischer Drittanbieterwert, Mus KoRo Hersteller.'}:{}),
 ...(id===HOFER_PRETZEL_BUTTER_ID?{recipeNote:'Rezept-Schätzung, KEIN offizielles HOFER-Etikett: HOFER BACKBOX Laugenbreze, standardmäßig 95 g, mit 10 g selbst aufgestrichener HOFER Bio-Butter. Laugenbrezen-Referenz: FDDB-Community (unbestätigt) 314 kcal, 8,5 g Protein, 56,7 g KH, 5,2 g Fett, 1,75 g Salz je 100 g; 95-g-Portion und Buttermenge editierbar. Butter auf Basis bestehender 740-kcal/100-g-Schätzung. Für Mikronährstoffe liegen keine produktbezogenen Daten vor; keine Daily-Dozen-Vollkornportion oder Anti-Aging-Eight-Gutschrift.'}:{}),
 ...(id==='happy-harvest-steinofen-kornspitz'?{recipeNote:'1 Stück = 75 g (HOFER-Packung 300 g / 4 Stück). Etikett 2026-11-01: je 100 g 290 kcal, Fett 3,7 g (gesättigt 0,5 g), Kohlenhydrate 49 g (Zucker 2,0 g), Eiweiß 11 g, Salz 1,2 g. Ballaststoffe nicht angegeben. Enthält Weizen, Roggen, Gerste, Soja und Sesam; kann Spuren von Lupinen, Milch und Schalenfrüchten enthalten. Energie und Makros pro Stück rechnerisch umgerechnet; bei Backverlust durch Wasser kann das Endgewicht variieren.'}:{}),
 ...(id==='kitkat-chunky-peanut-butter'?{recipeNote:'1 Riegel = 42 g = 222 kcal laut offizieller KitKat-Produktseite. Fett 12,7 g (gesättigt 6,4 g), Kohlenhydrate 21,9 g (Zucker 18,1 g), Ballaststoffe 1,2 g, Eiweiß 4,5 g, Salz 0,26 g. Quelle: https://www.kitkat.de/produkt/kitkat-chunky-peanut-butter ; das österreichische Packungsetikett hat bei Rezepturänderungen Vorrang.'}:{}),
 ...(id==='hofer-germknoedel'?{recipeNote:'HOFER Germknödel · 187 g nach Drittanbieter-Nährwertdaten, etwa 500 kcal pro Portion. Variante, Vanillesauce/Mohn-Zucker und Packungsangabe bitte gegen Verpackung prüfen; nicht als offizieller HOFER-Etikettwert bestätigt.'}:{}),
 ...(id==='banana'?{recipeNote:'Eine mittelgroße Banane = geschätzt 120 g essbarer Anteil ohne Schale; Fruchtgröße und Reifegrad variieren. Makro-/Mikronährstoffe aus generischer USDA-Referenz. Zählt zum Daily Dozen (andere Früchte).'}:{}),
 ...(id==='profuel-alphaminos-bcaa'?{recipeNote:'PROFUEL Alphaminos BCAA: 13 g Portion, BCAA insgesamt 10 g (Leucin 5 g, Isoleucin 2,5 g, Valin 2,5 g), frühere Nutzerangaben. Keine Angaben zu sonstigen Makros/Mikros; BCAA sind kein vollständiges Protein und keine Daily-Dozen-Portion.'}:{}),
 ...(id==='milsani-skyr-maracuja-150g'?{recipeNote:'150-g-Becher; Etikett 07.11.2026 je 100 g: 47 kcal, 8 g Eiweiß, 5,5 g KH, davon 3,0 g Zucker, Fett <0,5 g, gesättigt 0,1 g, Salz 0,10 g. 0,2 g Fett/100 g nur als Rechenannahme. Calcium, Phosphor, Kalium, Magnesium, B2 und B12 ausschließlich generische Milchprodukt-Schätzungen (nicht deklariert). Der Fruchtzubereitungs-Anteil begründet KEINE Daily-Dozen-Obstportion. Anti-Aging Eight: erfasste Eiweißmenge, keine automatische Anti-Aging-Gutschrift.'}:{}),
 ...(ALPRO_PUDDING_PACKAGES[id]?{recipeNote:id.includes('vanilla')?'Alpro Plant Protein Vanille · 1 Becher 200 g. Originaletikett Nutzerfotos 09.11.2026: je 100 g 92 kcal, 10 g Protein, 7 g KH (4,9 g Zucker), 2,4 g Fett (0,5 g gesättigt), 1 g Ballaststoffe, 0,34 g Salz; Vitamin D2 0,75 µg, B2 0,21 mg, B12 0,38 µg, Calcium 120 mg. Sojapudding mit 10 % Sojabohnen und zugesetztem Sojaprotein; keine vollwertige belegte Daily-Dozen-Bohnenportion. Protein erscheint im Protein-Score/Anti-Aging-Eight als erfasst, keine automatische Langlebigkeitsgutschrift. Nicht deklarierte Mikros bleiben unbekannt.':'Alpro Plant Protein Schokolade · 1 Becher 200 g. Originaletikett Nutzerfotos 09.11.2026: je 100 g 95 kcal, 10,2 g Protein, 6,7 g KH (4,9 g Zucker), 2,8 g Fett (0,8 g gesättigt), 1,7 g Ballaststoffe, 0,34 g Salz; Vitamin D2 0,75 µg, B2 0,21 mg, Calcium 120 mg. Vitamin B12 auf diesem Etikett nicht deklariert: unbekannt, keinesfalls 0. Sojapudding, keine automatisch belegte volle Daily-Dozen-Bohnenportion.'}:{}),
 ...(id==='wholegrain-bread-slice'?{recipeNote:'Nur tatsächlich als Vollkorn deklariertes Brot. 1 Scheibe ≈ 50 g entspricht einer Greger-Vollkornportion. Makroangaben 120–130 kcal pro Scheibe sind generische Schätzwerte und müssen bei bekanntem Etikett ersetzt werden.'}:{}),
 ...(id==='ehrmann-high-protein-vanilla-pudding-200g'?{aliases:['Ehrmann Vanillepudding','High Protein Pudding Vanille','Proteinpudding'],recipeNote:'Ehrmann High Protein Vanilla Pudding aus Milch, Etikett Nutzerfotos 30.11.2026. 1 Becher = 200 g = 152 kcal, 20 g Eiweiß, 11 g Kohlenhydrate (8 g Zucker), 3 g Fett (2 g gesättigt) und 0,24 g Salz. Laut Etikett Laktose <0,01 g je 100 g; Ballaststoffe, Vitamine und Mineralstoffe nicht quantifiziert, bleiben unbekannt. Enthält Milch. Nicht vegan; keine Daily-Dozen-Pflanzenportion. Protein wird nur bei tatsächlicher Erfassung eingerechnet.'}:{}),
 ...(id==='ehrmann-high-protein-vegan-chocolate-200g'?{recipeNote:'Ehrmann High Protein Vegan Chocolate Flavour Pudding, Originaletikett Nutzerfotos 12.11.2026. 1 ganzer Becher = 200 g = 150 kcal, 20 g Eiweiß, 5 g Fett (davon 4,2 g gesättigt), 5 g Kohlenhydrate (0,4 g Zucker), 2,6 g Ballaststoffe, ca. 0,5 g Salz. Sojaproteinisolat 11 %, Kokosfett, fettarmes Kakaopulver 3,7 %; keine deklarierte volle Daily-Dozen-Bohnenportion. Nicht deklarierte Vitamine und Mineralstoffe bleiben unbekannt; Anti-Aging Eight: nur Proteinaufnahme erfasst, keine Anti-Aging-Wirkung abgeleitet.'}:{}),
 ...(id==='spar-naturpur-bio-skyr-mango-maracuja-400g'?{recipeNote:'SPAR Natur*pur Bio-Skyr Mango-Maracuja, Originaletikett Nutzerfotos 12.11.2026. 1 ganzer Becher = 400 g: 288 kcal, 36 g Eiweiß, 33,6 g Kohlenhydrate (davon 26,4 g Zucker), 0,4 g Salz; Fett <2 g, gesättigte Fette <0,4 g, Ballaststoffe <2 g pro Becher (Etikett: jeweils <0,5, <0,1, <0,5 g/100 g). Keine exakten Nullwerte und keine erfundenen Mikronährstoffe. Milchprodukt mit Fruchtzubereitung; keine automatisch belegte Daily-Dozen-Obstportion.'}:{}),
 ...(id==='ehrmann-high-protein-skyr-natural-450g'?{recipeNote:'450-g-Becher; Etikett 07.11.2026 und Ehrmann-Hersteller: je 100 g 51 kcal, 9 g Eiweiß, 3,6 g KH/Zucker, 0,1 g Fett, 0,07 g gesättigt, 0,10 g Salz. 450 g ergeben rechnerisch 230 kcal und 40,5 g Protein (Hersteller rundet 40 g/Becher). Calcium, Phosphor, Kalium, Magnesium, B2 und B12 sind nur generische Milchprodukt-Schätzungen. Keine Daily-Dozen-Pflanzenportion; Anti-Aging Eight erfasst Eiweiß, keine Anti-Aging-Wirkung belegt. https://www.ehrmann.de/produkte/high-protein/sorten/natural-skyr-high-protein-450-g/'}:{}),
 ...(id===DR_GOERG_COCONUT_MILK_ID?{recipeNote:'Originaletikett vom 07.11.2026: 186 kcal/100 ml, 17 g Fett, 14 g gesättigte Fettsäuren, 5,8 g KH, 3,0 g Zucker, 2,1 g Protein, 0,05 g Salz. 1 Portion = 100 ml; ganzer Karton = 200 ml. 100 % Kokosmilch ohne Wasserzusatz laut Verpackung. Mineralstoffe nur aus generischen Kokosmilchprofilen geschätzt (keine Marke analysiert); Vitamine nicht deklariert und daher unbekannt. Reine Kokosmilch zählt nicht automatisch als Greger-Nuss-, Beeren- oder Getränkportion. Anti-Aging Eight: keine automatisch belegte Wirkung; hoher Anteil gesättigter Fettsäuren wird in der Fettqualität berücksichtigt.'}:{}),
 ...(id===COPAYA_RAW_COCOA_ID?{recipeNote:'Copaya Bio-Kakaopulver Rohkostqualität, Originaletikett 07.11.2026: je 100 g 330 kcal, 11 g Fett (6,9 g gesättigt), 14 g KH (0,3 g Zucker), 28,1 g Protein, 0,1 g Salz. Standard: 1 gestrichener EL ≈ 6 g (Volumen-/Massenannahme, individuell abweichend); 1 EL ≈ 20 kcal und 1,69 g Protein. Ballaststoffe/Mineralien generische ungesüßte Kakaopulver-Schätzungen. Flavanole (Catechin, Epicatechin), Theobromin und Koffein vorhanden sein können, jedoch nicht quantitativ bestimmt. Daily Dozen: keine automatische Bohnen-/Nuss-/Gewürzportion. Anti-Aging Eight: keine messbare MicroRNA-, NAD+- oder Lebensverlängerungswirkung. Packung zeigt ein MHD 01.04.2025 – vor Verzehr Zustand/Lagerung prüfen.'}:{}),
 ...(id===MCT_C8_FOOD_ID?{recipeNote:'MCT C8 Öl aus Kokosnüssen; Hersteller: 900 kcal und 100 g gesättigtes Fett je 100 g; >97 % C8 innerhalb des Fettsäureprofils. 1 EL = 15 ml, hier ≈14 g (geschätzte Masse) und 126 kcal. Menge editierbar: 0,5 EL, 2 EL, ml, g. Enthält keine quantifizierten Mikronährstoffe. Keine Daily-Dozen-Portion oder Anti-Aging-Eight-Gutschrift. Kalorienhaltig: unterbricht ein kalorienfreies Fasten. Neu bei MCT: mit ½ EL beginnen; Herstellerhinweis auf mögliche Magen-Darm-Beschwerden. Quelle: https://brain-effect.com/de-eu/products/rocket-c8-mct-oel'}:{}),
 ...(id==='water-glass'?{recipeNote:'1 Glas = 250 ml Trinkwasser ohne Zusätze und ohne Energiegehalt. Auch mit Kohlensäure, sofern ungesüßt. Glasgröße im Tagebuch anpassbar.'}:{}),
 ...(id==='spar-bio-flaxseed'?{recipeNote:'1 TL ≈ 3 g, vor dem Schlucken zerkaut. ACHTUNG: Die verwendete SPAR-Packung ist mit „Nur zum Kochen und Backen – nicht roh verzehren“ gekennzeichnet. Zerkauen ersetzt Erhitzen nicht.'}:{}),
 ...(id==='pizza-margherita'||id==='krautsalat'||id==='stangenbohnensalat'||id==='champagne'||id==='chocolate-cookie'||id==='whipped-cream'||id==='chocolate-cookie-cream'?{recipeNote:'Grobe Nährwert- und Portionsschätzung, kein Herstelleretikett. Menge und Zutaten können stark abweichen.'}:{}),
 ...(id==='matcha'||id==='matcha-oat-plain'?{
  recipeNote:`1 TL Matcha (ca. 2 g), heißes Wasser, geschätzt 75 ml Hafermilch${id==='matcha'?', 1 TL Honig (ca. 7 g)':''}. Die gesamte Trinkmenge (ca. 500 ml) ist nicht die Hafermilchmenge.`
 }:{})
}));
const isoTime=x=>typeof x==='string'&&Number.isFinite(new Date(x).getTime());
export function timeLabel(k){return TIME_AREAS.find(c=>c[0]===k)?.[2]||'Unklassifiziert';}
export function timeCategoryOptions(selected='work'){
 return TIME_AREAS.map(([id,emoji,name])=>`<option value="${id}" ${selected===id?'selected':''}>${emoji} ${name}</option>`).join('');
}
export function ensureJournal(state){
 if(!state.timeJournal||typeof state.timeJournal!=='object')state.timeJournal={entries:[],overrides:{}};
 if(!Array.isArray(state.timeJournal.entries))state.timeJournal.entries=[];
 if(!state.timeJournal.overrides||typeof state.timeJournal.overrides!=='object')state.timeJournal.overrides={};
 if(!state.nutritionJournal||typeof state.nutritionJournal!=='object')state.nutritionJournal={entries:[],customFoods:[]};
 if(!Array.isArray(state.nutritionJournal.entries))state.nutritionJournal.entries=[];
 if(!Array.isArray(state.nutritionJournal.customFoods))state.nutritionJournal.customFoods=[];
 if(!state.nutritionJournal.dayCompleteness132||typeof state.nutritionJournal.dayCompleteness132!=='object')state.nutritionJournal.dayCompleteness132={};
 return state;
}
export function validTimeEntry(entry){
 if(!entry||!isoTime(entry.start)||!isoTime(entry.end))throw Error('Start- und Endzeit bitte vollständig eingeben.');
 const minutes=(Date.parse(entry.end)-Date.parse(entry.start))/60000;
 if(minutes<=0||minutes>2880)throw Error('Das Intervall muss zwischen 1 Minute und 48 Stunden liegen.');
 if(!TIME_AREAS.some(x=>x[0]===entry.category))throw Error('Ungültiger Lebensbereich.');
 return {...entry,id:String(entry.id||crypto.randomUUID()),category:entry.category,project:String(entry.project||'').trim().slice(0,120),title:String(entry.title||'').trim().slice(0,160),updatedAt:entry.updatedAt||new Date().toISOString(),deleted:entry.deleted===true};
}
export function timeEntries(state){
 const journal=ensureJournal(state).timeJournal;
 const manual=journal.entries.filter(e=>e&&e.id).map(e=>({...e,source:'manual'}));
 const quick=(state.quickWorktime?.sessions||[]).filter(e=>e&&e.id&&isoTime(e.start)&&isoTime(e.end))
  .map(e=>({id:e.id,start:e.start,end:e.end,category:e.category||'work',project:e.project||'',title:e.title||'',source:'quick',updatedAt:e.updatedAt||e.end}));
 const rows=[...quick,...manual].map(e=>({...e,...(journal.overrides[e.id]||{})})).filter(e=>!e.deleted&&isoTime(e.start)&&isoTime(e.end));
 return rows.sort((a,b)=>String(b.start).localeCompare(String(a.start)));
}
export function putTimeEntry(state,entry){
 ensureJournal(state);const saved=validTimeEntry(entry);const quick=(state.quickWorktime?.sessions||[]).some(e=>e.id===saved.id);
 if(quick){state.timeJournal.overrides[saved.id]={start:saved.start,end:saved.end,category:saved.category,project:saved.project,title:saved.title,updatedAt:saved.updatedAt,deleted:false};}
 else {const idx=state.timeJournal.entries.findIndex(x=>x.id===saved.id);if(idx===-1)state.timeJournal.entries.push(saved);else state.timeJournal.entries[idx]=saved;}
 return saved;
}
export function deleteTimeEntry(state,id){
 ensureJournal(state);const item=timeEntries(state).find(x=>x.id===id);if(!item)throw Error('Zeitintervall nicht gefunden.');
 const override={...(state.timeJournal.overrides[id]||{}),deleted:true,updatedAt:new Date().toISOString()};
 if(item.source==='quick')state.timeJournal.overrides[id]=override;
 else{const idx=state.timeJournal.entries.findIndex(e=>e.id===id);if(idx>=0)state.timeJournal.entries[idx]={...state.timeJournal.entries[idx],...override};}
}
/** Unified display, without persisting a second copy of any Garmin session.
 * An interval is counted once, even when Quick Time and Garmin overlap.
 * Garmin takes precedence over broad Quick Time for overlapping work segments.
 */
export function unifiedTimeEntries(state,watchActivities=[]){
 const base=timeEntries(state),seen=new Set(base.map(x=>x.id));
 const watch=(watchActivities||[]).filter(a=>a.source==='Garmin'&&!a.deleted&&!seen.has(a.id)&&a.durationMinutes>0&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}T/.test(a.startedAt||''))
 .map(a=>({id:a.id,start:new Date(a.startedAt).toISOString(),end:new Date(new Date(a.startedAt).getTime()+a.durationMinutes*60000).toISOString(),category:activityToJournalArea(a.category),project:state?.projects?.[a.projectId]?.title||'',title:a.title||a.activityType||'Garmin',source:'watch',activityType:a.activityType,updatedAt:a.startedAt}));
 return [...watch,...base].sort((a,b)=>b.start.localeCompare(a.start));
}
export function unifiedTimeBreakdown(state,watchActivities=[],days=7,now=new Date()){
 const entries=unifiedTimeEntries(state,watchActivities),cutoff=new Date(now.getTime()-(days-1)*86400000);cutoff.setHours(0,0,0,0);
 const start=cutoff.getTime(),end=now.getTime(),intervals=entries.map(e=>({entry:e,s:Math.max(start,Date.parse(e.start)),e:Math.min(end,Date.parse(e.end))})).filter(e=>e.e>e.s);
 const edges=[...new Set([start,end,...intervals.flatMap(r=>[r.s,r.e])])].sort((a,b)=>a-b);
 const totals=Object.fromEntries(TIME_AREAS.map(([k])=>[k,0]));let overlap=0,totalMinutes=0;
 for(let i=0;i<edges.length-1;i++){
  const a=edges[i],b=edges[i+1];if(a>=end||b<=start)continue;
  const active=intervals.filter(r=>r.s<b&&r.e>a);if(!active.length)continue;
  if(active.length>1)overlap++;
  const selected=active.find(r=>r.entry.source==='watch')||active[0];
  const min=(b-a)/60000;totals[selected.entry.category]=(totals[selected.entry.category]||0)+min;totalMinutes+=min;
 }
 return {days,totalMinutes:Math.round(totalMinutes),totals,items:entries,overlapSegments:overlap};
}
export function durationMinutes(e){return Math.max(0,Math.round((Date.parse(e.end)-Date.parse(e.start))/60000)||0);}
export function timeBreakdown(state,days=7,now=new Date()){
 const cutoff=new Date(now.getTime()-(days-1)*86400000);cutoff.setHours(0,0,0,0);
 const end=now.getTime();const totals=Object.fromEntries(TIME_AREAS.map(([k])=>[k,0]));
 let sum=0;const items=[];
 for(const e of timeEntries(state)){
  const s=Math.max(cutoff.getTime(),Date.parse(e.start)),t=Math.min(end,Date.parse(e.end));
  if(t<=s)continue;const min=Math.round((t-s)/60000);
  totals[e.category]??=0;totals[e.category]+=min;sum+=min;items.push(e);
 }
 return {days,totalMinutes:sum,totals,items};
}
export function overlapWarnings(state){
 const rows=timeEntries(state).sort((a,b)=>a.start.localeCompare(b.start));
 return rows.flatMap((r,i)=>i&&Date.parse(r.start)<Date.parse(rows[i-1].end)?[[rows[i-1].id,r.id]]:[]);
}
export function addNutrition(state,{foodId,at,amount,note='',id,deleted=false,recipe}={}){
 ensureJournal(state);const foods=nutritionFoods(state);
 const food=foods.find(f=>f.id===foodId);
 if(!food)throw Error('Lebensmittel nicht gefunden.');
 const chosenAmount=amount===undefined?(food.defaultAmount||''):amount;
 const item={id:String(id||crypto.randomUUID()),foodId:String(foodId),at:isoTime(at)?at:new Date().toISOString(),amount:String(chosenAmount).slice(0,60),note:String(note).slice(0,500),updatedAt:new Date().toISOString(),deleted, ...(food?.nutrientBasis==='per100'?{foodSnapshot:JSON.parse(JSON.stringify(food))}:{}) ,...(foodId==='smoothie-personal'?{recipe:Array.isArray(recipe)?smoothieRecipe(recipe):smoothieRecipe()}:PERSONAL_RECIPE_IDS.includes(foodId)?{recipe:recipeSnapshot(foodId,recipe)}:{})};
 const idx=state.nutritionJournal.entries.findIndex(e=>e.id===item.id);
 if(idx<0)state.nutritionJournal.entries.push(item);else state.nutritionJournal.entries[idx]=item;
 return item;
}
export function addCustomFood(state,title,emoji='🍴',options={}){
 ensureJournal(state);const name=String(title||'').trim();if(!name||name.length>80)throw Error('Bitte eine kurze Bezeichnung eingeben.');
 if([...FOOD_PRESETS,...state.nutritionJournal.customFoods].some(f=>f.title.toLowerCase()===name.toLowerCase()))throw Error('Dieser Eintrag existiert bereits.');
 const low=Number(options.kcalLow),high=Number(options.kcalHigh),amount=String(options.defaultAmount||'1 Portion').trim().slice(0,60);
 const valid=options.kcalLow!==''&&options.kcalLow!=null&&options.kcalHigh!==''&&options.kcalHigh!=null&&Number.isFinite(low)&&Number.isFinite(high)&&low>=0&&high>=low&&high<=5000;
 const item={id:crypto.randomUUID(),title:name,emoji:String(emoji||'🍴').slice(0,6),group:'Eigene',defaultAmount:amount,kcalLow:valid?low:null,kcalHigh:valid?high:null};
 state.nutritionJournal.customFoods.push(item);return item;
}
export const PERSONAL_BLUEBERRY_SMOOTHIE=Object.freeze({id:'smoothie-personal',emoji:'🫐',title:'Mein Blaubeeren-Smoothie · Banane, schwarzer Sesam, Blaubeeren, Gewürze & Blütenpollen',group:'Frühstück',defaultAmount:'1 Portion',kcalLow:null,kcalHigh:null,recipeNote:'Persönliches Smoothie-Rezept mit editierbaren Grammangaben; Nährwerte werden aus dokumentierten Zutaten geschätzt.'});
export function nutritionFoods(state){
 const presets=[PERSONAL_BLUEBERRY_SMOOTHIE,...PERSONAL_RECIPE_PRESETS.filter(x=>x.group==='Frühstück'),...FOOD_PRESETS,...PERSONAL_RECIPE_PRESETS.filter(x=>x.group!=='Frühstück')];
 const seen=new Set(presets.map(food=>food.id));
 return [...presets,...(state?.nutritionJournal?.customFoods||[]).filter(food=>food?.id&&!food.deleted&&!seen.has(food.id))];
}
export function nutritionEntries(state){return (state?.nutritionJournal?.entries||[]).filter(e=>!e.deleted&&isoTime(e.at)).slice().sort((a,b)=>b.at.localeCompare(a.at));}
/** An indicative range only, not a nutritional measurement. Explicitly edited quantities
 * override presets when a compatible count or g/ml amount can be parsed. */
export function nutritionKcalEstimate(food,amount,recipe=null){
 if(food?.nutrientBasis==='per100'){const qty=foodQuantity189(food,amount);const kcal=food.nutrients?.kcal;return qty&&typeof kcal==='number'&&Number.isFinite(kcal)?{low:Math.round(kcal*qty.factor),high:Math.round(kcal*qty.factor),kind:food.estimated?'Eigene Nährwertschätzung · proportional':'Eigenes Produkt · Quellenangabe prüfen'}:null;}
 if(food?.id===HOFER_PRETZEL_BUTTER_ID){
  const portion=parseHoferPretzelButterPortion(amount,food.defaultAmount);
  const kcal=hoferPretzelButterKcal(portion);
  return kcal===null?null:{low:kcal,high:kcal,kind:'Zutatenbasierte Schätzung · Produktdaten unbestätigt'};
 }
 if(food&&['lyttos-pistachio-breakfast','lyttos-tahini-breakfast'].includes(food.id)){
  const text=String(amount||food.defaultAmount||'');
  const grams=(kind,def)=>{const m=text.match(new RegExp('([0-9]+(?:[.,][0-9]+)?)\\s*g\\s*'+kind+'\\b','i'));return m?Number(m[1].replace(',','.')):def;};
  const yogurt=grams('joghurt',150),honey=grams('honig',15),spread=grams(food.id==='lyttos-pistachio-breakfast'?'pistazienmus':'tahini',15);
  if(![yogurt,honey,spread].every(Number.isFinite)||yogurt<0||honey<0||spread<0||yogurt>1000||honey>150||spread>150)return null;
  const kcal=yogurt*1.15+honey*3.04+spread*(food.id==='lyttos-pistachio-breakfast'?6.58:6.16);
  return {low:Math.max(0,Math.round(kcal)-2),high:Math.round(kcal)+2,kind:'Zutatenbasierte Schätzung'};
 }
 if(['zotter-labooko-himbeer-kokos','organic-hemp-fruit-protein-bar-35g'].includes(food?.id)){
  const a=String(amount||food.defaultAmount||'');
  const g=a.match(/(\d+(?:[.,]\d+)?)\s*g\b/i),pieces=a.match(/(\d+(?:[.,]\d+)?)\s*(?:st[üu]ck(?:e)?|riegel|tafeln?)\b/i);
  const base=food.id==='zotter-labooko-himbeer-kokos'?10:35;
  const grams=pieces?Number(pieces[1].replace(',','.'))*(food.id==='zotter-labooko-himbeer-kokos'&&/tafel/i.test(pieces[0])?35:base):g?Number(g[1].replace(',','.')):base;
  if(!Number.isFinite(grams)||grams<0||grams>2000)return null;
  const kcal=Math.round(grams*(food.id==='zotter-labooko-himbeer-kokos'?5.86:4.10));
  return {low:kcal,high:kcal,kind:'Originaletikett · proportional berechnet'};
 }
 if(HOMEMADE_148.has(food?.id)||Object.hasOwn(PROFILES_148,food?.id)){
  const portion=foodPortion148(food.id,amount,food.defaultAmount);
  if(!portion)return null;
  const profile=PROFILES_148[food.id];
  const kcal=profile?.nutrients?.kcal;const basis=profile?.reference?.amount;
  if(!Number.isFinite(kcal)||!Number.isFinite(basis)||basis<=0)return null;
  const result=Math.round(portion.grams*kcal/basis);
  return {low:result,high:result,kind:food.id.startsWith('drink-190-')&&profile.estimatedNutrients?.length?'Grobe Getränkeschätzung · proportional':HOMEMADE_BAKING_148.has(food.id)?'Grobe Portionsschätzung · hausgemacht':HOMEMADE_148.has(food.id)?'Grobe Rezeptschätzung · gewählte Grammmenge':food.id==='calpis-kyohou-grape-diluted-20261115'?'Originaletikett · trinkfertig, 5:1 verdünnt':'Referenzwert/Etikett · proportional berechnet'};
 }
 if(food?.id===DR_GOERG_COCONUT_MILK_ID||food?.id===COPAYA_RAW_COCOA_ID){
  const portion=food.id===DR_GOERG_COCONUT_MILK_ID?parseCoconutMilkPortion(amount,food.defaultAmount):parseRawCocoaPortion(amount,food.defaultAmount);
  if(!portion)return null;
  const kcal=labelledProductKcal(food.id,portion);
  return {low:kcal,high:kcal,kind:portion.estimatedMass?'Originaletikett · EL-Masse geschätzt':'Originaletikett · proportional berechnet'};
 }
 if(PROTEIN_CUPS_147[food?.id]){
  const portion=parseProteinCup147(food.id,amount,food.defaultAmount);if(!portion)return null;
  const kcal=proteinCupKcal147(food.id,portion);return {low:kcal,high:kcal,kind:'Originaletikett · Bechergröße proportional berechnet'};
 }
 if(ALPRO_PUDDING_PACKAGES[food?.id]){
  const portion=parseAlproPuddingPortion(food.id,amount,food.defaultAmount);if(!portion)return null;const kcal=alproPuddingKcal(food.id,portion);
  return {low:kcal,high:kcal,kind:'Originaletikett · 200-g-Becher proportional berechnet'};
 }
 if(SKYR_PACKAGES[food?.id]){
  const portion=parseSkyrPortion(food.id,amount,food.defaultAmount);
  if(!portion)return null;
  const kcal=skyrKcal(food.id,portion);
  return {low:kcal,high:kcal,kind:'Verpackungsetikett · proportional berechnet'};
 }
 if(food?.id===MCT_C8_FOOD_ID){
  const serving=parseMctC8Serving(amount,food.defaultAmount);if(!serving)return null;
  const kcal=mctC8Kcal(serving);
  return {low:kcal,high:kcal,kind:serving.estimatedMass?'Herstellerwerte · Volumen-zu-Gramm-Schätzung':'Herstellerwerte je 100 g'};
 }
 if(food?.id==='smoothie-personal')return smoothieKcalEstimate(recipe,amount);
 if(PERSONAL_RECIPE_IDS.includes(food?.id))return personalRecipeKcal(food.id,recipe,amount);
 if(!food||!Number.isFinite(food.kcalLow)||!Number.isFinite(food.kcalHigh))return null;
 const original=String(food.defaultAmount||'').toLowerCase(),given=String(amount||food.defaultAmount||'').toLowerCase().trim();
 if(!given)return null;
 // Matcha is a recipe, not a uniform-calorie beverage: don't multiply oat milk
 // calories by total drink volume. The old 250-ml matcha logs had no breakdown,
 // so we use the same explicitly documented 75-ml estimate for those as well.
 if(food.id==='happy-harvest-steinofen-kornspitz'){
  const weight=given.match(/(\d+(?:[.,]\d+)?)\s*(?:g|gramm)\b/i);
  const pieces=given.match(/(\d+(?:[.,]\d+)?)\s*(?:stück(?:e)?|stueck(?:e)?)\b/i);
  const grams=weight?Number(weight[1].replace(',','.')):pieces?Number(pieces[1].replace(',','.'))*75:given===original?75:null;
  if(!Number.isFinite(grams)||grams<=0||grams>1500)return null;
  const kcal=Math.round(290*grams/100);return {low:kcal,high:kcal,kind:'Verpackungsetikett · rechnerisch'};
 }
 if(food.id==='water-glass'){
  const m=given.match(/(\d+(?:[.,]\d+)?)\s*(ml|l(?:iter)?|glas|gläser|glaeser)\b/i);
  if(!m&&given!==original)return null;
  const n=m?Number(m[1].replace(',','.')):1;
  return Number.isFinite(n)&&n>0?{low:0,high:0,kind:'Trinkwasser ohne Zusätze'}:null;
 }
 if(food.id==='matcha'||food.id==='matcha-oat-plain'){
  const milkMatch=given.match(/(\d+(?:[.,]\d+)?)\s*ml\s*(?:hafermilch|haferdrink)\b/i);
  const milkMl=milkMatch?Number(milkMatch[1].replace(',','.')):75;
  if(!Number.isFinite(milkMl)||milkMl<0||milkMl>1000)return null;
  const honey=food.id==='matcha';
  // ~40–70 kcal/100 ml oat drink, ~5–9 kcal matcha (2 g), ~20–25 kcal honey (7 g).
  // Round to 5-kcal bands to avoid false precision in a brand-dependent estimate.
  const round=value=>Math.round(value);
  return {low:round(5+milkMl*.48+(honey?21:0)),high:round(9+milkMl*.48+(honey?22:0)),kind:'Etikett + Schätzung'};
 }
 // MatchaTherapy: a measuring teaspoon is recorded as roughly 2g, not 1g;
 // explicit gram amounts take precedence, so the estimate stays proportional.
 if(food.id==='matcha-powder'){
  const g=given.match(/(\d+(?:[.,]\d+)?)\s*g\b/),tl=given.match(/(\d+(?:[.,]\d+)?)\s*(?:tl|teelöffel)\b/i);
  const grams=g?Number(g[1].replace(',','.')):tl?Number(tl[1].replace(',','.'))*2:given===original?2:null;
  if(!Number.isFinite(grams)||grams<=0||grams>50)return null;
  const ratio=grams/2;return {low:Math.round(food.kcalLow*ratio),high:Math.round(food.kcalHigh*ratio),kind:'Matcha-Schätzung'};
 }
 if(food.id==='oat-latte'){
  const milk=given.match(/(\d+(?:[.,]\d+)?)\s*ml\s*(?:hafermilch|haferdrink)/i),sirup=given.match(/(\d+(?:[.,]\d+)?)\s*ml\s*(?:sirup|monin)/i);
  const m=milk?Number(milk[1].replace(',','.')):200,sy=sirup?Number(sirup[1].replace(',','.')):10;
  if(!Number.isFinite(m)||!Number.isFinite(sy)||m<0||m>1000||sy<0||sy>100)return null;
  const kcal=Math.round(m*.48+sy*3.26+2);
  return {low:Math.max(0,kcal-2),high:kcal+2,kind:'Etikett + Schätzung'};
 }
 const parseNumber=v=>Number(String(v).replace(',','.'));
 if(food.id==='chocolate-cookie-cream'){
  const get=(str,key)=>{const match=String(str).match(new RegExp('(\\d+(?:[.,]\\d+)?)\\s*g\\s*'+key,'i'));return match?parseFloat(match[1].replace(',','.')):null;};
  const cookie=get(given,'(?:cookie|keks)'),cream=get(given,'(?:schlagobers|sahne|schlagsahne)');
  if(!Number.isFinite(cookie)||!Number.isFinite(cream)||cookie<=0||cream<0||cookie>600||cream>300)return null;
  return {low:Math.round(cookie*4.3+cream*2.5),high:Math.round(cookie*5.7+cream*3.6),kind:'Zutaten-Schätzung'};
 }
 const unit=u=>({gramm:'g',stücke:'stück',scheiben:'scheibe',portionen:'portion',liter:'l'}[u]||u);
 const measures=str=>{
  const items=[...str.matchAll(/(\d+(?:[.,]\d+)?)\s*(stücke|stück|scheiben|scheibe|g|gramm|ml|liter|l\b|packung|dose|teller|tassen|tasse|bechern|becher|portionen|portion)\b/gi)]
   .map(m=>({value:parseNumber(m[1]),unit:unit(m[2].toLowerCase())}));
  if(/handvoll/i.test(str)){
   const m=str.match(/(\d+(?:[.,]\d+)?)?\s*handvoll/i);if(m)items.push({value:(m[1]?parseNumber(m[1]):1)*30,unit:'g'});
  }
  if(/becher/i.test(str)&&food.id==='rice-pudding')items.push({value:200,unit:'g'});
  if(/packung/i.test(str)&&food.id==='dried-mango')items.push({value:200,unit:'g'});
  return items;
 };
 const a=measures(original),b=measures(food.id==='apple'?given.replace(/(\d+(?:[.,]\d+)?)\s*(?:apfel|äpfel)/ig,'$1 Stück'):given);
 let ratio=null;
 // Prefer explicit grams/ml over a generic piece or pack count, but use either
 // when both descriptions expose the SAME physical unit.
 for(const u of ['g','ml','l','scheibe','stück','portion','packung','dose','teller','tasse','becher']){
  const ref=a.find(x=>x.unit===u),value=b.find(x=>x.unit===u);
  if(ref&&value&&ref.value>0){ratio=value.value/ref.value;break;}
 }
 if(ratio===null&&given===original)ratio=1;
 if(ratio===null){const ref=a.find(x=>x.unit==='ml'),lit=b.find(x=>x.unit==='l');if(ref&&lit&&ref.value>0)ratio=lit.value*1000/ref.value;}
 if(ratio===null){const ref=a.find(x=>x.unit==='l'),ml=b.find(x=>x.unit==='ml');if(ref&&ml&&ref.value>0)ratio=ml.value/1000/ref.value;}
 if(ratio===null)return null;
 if(!Number.isFinite(ratio)||ratio<=0||ratio>20)return null;
 return {low:Math.round(food.kcalLow*ratio),high:Math.round(food.kcalHigh*ratio),kind:'Schätzung'};
}
export function nutritionKcalSummary(state,days=30,now=new Date()){
 const foods=nutritionFoods(state),since=now.getTime()-days*86400000;
 const entries=nutritionEntries(state).filter(e=>Date.parse(e.at)>=since&&Date.parse(e.at)<=now.getTime());
 let low=0,high=0,known=0;
 for(const entry of entries){const food=entry.foodSnapshot?.nutrientBasis==='per100'?entry.foodSnapshot:foods.find(f=>f.id===entry.foodId)||entry.foodSnapshot;const estimate=nutritionKcalEstimate(food,entry.amount,entry.recipe);if(!estimate)continue;known++;low+=estimate.low;high+=estimate.high;}
 return {low,high,known,unknown:entries.length-known,total:entries.length,complete:known===entries.length&&entries.length>0};
}
export function nutritionStats(state,days=30,now=new Date()){
 const since=now.getTime()-days*86400000,entries=nutritionEntries(state).filter(e=>Date.parse(e.at)>=since&&Date.parse(e.at)<=now.getTime());
 const counts=new Map();for(const e of entries)counts.set(e.foodId,(counts.get(e.foodId)||0)+1);
 return {entries,counts,ranked:[...counts].sort((a,b)=>b[1]-a[1])};
}
function dayFormat(value){return new Date(value).toLocaleDateString('de-AT',{day:'2-digit',month:'short'});}
function hourFormat(value){return new Date(value).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});}
function toInputDate(value){const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';const z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function timeJournalView(state,{period=7,editingId='',showForm=false,watchActivities=[],category='all',dateRange=null}={}){
 const summary=unifiedTimeBreakdown(state,watchActivities,period),rows=summary.items.slice(0,200),overlap=overlapWarnings(state),editing=rows.find(e=>e.id===editingId&&e.source!=='watch')||null;
 const range=dateRange||clockRange115(period),workRows=category==='work'?workClockRows115(timeEntries(state),state.quickWorktime,range):[];
 const inputStart=editing?toInputDate(editing.start):toInputDate(new Date(Date.now()-3600000)),inputEnd=editing?toInputDate(editing.end):toInputDate(new Date());
 return `<div class="pj92-shell"><section class="work-card pj92-summary"><div class="work-heading"><span>⏱️ Zeitjournal · Wohin fließt meine Zeit?</span><button class="secondary-btn" data-action="pj92-time-add" type="button">+ Zeit nachtragen</button></div><p class="muted-line">Beruf, Privatprojekte, Familie, Bewegung und Erholung. Unbekannte Stunden bleiben unbekannt.</p><div class="pj92-period">${[7,30,90].map(n=>`<button class="${period===n?'active':''}" type="button" data-action="pj92-period" data-id="${n}">${n} Tage</button>`).join('')}</div><div class="pj92-metric"><strong>${Math.round(summary.totalMinutes/60*10)/10} h</strong><small>erfasste Zeit in ${period} Tagen</small></div><div class="pj92-category-bars">${TIME_AREAS.filter(([id])=>summary.totals[id]).map(([id,icon,title])=>`<div class="pj92-bar-row"><span>${icon} ${title}</span><div><i style="width:${Math.round(summary.totals[id]/(summary.totalMinutes||1)*100)}%"></i></div><strong>${(summary.totals[id]/60).toFixed(1)} h</strong></div>`).join('')||'<p class="muted-line">Noch keine Zeitintervalle erfasst.</p>'}</div>${overlap.length||summary.overlapSegments?`<p class="pj92-alert">⚠ überlappende Zeitintervalle erkannt und in den Summen nur einmal berücksichtigt. Bitte die betreffenden Buchungen prüfen.</p>`:''}</section><section class="work-card"><div class="work-heading"><span>Chronologie · ${category==='work'?workRows.length:rows.length} Intervalle</span></div><label class="clock115-filter">Bereich <select data-clock115-category><option value="work" ${category==='work'?'selected':''}>Berufliche Arbeit</option><option value="all" ${category==='all'?'selected':''}>Alle Bereiche</option></select></label>${category==='work'?`<form class="clock115-range" id="clock115-range"><label>Von <input type="date" name="from" required value="${esc(range.from)}"></label><label>Bis <input type="date" name="to" required value="${esc(range.to)}"></label><button type="submit" class="secondary-btn">Zeitraum anzeigen</button></form>${workClockTable115(workRows)}`:`<div class="pj92-entry-list">${rows.map(e=>`<button type="button" data-action="${e.source==='watch'?'activity-open':'pj92-time-edit'}" data-id="${esc(e.id)}" class="pj92-time-row"><span><strong>${TIME_AREAS.find(x=>x[0]===e.category)?.[1]||'○'} ${esc(e.title||timeLabel(e.category))}</strong>${e.source==='watch'?'<small> · Garmin</small>':''}<small>${esc(e.project||timeLabel(e.category))}</small></span><span><strong>${dayFormat(e.start)}</strong><small>${hourFormat(e.start)}–${hourFormat(e.end)} · ${durationMinutes(e)} min</small></span></button>`).join('')||'<p class="muted-line">Mit Play/Stopp erfassen oder rückwirkend eine Aktivität hinzufügen.</p>'}</div>`}</section>${showForm||editing?`<section class="work-card pj92-editor"><div class="work-heading"><span>${editing?'Intervall bearbeiten':'Aktivität nachtragen'}</span><button type="button" data-action="pj92-time-cancel">Schließen</button></div><form id="pj92-time-form"><input type="hidden" name="id" value="${esc(editing?.id||'')}"><label>Von<input type="datetime-local" name="start" required value="${esc(inputStart)}"></label><label>Bis<input type="datetime-local" name="end" required value="${esc(inputEnd)}"></label><label>Bereich<select name="category">${timeCategoryOptions(editing?.category||'project')}</select></label><label>Aktivität<input name="title" maxlength="160" placeholder="z. B. Fußball mit meinem Sohn" value="${esc(editing?.title||'')}"></label><label>Projekt / Kontext<input name="project" maxlength="120" placeholder="z. B. Compass oder Beziehungsdynamiken" value="${esc(editing?.project||'')}"></label><div class="pj92-form-actions"><button class="primary-btn" type="submit">Speichern</button>${editing?`<button type="button" class="secondary-btn" data-action="pj92-time-delete" data-id="${esc(editing.id)}">Löschen</button>`:''}</div></form></section>`:''}</div>`;
}
/** Local, explainable time-of-day recommendations from prior confirmed food entries.
 * No network traffic, no implicit entries, no assumptions about missing meals.
 */
export function recommendedNutritionFoods(state,now=new Date(),limit=6){
 const clock=now instanceof Date?now:new Date(now);if(!Number.isFinite(+clock))return [];
 const known=new Map(nutritionFoods(state).map(food=>[food.id,food]));
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const viennaParts=when=>{const p=formatter.formatToParts(when);const get=k=>p.find(x=>x.type===k)?.value;return {day:`${get('year')}-${get('month')}-${get('day')}`,hour:Number(get('hour'))+Number(get('minute'))/60};};
 const target=viennaParts(clock),targetWorkday=isAustrianWorkday(target.day);
 const rated=new Map();const NOW=clock.getTime(),hour=target.hour;
 const rows=state?.nutritionJournal?.entries||[];
 for(const entry of rows){
  if(!entry||entry.deleted||!known.has(entry.foodId))continue;
  const at=new Date(entry.at),ms=at.getTime();if(!Number.isFinite(ms)||ms>NOW+3600000)continue;
  const days=(NOW-ms)/86400000;if(days<0||days>90)continue;
  const previousDay=viennaParts(at),previousWorkday=isAustrianWorkday(previousDay.day);
  // Do not suggest Mensa on weekends or nationwide Austrian public holidays,
  // even when older journal entries would otherwise rank it highest.
  if(!targetWorkday&&(/mensa|study.teller/i.test(entry.foodId)||known.get(entry.foodId)?.source==='mensa-catalog-snapshot'))continue;
  const past=previousDay.hour;
  const diff=Math.min(Math.abs(past-hour),24-Math.abs(past-hour));
  const timeAffinity=Math.exp(-.5*(diff/2.35)**2);
  const dayClassWeight=previousWorkday===targetWorkday?1.9:.25;
  const score=Math.exp(-days/40)*(.18+.82*timeAffinity)*dayClassWeight;
  const previous=rated.get(entry.foodId)||{score:0,similar:0,total:0,last:0};
  previous.score+=score;previous.total++;if(diff<=3)previous.similar++;previous.last=Math.max(previous.last,ms);
  rated.set(entry.foodId,previous);
 }
 // At least one relevant historical entry. Sorting is stable and deterministic.
 return [...rated].filter(([,r])=>r.score>0).sort((a,b)=>b[1].score-a[1].score||b[1].similar-a[1].similar||b[1].last-a[1].last||a[0].localeCompare(b[0]))
  .slice(0,Math.max(0,Math.min(8,limit))).map(([id,stats])=>({...known.get(id),recommendedReason:stats.similar?`${stats.similar}× um diese Uhrzeit`:`${stats.total}× zuletzt erfasst`}));
}
export function nutritionQuickView(state,{selectedFoodId='',dateToday}={}){
 const foods=nutritionFoods(state);
 const recommendations=recommendedNutritionFoods(state,dateToday?new Date(dateToday):new Date());
 const groups=FOOD_FILTERS_148.filter(([key])=>key!=='quick'&&key!=='protein'&&key!=='all');
 const tile=(f,sub='')=>`<button type="button" data-action="pj92-food-tap" data-id="${esc(f.id)}" data-pj148-tags="${esc(foodTags148(f).join(' '))}" data-pj148-search="${esc(foodSearch148(f))}" title="${esc(f.recipeNote||f.title)}" class="pj92-food-tile ${selectedFoodId===f.id?'active':''}"><span>${f.emoji||'🍴'}</span><small>${esc(f.title)}${f.defaultAmount?` · ${esc(f.defaultAmount)}`:''}</small>${sub?`<em>${esc(sub)}</em>`:''}</button>`;
 const byCategory=new Map(groups.map(([id])=>[id,[]]));
 for(const food of foods){const cat=foodCategory148(food);(byCategory.get(cat)||byCategory.get('other')).push(food);}
 for(const foods of byCategory.values())foods.sort((a,b)=>String(a.title).localeCompare(String(b.title),'de-AT'));
 const recommendedBlock=recommendations.length?`<section data-pj148-recommended class="pj92-recommended pj148-quick" aria-label="Recommended: Empfehlungen nach Uhrzeit"><h3>✦ Recommended · Zuletzt passend <small>· nach deinen bisherigen Einträgen</small></h3><div class="pj92-recommended-grid">${recommendations.map(f=>tile(f,f.recommendedReason)).join('')}</div></section>`:'';
 const initial=recommendations.length?'quick':'all';
 const quickCategories=FOOD_FILTERS_148.map(([id,emoji,label])=>`<button type="button" data-pj148-filter="${id}" aria-pressed="${id===initial}" class="pj148-filter ${id===initial?'active':''}">${emoji} ${esc(label)}</button>`).join('');
 return `<div class="pj92-nutrition-pop pj148-menu" data-pj148-menu data-pj148-initial="${initial}">
   <div class="pj148-search-header"><label class="pj148-search-label" for="pj148-food-search">Lebensmittel finden</label><input id="pj148-food-search" type="search" data-pj148-search autocomplete="off" placeholder="z. B. Skyr, Breze, BCAA, Kimchi …" aria-label="Alle Lebensmittel durchsuchen"><div class="pj148-filter-grid" role="group" aria-label="Lebensmittelgruppen">${quickCategories}</div><p class="pj148-count" data-pj148-count aria-live="polite"></p></div>
   <div class="pj92-food-grid">${recommendedBlock}${groups.map(([id,emoji,label])=>`<section class="pj92-food-group" data-pj148-group="${id}"><h3>${emoji} ${esc(label)}</h3>${id==='drinks'?'<p class="pj92-matcha-note">Frühstück · Matcha: 1 TL Pulver, heißes Wasser, ca. 75 ml Hafermilch; optional 1 TL Honig. 500 ml sind die gesamte Trinkmenge, nicht die Hafermilchmenge.</p>':''}<div>${(byCategory.get(id)||[]).map(f=>tile(f)).join('')}</div></section>`).join('')}</div>
   <p class="pj92-footnote">Tippen erfasst ein Lebensmittel mit Uhrzeit. Suche durchsucht alle Produkte, unabhängig von der Rubrik. Kategorieänderungen betreffen nur die Darstellung: Bestehende Produkte, IDs, Rezepte und Tresordaten bleiben erhalten. ${state?'Im verschlüsselten Tresor.':'Bei gesperrtem Tresor verschlüsselt vorgemerkt.'}</p>
 </div>`;
}
export function nutritionInsightsView(state,{period=30,editingId=''}={}){
 const stats=nutritionStats(state,period),foods=nutritionFoods(state),editing=nutritionEntries(state).find(e=>e.id===editingId),duplicates=mensaDuplicateDays59(state);
 return `<div class="pj92-shell"><section class="work-card"><div class="work-heading"><span>🥗 Ernährungstagebuch</span><span class="quiet-tag">${period} Tage</span></div><p class="muted-line">Was esse und trinke ich – und wann? Ohne Bewertung oder automatische Ernährungsnoten.</p><div class="pj92-period">${[7,30,90].map(n=>`<button type="button" class="${n===period?'active':''}" data-action="pj92-nutrition-period" data-id="${n}">${n} Tage</button>`).join('')}</div><div class="pj92-metric"><strong>${stats.entries.length}</strong><small>erfasste Lebensmittel und Getränke</small></div><details class="pj92-kcal-details"><summary>Geschätzte Energie (optional, unvollständig)</summary>${(()=>{const k=nutritionKcalSummary(state,period);return `<p class="muted-line">${k.known?`Erfasste Einträge mit Referenzwert: ca. ${k.low}–${k.high} kcal für ${period} Tage.`:'Noch keine abschätzbaren Einträge.'} ${k.unknown} Einträge ohne Schätzung. <strong>Keine vollständige Kalorienbilanz.</strong> Werte variieren nach Marke, Sorte und Portionsgröße.</p>`;})()}</details><div class="pj92-category-bars">${stats.ranked.slice(0,12).map(([id,count])=>{const food=foods.find(f=>f.id===id);return `<div class="pj92-bar-row"><span>${food?.emoji||'🍴'} ${esc(food?.title||'Eigenes Lebensmittel')}</span><div><i style="width:${Math.round(count/(stats.ranked[0]?.[1]||1)*100)}%"></i></div><strong>${count}×</strong></div>`;}).join('')||'<p class="muted-line">Noch keine Einträge in diesem Zeitraum.</p>'}</div></section>${energyGoalView(state,{foods,estimate:nutritionKcalEstimate})}<section class="work-card"><div class="work-heading"><span>Letzte Einträge</span><button type="button" class="secondary-btn" data-action="pj92-nutrition-add">Neues Lebensmittel erfassen</button></div>${duplicates.length?`<p class="pj92-alert">Mögliche doppelte Mensa-Erfassung: ${duplicates.map(d=>esc(d.day)+' ('+d.count+' Einträge)').join(', ')}. Bitte prüfen; nichts automatisch gelöscht.</p>`:''}<div class="pj92-entry-list">${stats.entries.slice(0,60).map(e=>{const food=foods.find(f=>f.id===e.foodId)||e.foodSnapshot;return `<button class="pj92-time-row" type="button" data-action="pj92-food-edit" data-id="${esc(e.id)}"><span><strong>${food?.emoji||'🍴'} ${esc(food?.title||'Eintrag')}</strong><small>${esc([e.amount,e.note].filter(Boolean).join(' · ')||'Zum Bearbeiten öffnen')}</small></span><span><strong>${dayFormat(e.at)}</strong><small>${hourFormat(e.at)}</small></span></button>`;}).join('')||'<p class="muted-line">Einfach über das Ernährungssymbol in der Titelzeile beginnen.</p>'}</div></section><section class="work-card"><h3>Eigene Lebensmittel hinzufügen</h3><form id="pj92-add-food-form" class="pj92-inline-form"><label>Bezeichnung<input name="title" maxlength="80" placeholder="z. B. Haferbrei" required></label><label>Portionsbezug<input name="defaultAmount" placeholder="1 Portion" maxlength="60" value="1 Portion"></label><label>kcal min. (optional)<input type="number" name="kcalLow" min="0" max="5000" step="1" placeholder="z. B. 350"></label><label>kcal max. (optional)<input type="number" name="kcalHigh" min="0" max="5000" step="1" placeholder="z. B. 550"></label><button type="submit" class="secondary-btn">Hinzufügen</button></form></section></div>`;
}
/** Right-hand nutrition inspector; date/time editing is available without scrolling to journal details. */
export function nutritionEntryInspectorView(state,{editingId=''}={}){
 if(!editingId)return '';
 const editing=nutritionEntries(state).find(e=>e.id===editingId);
 if(!editing)return '';
 const food=nutritionFoods(state).find(f=>f.id===editing.foodId)||editing.foodSnapshot;
 return `<div class="ni81-inspector-host" data-nutrition-inspector aria-label="Nahrungsmittel-Inspektor"><button type="button" class="ni81-inspector-backdrop" data-action="pj92-food-edit-cancel" aria-label="Inspektor schließen"></button><aside class="ni81-inspector" role="dialog" aria-modal="true" aria-labelledby="ni81-inspector-title"><div class="ni81-inspector-heading"><div><small>ERNÄHRUNG · INSPEKTOR</small><h3 id="ni81-inspector-title">${esc(food?.emoji||'🍴')} ${esc(food?.title||'Ernährungseintrag')}</h3></div><button type="button" class="ni81-inspector-close" data-action="pj92-food-edit-cancel" aria-label="Schließen">×</button></div><form id="pj92-food-detail-form" class="ni81-inspector-form"><input type="hidden" name="id" value="${esc(editing.id)}"><label>Zeitpunkt<input type="datetime-local" name="at" value="${esc(toInputDate(editing.at))}" required></label><label>Menge<input name="amount" maxlength="60" value="${esc(editing.amount||'')}" placeholder="z. B. 1 Portion"></label><label>Notiz<textarea name="note" rows="2" maxlength="500">${esc(editing.note||'')}</textarea></label>${food?.nutrientBasis==='perPortion'?`<div class="ci88-open-nutrients">${['protein','kcal','carbs','fat'].map(key=>`<label>${{protein:'Protein (g)',kcal:'kcal',carbs:'Kohlenhydrate (g)',fat:'Fett (g)'}[key]}<input type="number" step="0.1" min="0" name="ci88-${key}" value="${Number.isFinite(food.nutrients?.[key])?food.nutrients[key]:''}" placeholder="Unbekannt"></label>`).join('')}</div><small>Schätz- bzw. Etikettwerte pro ursprünglicher Portion. Leer bedeutet unbekannt.</small>`:''}${editing.foodId==='smoothie-personal'?smoothieEditFields(editing):PERSONAL_RECIPE_IDS.includes(editing.foodId)?personalRecipeEditor(editing):''}<div class="ni81-inspector-actions"><button type="submit" class="primary-btn">Speichern</button><button type="button" class="secondary-btn" data-action="pj92-food-delete" data-id="${esc(editing.id)}">Löschen</button></div></form><p class="ni81-inspector-hint">Datum und Uhrzeit kannst du direkt hier ändern. Der Eintrag bleibt bis zum Speichern unverändert.</p></aside></div>`;
}

// Merge encrypted emotion check-ins by immutable ID. Preserve all historical entries
// from both devices; an explicit later edit wins, with deterministic ties.
export function mergeFeelingCheckins(local=[],remote=[]){
 const byId=new Map();
 for(const row of [...(Array.isArray(local)?local:[]),...(Array.isArray(remote)?remote:[])]){
  if(!row||typeof row.id!=='string'||!Array.isArray(row.items))continue;
  const previous=byId.get(row.id);
  if(!previous){byId.set(row.id,row);continue;}
  const revision=x=>String(x.editedAt||x.updatedAt||x.at||'');
  const a=revision(previous),b=revision(row);
  if(b>a||(b===a&&JSON.stringify(row)>JSON.stringify(previous)))byId.set(row.id,row);
 }
 return [...byId.values()].sort((a,b)=>String(a.at||'').localeCompare(String(b.at||''))||a.id.localeCompare(b.id));
}
function mergeTouchRecords(a={},b={}){const map=new Map();for(const e of [...(a?.entries||[]),...(b?.entries||[])]){if(!e?.id)continue;const x=map.get(e.id);if(!x||String(e.updatedAt||'')>String(x.updatedAt||'')||(String(e.updatedAt||'')===String(x.updatedAt||'')&&e.deleted===true))map.set(e.id,e);}return {entries:[...map.values()].sort((x,y)=>String(x.id).localeCompare(String(y.id)))};}
import {mergeFamilyRadar37} from './family-planning-v5775937.js';
import {mergeTeachingRadar} from './teaching-preparation-radar-v05919.js';
import {mergeHabitTimeSessions} from './habit-time-v57759402525.js';
import {mergeFinanceMobileDecisions} from './finance-mobile-decisions-v0579.js';
import {mergeLifeWeekEvents} from './life-weeks-v0582.js';
import {mergeGiftPlanner} from './gift-planner-v059158.js';
import {mergeGuidedSessions75} from './strength-guided-merge-v059175.js';
import {mergeBodyTapeJournal76} from './body-tape-sync-v059176.js';
export function mergeJournalData(local,remote){
 // Versioned per-ID merge; a remote device must never erase a newer local entry.
 const lc=local&&typeof local==='object'?local:{},rc=remote&&typeof remote==='object'?remote:{};
 const byId=(a,b)=>{
  const m=new Map();for(const v of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])]){if(!v?.id)continue;const prev=m.get(v.id);if(!prev||String(prev.updatedAt||prev.end||prev.at||'')<=String(v.updatedAt||v.end||v.at||''))m.set(v.id,v);}return [...m.values()];
 };
 const unionObject=(a,b)=>{const out={...(a||{})};for(const [key,val] of Object.entries(b||{}))if(!out[key]||String(out[key].updatedAt||'')<String(val?.updatedAt||''))out[key]=val;return out;};
 const localWork=lc.quickWorktime||{},remoteWork=rc.quickWorktime||{};
 return {
  ...(lc.planning67||rc.planning67?{planning67:mergePlanning67(lc.planning67,rc.planning67)}:{}),
  ...(lc.nextPriority62||rc.nextPriority62?{nextPriority62:mergePriority62(lc.nextPriority62,rc.nextPriority62)}:{}),
  ...(lc.healthspan191||rc.healthspan191?{healthspan191:mergeHealthspan212(lc.healthspan191,rc.healthspan191)}:{}),
  timeJournal:{...(lc.timeJournal?.teaching47||rc.timeJournal?.teaching47?{teaching47:mergeTeaching47(lc.timeJournal?.teaching47,rc.timeJournal?.teaching47)}:{}),...(lc.timeJournal?.meetings46||rc.timeJournal?.meetings46?{meetings46:mergeMeetings46(lc.timeJournal?.meetings46,rc.timeJournal?.meetings46)}:{}),...(lc.timeJournal?.themes44||rc.timeJournal?.themes44?{themes44:mergeThemes44(lc.timeJournal?.themes44,rc.timeJournal?.themes44)}:{}),...(lc.timeJournal?.dissertation42||rc.timeJournal?.dissertation42?{dissertation42:mergeDissertation42(lc.timeJournal?.dissertation42,rc.timeJournal?.dissertation42)}:{}),entries:byId(lc.timeJournal?.entries,rc.timeJournal?.entries),overrides:unionObject(lc.timeJournal?.overrides,rc.timeJournal?.overrides),...(mergeResearchGoal215(lc.timeJournal?.researchGoal215,rc.timeJournal?.researchGoal215)?{researchGoal215:mergeResearchGoal215(lc.timeJournal?.researchGoal215,rc.timeJournal?.researchGoal215)}:{})},
  nutritionJournal:{entries:byId(lc.nutritionJournal?.entries,rc.nutritionJournal?.entries),customFoods:byId(lc.nutritionJournal?.customFoods,rc.nutritionJournal?.customFoods),dayCompleteness132:mergeNutritionDayCompleteness132(lc.nutritionJournal?.dayCompleteness132,rc.nutritionJournal?.dayCompleteness132),...(lc.nutritionJournal?.macroPrefs||rc.nutritionJournal?.macroPrefs?{macroPrefs:(()=>{const a=lc.nutritionJournal?.macroPrefs,b=rc.nutritionJournal?.macroPrefs;return !a?b:!b?a:String(a.updatedAt||'')>=String(b.updatedAt||'')?a:b;})()}:{}),...(lc.nutritionJournal?.proteinCoach88||rc.nutritionJournal?.proteinCoach88?{proteinCoach88:(()=>{const a=lc.nutritionJournal?.proteinCoach88,b=rc.nutritionJournal?.proteinCoach88;return !a?b:!b?a:String(a.updatedAt||'')>=String(b.updatedAt||'')?a:b;})()}:{}),...(lc.nutritionJournal?.bodyMeasures88||rc.nutritionJournal?.bodyMeasures88?{bodyMeasures88:mergeBodyTapeJournal76(lc.nutritionJournal?.bodyMeasures88,rc.nutritionJournal?.bodyMeasures88)}:{}),...(lc.nutritionJournal?.bodyMeasureContexts140||rc.nutritionJournal?.bodyMeasureContexts140?{bodyMeasureContexts140:byId(lc.nutritionJournal?.bodyMeasureContexts140,rc.nutritionJournal?.bodyMeasureContexts140)}:{}),...(lc.nutritionJournal?.energyGoal||rc.nutritionJournal?.energyGoal?{energyGoal:(()=>{const left=lc.nutritionJournal?.energyGoal,right=rc.nutritionJournal?.energyGoal;if(!left)return energyGoalSettings(right);if(!right)return energyGoalSettings(left);return energyGoalSettings(String(left.updatedAt||'')>=String(right.updatedAt||'')?left:right);})()}:{} )},
  touchJournal:mergeTouchRecords(lc.touchJournal,rc.touchJournal),
  giftPlanner58:mergeGiftPlanner(lc.giftPlanner58,rc.giftPlanner58),
  strengthJournal:mergeStrengthJournal(lc.strengthJournal,rc.strengthJournal),
  dreamJournal:mergeDreamJournals(lc.dreamJournal,rc.dreamJournal),
  receiptJournal:mergeReceiptJournals(lc.receiptJournal,rc.receiptJournal),
  mensaCatalog:mergeMensaCatalog(lc.mensaCatalog,rc.mensaCatalog),
  quickWorktime:mergeQuickWorktime(localWork,remoteWork),
  feelingCheckins:mergeFeelingCheckins(lc.feelingCheckins,rc.feelingCheckins),
  taskInspiration:mergeInspirationEntries(lc.taskInspiration,rc.taskInspiration),
  habitTimeSessions:mergeHabitTimeSessions(lc.habitTimeSessions,rc.habitTimeSessions),
  financeMobileDecisions:mergeFinanceMobileDecisions(lc.financeMobileDecisions,rc.financeMobileDecisions),
  lifeWeekEvents:mergeLifeWeekEvents(lc.lifeWeekEvents,rc.lifeWeekEvents),
  makkoHoSessions:byId(lc.makkoHoSessions,rc.makkoHoSessions),
  strengthGuidedSessions:mergeGuidedSessions75(lc.strengthGuidedSessions,rc.strengthGuidedSessions),
  ...(lc.strengthCycle||rc.strengthCycle?{strengthCycle:mergeStrengthCycles35(lc.strengthCycle,rc.strengthCycle)}:{}),
  ...(lc.habitsQuick||rc.habitsQuick?{habitsQuick:mergeHabitQuick(lc.habitsQuick,rc.habitsQuick)}:{}),
  ...(lc.calendarArchive||rc.calendarArchive?{calendarArchive:mergeCalendarArchives(lc.calendarArchive,rc.calendarArchive)}:{}),
  ...(lc.outlookCalendar61||rc.outlookCalendar61?{outlookCalendar61:mergeOutlookCalendars61(lc.outlookCalendar61,rc.outlookCalendar61)}:{}),
  ...(lc.familyRadar||rc.familyRadar?{familyRadar:mergeFamilyRadar37(lc.familyRadar,rc.familyRadar)}:{}),
  ...(lc.teachingRadar||rc.teachingRadar?{teachingRadar:mergeTeachingRadar(lc.teachingRadar,rc.teachingRadar)}:{}),
  ...(lc.miracleMorning||rc.miracleMorning?{miracleMorning:mergeMorningData(lc.miracleMorning,rc.miracleMorning)}:{}),
  ...((lc.people||rc.people||lc.peopleDeleted||rc.peopleDeleted)?mergePeopleDirectory(lc.people,rc.people,lc.peopleDeleted,rc.peopleDeleted):{})
 };
}








/**
 * 0.5.70.4: merge punch-clock state by evidence of an actual start/stop.
 * The previous last-updated-wins merge discarded a phone's active clock whenever
 * an idle desktop copy happened to have a later updatedAt. An empty status is NOT
 * evidence of a stop. A completed interval with the same start time is.
 *
 * This also works when merging historical 0.5.69.x / 0.5.70.x snapshots, which
 * have no clock event ledger. It does not reconstruct starts missing everywhere.
 */
export function mergeQuickWorktime(local,remote){
 const left=local&&typeof local==='object'?local:{};
 const right=remote&&typeof remote==='object'?remote:{};
 const byId=new Map();
 for(const row of [...(Array.isArray(left.sessions)?left.sessions:[]),...(Array.isArray(right.sessions)?right.sessions:[])]){
  if(!row?.id||!Number.isFinite(Date.parse(row.start||''))||!Number.isFinite(Date.parse(row.end||'')))continue;
  const previous=byId.get(row.id);
  if(!previous||String(row.updatedAt||row.end)>String(previous.updatedAt||previous.end))byId.set(row.id,row);
 }
 const sessions=[...byId.values()].sort((a,b)=>String(a.start).localeCompare(String(b.start))||String(a.id).localeCompare(String(b.id)));
 const completedStarts=new Set(sessions.map(s=>Date.parse(s.start)));
 const candidates=[left,right].filter(s=>Number.isFinite(Date.parse(s.activeStart||''))&&!completedStarts.has(Date.parse(s.activeStart)));
 // A genuine open start survives a stale or newer empty status from another device.
 // When two devices independently start, use the newer start; both are retained in
 // their original vaults until the next reconciliation.
 candidates.sort((a,b)=>Date.parse(b.activeStart)-Date.parse(a.activeStart)||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
 const active=candidates[0];
 const updatedAt=[left.updatedAt,right.updatedAt,...sessions.map(s=>s.updatedAt||s.end),active?.activeStart]
  .filter(value=>typeof value==='string'&&Number.isFinite(Date.parse(value)))
  .sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||'';
 return {sessions,activeStart:active?.activeStart||'',activeCategory:active?.activeCategory||'work',updatedAt};
}
