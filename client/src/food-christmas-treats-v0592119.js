/** Christmas treats for Compass nutrition logging, build 0.5.92.119. */
export const CHRISTMAS_COOKIES_ID_119='weihnachtskekse-gemischt-estimate-20261217';
export const LEBKUCHEN_NIKOLO_ID_119='lebkuchen-nikolo-gefuellt-20261217';

const cookiesEstimate='GROBE SCHÄTZUNG · Für gemischte Weihnachtskekse ohne Rezept oder Gewicht. Modell pro 100 g: 480 kcal, 6 g Eiweiß, 62 g Kohlenhydrate (30 g Zucker), 22 g Fett (10 g gesättigt), 2 g Ballaststoffe und 0,3 g Salz. Die tatsächliche Mischung kann deutlich abweichen. Standard-Schüssel = geschätzte 100 g und kann beim Erfassen angepasst werden. Mikronährstoffe unbekannt. Keine Daily-Dozen- oder Anti-Aging-Gutschrift.';
export const CHRISTMAS_TREATS_FOODS_119=Object.freeze([
 {id:CHRISTMAS_COOKIES_ID_119,emoji:'🍪',title:'Weihnachtskekse, gemischt (Schätzung)',group:'Snacks',defaultAmount:'1 Schüssel (geschätzt 100 g)',kcalLow:480,kcalHigh:480,aliases:['Weihnachtskekse','Weihnachtskekse gemischt','Kekse Weihnachten','Keksschüssel'],recipeNote:cookiesEstimate},
 {id:LEBKUCHEN_NIKOLO_ID_119,emoji:'🎅',title:'Lebkuchen-Nikolo, gefüllt & schokoliert',group:'Snacks',defaultAmount:'1 Stück (100 g)',kcalLow:326,kcalHigh:326,aliases:['Lebkuchen Nikolo','Nikolo Lebkuchen','Krampus & Nikolo gefüllt','gefüllter Lebkuchen-Nikolo'],recipeNote:'Originaletikett vom Nutzerfoto · Packungsgewicht 100 g. Nährwerte je 100 g und damit je ganzem Stück: 326 kcal, 4,9 g Fett (1,5 g gesättigt), 63 g Kohlenhydrate (37 g Zucker), 5,2 g Eiweiß und 0,06 g Salz. Lebkuchen mit 22 % Schokoladenüberzug und Fruchtfülle. Nicht deklarierte Ballaststoffe und Mikronährstoffe bleiben unbekannt. Keine Daily-Dozen- oder Anti-Aging-Gutschrift.'}
]);

export const CHRISTMAS_TREATS_PROFILES_119=Object.freeze({
 [CHRISTMAS_COOKIES_ID_119]:{name:'Weihnachtskekse, gemischt (Schätzung)',reference:{amount:100,unit:'g'},nutrients:{kcal:480,protein:6,carbs:62,sugar:30,fat:22,saturated:10,fiber:2,salt:.3},source:'Grobe generische Rezeptschätzung pro 100 g · keine konkrete Rezeptur oder Wägung vorhanden',note:cookiesEstimate,extra:{dailyDozen:[],antiAgingEight:{credited:[]}},estimatedNutrients:['kcal','protein','carbs','sugar','fat','saturated','fiber','salt']},
 [LEBKUCHEN_NIKOLO_ID_119]:{name:'Lebkuchen-Nikolo, gefüllt & schokoliert',reference:{amount:100,unit:'g'},nutrients:{kcal:326,protein:5.2,carbs:63,sugar:37,fat:4.9,saturated:1.5,salt:.06},source:'Originaletikett · Nutzerfoto, Produkt „Krampus & Nikolo gefüllt“, 100-g-Packung',note:'Etikettwerte je 100 g. Mikronährstoffe und Ballaststoffe sind nicht angegeben und bleiben unbekannt.',extra:{dailyDozen:[],antiAgingEight:{credited:[]}},estimatedNutrients:[]}
});

export function christmasTreatPortion119(id,amount='',fallback=''){
 const text=String(amount||fallback||'').trim().toLowerCase().replace(',','.');
 if(!text)return null;
 const g=text.match(/^(\d+(?:\.\d+)?)\s*(?:g|gramm)\b/);
 const count=text.match(/^(\d+(?:\.\d+)?)\s*(?:sch[üu]ssel(?:n)?|portion(?:en)?|st[üu]ck(?:e)?|nikolos?)\b/);
 const unit=id===CHRISTMAS_COOKIES_ID_119?100:100;
 const grams=g?Number(g[1]):count?Number(count[1])*unit:null;
 return Number.isFinite(grams)&&grams>0&&grams<=3000?{grams,unit:'g',portions:grams/100}:null;
}
