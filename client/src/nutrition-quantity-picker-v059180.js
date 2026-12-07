/** 0.5.91.80 – explicit counts for figs and FürstenMED, do not log until confirmed. */
export const QUANTITY_FOODS_180=Object.freeze({
 'nestelberg-dried-figs-10g-20261128':Object.freeze({title:'Nestelberg · getrocknete Feigen',unit:'Feige',plural:'Feigen',grams:10,max:100}),
 'rapunzel-bio-dried-mango-hih-brooks-piece-20261129':Object.freeze({title:'Rapunzel · getrocknete Mango',unit:'Stück',plural:'Stück',grams:6.2,max:100}),
 'banana':Object.freeze({title:'Banane',unit:'Stück',plural:'Stück',grams:120,max:20}),
 'apple':Object.freeze({title:'Apfel',unit:'Stück',plural:'Stück',grams:182,max:20}),
 'mango-fresh-20261115':Object.freeze({title:'Mango',unit:'Mango',plural:'Mangos',grams:200,max:25}),
 'mandarin-fresh-20261115':Object.freeze({title:'Mandarine',unit:'Mandarine',plural:'Mandarinen',grams:90,max:50}),
 'kiwi-green-fresh-20261115':Object.freeze({title:'Kiwi',unit:'Kiwi',plural:'Kiwis',grams:75,max:30}),
 'passion-fruit-fresh-20261115':Object.freeze({title:'Maracuja',unit:'Frucht',plural:'Früchte',grams:18,max:50}),
 'dragon-fruit-fresh-20261115':Object.freeze({title:'Drachenfrucht',unit:'Frucht',plural:'Früchte',grams:200,max:20}),
 'pomelo-fresh-20261115':Object.freeze({title:'Pomelo',unit:'Pomelo',plural:'Pomelos',grams:500,max:10}),
 'pomegranate-fresh-20261115':Object.freeze({title:'Granatapfel',unit:'Frucht',plural:'Früchte',grams:170,max:20}),
 'avocado-fresh-20261115':Object.freeze({title:'Avocado',unit:'Avocado',plural:'Avocados',grams:140,max:20}),
 'supplement-bluebonnet-one-men':Object.freeze({title:'Bluebonnet ONE for Men',unit:'Kapsel',plural:'Kapseln',max:20,reference:1}),
 'supplement-fuerstenmed':Object.freeze({title:'FürstenMED Kombinationspräparat',unit:'Kapsel',plural:'Kapseln',max:20})
});
export function quantityFood180(foodId){return QUANTITY_FOODS_180[foodId]||null;}
export function quantityAmount180(foodId,raw){
 const food=quantityFood180(foodId);if(!food)throw Error('Für dieses Lebensmittel ist keine Stückzahl-Auswahl eingerichtet.');
 const n=Number(raw);if(!Number.isSafeInteger(n)||n<1||n>food.max)throw Error(`Bitte eine ganze Anzahl zwischen 1 und ${food.max} eingeben.`);
 const mass=food.grams?Math.round(n*food.grams*100)/100:null;const count=`${n} ${n===1?food.unit:food.plural}`;return {foodId,quantity:n,amount:mass!==null?(foodId==='nestelberg-dried-figs-10g-20261128'?`${count} (${mass} g)`:`${mass} g (${count})`):count};
}
export function quantityPicker180(){
 return `<form id="pj180-qty-form" class="pj180-quantity" hidden aria-label="Stückzahl auswählen"><div class="pj180-quantity-header"><strong id="pj180-qty-title">Menge auswählen</strong><button type="button" data-action="pj180-qty-cancel" aria-label="Mengenwahl abbrechen">×</button></div><div class="pj180-quantity-row"><button type="button" data-action="pj180-qty-down" aria-label="Ein Stück weniger">−</button><label><span id="pj180-qty-unit">Stück</span><input type="number" id="pj180-qty-count" name="count" min="1" max="100" step="1" inputmode="numeric" value="1" required aria-label="Stückzahl"></label><button type="button" data-action="pj180-qty-up" aria-label="Ein Stück mehr">+</button></div><p id="pj180-qty-explain">Erst mit Erfassen speichern.</p><button type="button" data-action="pj180-qty-confirm" class="primary-btn">Menge erfassen</button></form>`;
}
