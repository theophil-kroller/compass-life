export const magnum72=Object.freeze({
 id:'magnum-double-salted-caramel-billionaire',emoji:'🍦',group:'Snacks',
 title:'Magnum Double Salted Caramel Billionaire',
 aliases:['Magnum Billionaire','Magnum Billionairwe','Magnum Billionär','Eis am Stiel','Eiscreme','Salzkaramell','Karamelleis'],
 defaultAmount:'1 Stück (71 g · 85 ml)',kcalLow:236,kcalHigh:236,
 recipeNote:'Packungsangabe je Eis (71 g / 85 ml): 987 kJ, 236 kcal, 12 g Fett, davon 8,2 g gesättigt, 28 g Kohlenhydrate, davon 21 g Zucker, 3,2 g Eiweiß, 0,25 g Salz. Ballaststoffe < 0,5 g (nicht als exakte Menge erfasst). Vier Stück je Packung.'
});
export const profile72=Object.freeze({
 name:magnum72.title,reference:{amount:71,unit:'g'},
 nutrients:{kcal:236,protein:3.2,carbs:28,sugar:21,fat:12,saturated:8.2,salt:.25},
 source:'Originaletikett Magnum Double Salted Caramel Billionaire · pro Stück (71 g)',note:magnum72.recipeNote,
 extra:{dailyDozen:[],antiAgingEight:{credited:[]}},estimatedNutrients:[]
});
export function portion72(amount){
 const text=String(amount||magnum72.defaultAmount).trim().toLowerCase().replace(',','.').replace(/^½/,'0.5');
 const match=text.match(/^(\d+(?:\.\d+)?)\s*(stück|stueck|portion(?:en)?|eis|packung(?:en)?|g|ml)(?=\s|$|\()/u);
 if(!match)return null;
 const n=Number(match[1]),unit=match[2];
 const portions=unit==='g'?n/71:unit==='ml'?n/85:unit.startsWith('packung')?4*n:n;
 return portions>0&&portions<=20?{grams:71*portions,portions}:null;
}
