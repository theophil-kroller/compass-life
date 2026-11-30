/** 0.5.91.80 – explicit counts for figs and FürstenMED, do not log until confirmed. */
export const QUANTITY_FOODS_180=Object.freeze({
 'nestelberg-dried-figs-10g-20261128':Object.freeze({title:'Nestelberg · getrocknete Feigen',unit:'Feige',plural:'Feigen',grams:10,max:100}),
 'supplement-fuerstenmed':Object.freeze({title:'FürstenMED Kombinationspräparat',unit:'Kapsel',plural:'Kapseln',max:20})
});
export function quantityFood180(foodId){return QUANTITY_FOODS_180[foodId]||null;}
export function quantityAmount180(foodId,raw){
 const food=quantityFood180(foodId);if(!food)throw Error('Für dieses Lebensmittel ist keine Stückzahl-Auswahl eingerichtet.');
 const n=Number(raw);if(!Number.isSafeInteger(n)||n<1||n>food.max)throw Error(`Bitte eine ganze Anzahl zwischen 1 und ${food.max} eingeben.`);
 return {foodId,quantity:n,amount:`${n} ${n===1?food.unit:food.plural}${food.grams?` (${n*food.grams} g)`:''}`};
}
export function quantityPicker180(){
 return `<form id="pj180-qty-form" class="pj180-quantity" hidden aria-label="Stückzahl auswählen"><div class="pj180-quantity-header"><strong id="pj180-qty-title">Menge auswählen</strong><button type="button" data-action="pj180-qty-cancel" aria-label="Mengenwahl abbrechen">×</button></div><div class="pj180-quantity-row"><button type="button" data-action="pj180-qty-down" aria-label="Ein Stück weniger">−</button><label><span id="pj180-qty-unit">Stück</span><input type="number" id="pj180-qty-count" name="count" min="1" max="100" step="1" inputmode="numeric" value="1" required aria-label="Stückzahl"></label><button type="button" data-action="pj180-qty-up" aria-label="Ein Stück mehr">+</button></div><p id="pj180-qty-explain">Erst mit Erfassen speichern.</p><button type="button" data-action="pj180-qty-confirm" class="primary-btn">Menge erfassen</button></form>`;
}
