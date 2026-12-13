/** User-label recipe for the smaints Golden Mushroom Milk (EAN 4270000976834). */
export const MUSHROOM_LATTE_ID_284='smaints-golden-mushroom-latte';
const profile=Object.freeze({
 name:'smaints Golden Mushroom Latte · mit Haferdrink',
 reference:{amount:1,unit:'Portion'},
 nutrients:{kcal:67,protein:.8,carbs:9.1,sugar:2.6,fat:3,saturated:.9,fiber:.8,salt:.11,vitaminC:50,calcium:120,vitaminB2:.21,vitaminD:1.1,vitaminB12:.38},
 source:'smaints-Etikett (EAN 4270000976834) + Hofer My Vay Haferdrink-Etikett',
 extra:{chaga:{label:'Chaga-Extrakt',value:125,unit:'mg',source:'Fotoetikett · 250 mg je 2 Messlöffel'},shiitake:{label:'Shiitake-Extrakt',value:125,unit:'mg',source:'Fotoetikett · 250 mg je 2 Messlöffel'},curcumin:{label:'Kurkuma-Extrakt / Curcumin',value:237.5,unit:'mg',source:'Fotoetikett · 475 mg je 2 Messlöffel'},piperine:{label:'Piperin',value:4.75,unit:'mg',source:'Fotoetikett · 9,5 mg je 2 Messlöffel'},ginger:{label:'Ingwerpulver',value:287.5,unit:'mg',source:'Fotoetikett · 575 mg je 2 Messlöffel'},mct:{label:'MCT-Pulver',value:267.5,unit:'mg',source:'Fotoetikett · 535 mg je 2 Messlöffel'}},
 note:'1 Messlöffel als Standardportion; laut Händlerangabe ca. 19 kcal, 0,7 g Fett, 3,0 g Kohlenhydrate, 0,2 g Eiweiß und 0,6 g Ballaststoffe. Vitamin C sowie Extrakte je Messlöffel aus dem Fotoetikett (dort pro Tagesdosis = 2 Messlöffel halbiert). Zusätzlich standardmäßig 100 ml Hofer My Vay Haferdrink (Etikettwerte), 500 ml Wasser und Stevia nach Geschmack. Wasser und Stevia liefern hier keine berechneten Makros. Haferdrinkmenge ist im Mengenfeld änderbar; nicht ausgewiesene Pulver-Mikronährstoffe bleiben unbekannt.',
 estimatedNutrients:['kcal','protein','carbs','sugar','fat','saturated','fiber','salt']
});
export const MUSHROOM_LATTE_FOOD_284=Object.freeze({id:MUSHROOM_LATTE_ID_284,emoji:'🍄',title:'Mushroom Latte · smaints Chaga & Shiitake',group:'Getränke',defaultAmount:'1 Messlöffel + 100 ml Haferdrink + 500 ml Wasser + Stevia',kcalLow:67,kcalHigh:67,recipeNote:'Standardportion: 1 Messlöffel Golden Mushroom Milk, 100 ml Haferdrink, 500 ml Wasser, Stevia nach Geschmack. Ca. 600 ml Gesamtgetränk. Händler-Makros für 1 Messlöffel plus Hofer-My-Vay-Etikett; Vitamin C und Extraktmengen gemäß Fotoetikett. Wasser/Stevia ohne zusätzliche Kalorien angesetzt; Haferdrinkmenge änderbar. Daily Dozen: Wasser wird anteilig erfasst; Ginger-Powver aus Etikett als anteilige Gewürzmenge. Keine zweite Portion durch Chaga/Shiitake-Extrakt.',aliases:['Chaga Latte','Chaga Mushroom Latte','Mushroom Latte','Golden Mushroom Milk','smaints Golden Mushroom Milk','Golden Milk Chaga','Chaga Shiitake Latte']});
export const MUSHROOM_LATTE_PROFILE_284=profile;
export function mushroomLattePortion284(amount='',defaultAmount=''){
 const text=String(amount||defaultAmount||MUSHROOM_LATTE_FOOD_284.defaultAmount).toLowerCase().replace(',','.');
 const scoop=text.match(/(\d+(?:\.\d+)?)\s*(?:messlöffel|messloeffel|scoops?|portion(?:en)?)/),grams=text.match(/(\d+(?:\.\d+)?)\s*g\b/);
 const scoops=scoop?Number(scoop[1]):grams?Number(grams[1])/5:1;
 const milk=text.match(/(\d+(?:\.\d+)?)\s*ml\s*(?:hafermilch|haferdrink)/),water=text.match(/(\d+(?:\.\d+)?)\s*ml\s*wasser/);
 const oatMilkMl=milk?Number(milk[1]):100,waterMl=water?Number(water[1]):500;
 return Number.isFinite(scoops)&&scoops>0&&scoops<=10&&Number.isFinite(oatMilkMl)&&oatMilkMl>=0&&oatMilkMl<=1000&&Number.isFinite(waterMl)&&waterMl>=0&&waterMl<=2000?{scoops,grams:scoops*5,oatMilkMl,waterMl,stevia:/stevia/.test(text)}:null;
}
