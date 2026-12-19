/** 0.5.91.89 · User-owned, E2EE-synced food catalogue.
 * No AI/network calls. GPT label reading takes place outside Compass;
 * the user reviews and explicitly imports JSON into their local vault.
 */
const esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
import {MICRO_FIELDS_190,MICRO_PROMPT_190,nutrientMax190} from './food-nutrients-drinks-v059190.js';
export const FOOD_CATALOG_FIELDS_189=Object.freeze(['kcal','protein','carbs','sugar','fat','saturated','fiber','salt',...MICRO_FIELDS_190.map(([key])=>key)]);
const FIELDS=FOOD_CATALOG_FIELDS_189;
const GROUPS = Object.freeze(['Milchprodukte','Snacks','Obst & Nüsse','Gemüse','Mahlzeiten','Zutaten','Brot & Gebäck','Süßes','Getränke','Sport','Supplements','Eigene']);
const clean = (x, max) => String(x ?? '').trim().slice(0,max);
const number = v => typeof v === 'string' && v.trim() === '' ? null : v === null || v === undefined ? null : Number(String(v).replace(',','.'));
export const FOOD_CATALOG_SCHEMA_189 = 'compass_food_v1';
export const FOOD_CATALOG_PROMPT_189 = `Ich erweitere meine persönliche Lebensmitteldatenbank in Compass Life. Lies die von mir beigefügten Produkt-/Etikettfotos (oder meine Produktbeschreibung) und gib AUSSCHLIESSLICH ein gültiges JSON-Objekt im folgenden Schema zurück. Niemals Nährwerte erfinden. Fehlende Werte mit null kennzeichnen, nicht mit 0. Alle Nährwerte müssen sich auf 100 g bzw. 100 ml beziehen (nicht auf einen ganzen Becher, außer du rechnest korrekt um). Prüfe Portion, Einheit, kcal, Eiweiß, Fett, gesättigte Fettsäuren, Kohlenhydrate, Zucker, Ballaststoffe und Salz. Erfasse zusätzlich alle folgenden Mikronährstofffelder mit exakt diesen Einheiten: ${MICRO_PROMPT_190}. Alle Werte je 100 g/ml; unbekannte Werte null. Wenn ein Wert aus einer generischen Referenz statt dem Etikett stammt, setze estimated=true für das gesamte Profil und benenne in source die Quellen und Schätzungen. Bei gemischten Quellen gilt das Profil insgesamt als geschätzt. Verwechsle mg und µg nicht und rechne Prozent-Referenzwerte nur um, wenn der konkrete Referenzwert bekannt ist. Salz ist in g, Natrium in mg. Schätzungen nie als Etikettwerte ausgeben. Gib bei uneindeutigen Angaben keine frei erfundenen Zahlen an. Keine zusätzlichen Texte außerhalb des JSON.\n\n{"schema":"compass_food_v1","title":"Produkt / Lebensmittel","group":"Milchprodukte","defaultAmount":"30 g","unit":"g","nutrients":{"kcal":null,"protein":null,"carbs":null,"sugar":null,"fat":null,"saturated":null,"fiber":null,"salt":null${MICRO_FIELDS_190.map(([key])=>`,"${key}":null`).join('')}},"source":"Foto vom Etikett / generische Quelle","estimated":true,"aliases":[]}\n\nErlaubte Gruppen: ${GROUPS.join(', ')}. Erlaubte Einheit: g oder ml. Ich werde den JSON-Vorschlag in Compass selbst kontrollieren und importieren.\n\nProduktbeschreibung: `;
export function parseFoodCatalogJson189(text){
 const raw=clean(text,16000).replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');let data;
 try{data=JSON.parse(raw);}catch{throw Error('Kein gültiges JSON. Bitte den vollständigen GPT-Code einfügen.');}
 if(data?.schema!==FOOD_CATALOG_SCHEMA_189)throw Error('Falsches Schema. Erwartet: compass_food_v1.');
 return normalizeFood189(data);
}
export function normalizeFood189(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Lebensmittel-Datensatz fehlt.');
 const title=clean(data.title,90),group=clean(data.group||'Eigene',50),unit=clean(data.unit||'g',4),defaultAmount=clean(data.defaultAmount||`100 ${unit}`,60),source=clean(data.source||'Ohne gesicherte Quelle',250);
 if(title.length<2||title.length>90)throw Error('Lebensmittelbezeichnung fehlt.');
 if(!GROUPS.includes(group))throw Error('Unbekannte Gruppe. Bitte im Formular eine vorhandene Gruppe wählen.');
 if(!['g','ml'].includes(unit))throw Error('Die Nährwertbasis muss 100 g oder 100 ml sein.');
 if(!defaultAmount||!new RegExp(`\\d+(?:[.,]\\d+)?\\s*${unit}\\b`,'i').test(defaultAmount))throw Error(`Standardportion muss eine konkrete Menge in ${unit} enthalten (z. B. 30 ${unit}).`);
 const ref=defaultAmount.match(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*${unit}\\b`,'i'));
 const grams=ref&&Number(ref[1].replace(',','.'));
 if(!Number.isFinite(grams)||grams<=0||grams>5000)throw Error('Standardportion außerhalb des zulässigen Bereichs.');
 const nutrients={};
 for(const field of FIELDS){const n=number(data.nutrients?.[field]);if(n===null)continue;const max=nutrientMax190(field);
  if(!Number.isFinite(n)||n<0||n>max)throw Error(`Nährwert ${field} muss zwischen 0 und ${max} pro 100 ${unit} liegen.`);
  nutrients[field]=Math.round(n*10000)/10000;
 }
 if(nutrients.sugar!==undefined&&nutrients.carbs!==undefined&&nutrients.sugar>nutrients.carbs+0.5)throw Error('Zucker darf nicht höher als Kohlenhydrate sein.');
 if(nutrients.saturated!==undefined&&nutrients.fat!==undefined&&nutrients.saturated>nutrients.fat+0.5)throw Error('Gesättigte Fettsäuren dürfen nicht höher als Gesamtfett sein.');
 if(!Object.keys(nutrients).length)throw Error('Bitte mindestens einen nachprüfbaren Nährwert erfassen.');
 const aliases=Array.isArray(data.aliases)?data.aliases.filter(a=>typeof a==='string').slice(0,8).map(a=>clean(a,60)).filter(Boolean):[];
 return {title,group,emoji:clean(data.emoji||(['Milchprodukte'].includes(group)?'🧀':'🍴'),4),defaultAmount,unit,reference:{amount:100,unit},nutrients,source,estimated:data.estimated!==false,aliases,nutrientBasis:'per100',description:clean(data.description||'',500)};
}
export function foodQuantity189(food,amount){
 if(food?.nutrientBasis!=='per100')return null;
 const unit=food.reference?.unit||food.unit;
 if(!['g','ml'].includes(unit))return null;
 const s=String(amount||food.defaultAmount||'').trim();
 const m=s.match(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*${unit}\\b`,'i'));
 if(!m)return null;
 const n=Number(m[1].replace(',','.'));
 return Number.isFinite(n)&&n>0&&n<=5000?{value:n,unit,factor:n/100}:null;
}
export function saveFoodCatalog189(state,input,allFoods=[]){
 if(!state?.nutritionJournal||!Array.isArray(state.nutritionJournal.customFoods))throw Error('Tresor entsperren, bevor du Lebensmittel speicherst.');
 const cleanFood=normalizeFood189(input),id=clean(input?.id,120);const current=id?state.nutritionJournal.customFoods.find(f=>f.id===id&&!f.deleted):null;
 if(id&&!current)throw Error('Der zu bearbeitende Eintrag wurde nicht gefunden.');
 const norm=s=>String(s||'').toLocaleLowerCase('de-AT').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(allFoods.some(f=>!f.deleted&&f.id!==(current?.id||'')&&norm(f.title)===norm(cleanFood.title)))throw Error('Dieses Lebensmittel existiert bereits. Bitte den vorhandenen Eintrag verwenden oder bearbeiten.');
 const at=new Date().toISOString();
 const food={...cleanFood,id:current?.id||`custom-food:${crypto.randomUUID()}`,createdAt:current?.createdAt||at,updatedAt:at,deleted:false,kcalLow:Number.isFinite(cleanFood.nutrients.kcal)?Math.round(cleanFood.nutrients.kcal*foodQuantity189(cleanFood,cleanFood.defaultAmount).factor):null,kcalHigh:Number.isFinite(cleanFood.nutrients.kcal)?Math.round(cleanFood.nutrients.kcal*foodQuantity189(cleanFood,cleanFood.defaultAmount).factor):null};
 if(current)Object.assign(current,food);else state.nutritionJournal.customFoods.push(food);
 return food;
}
export function archiveFoodCatalog189(state,id){
 const food=state?.nutritionJournal?.customFoods?.find(f=>f.id===id&&f.nutrientBasis==='per100'&&!f.deleted);
 if(!food)throw Error('Eigenes Produkt nicht gefunden.');
 food.deleted=true;food.updatedAt=new Date().toISOString();return food;
}
export function foodFormInput189(formData){
 const nutrients={};for(const key of FIELDS){const value=formData.get(key);if(value!==null&&String(value).trim()!=='')nutrients[key]=Number(String(value).replace(',','.'));}
 return {id:formData.get('id')||'',title:formData.get('title'),group:formData.get('group'),defaultAmount:formData.get('defaultAmount'),unit:formData.get('unit'),source:formData.get('source'),estimated:formData.get('estimated')==='on',nutrients};
}
export function customFoodCatalogView189(state){
 const foods=(state?.nutritionJournal?.customFoods||[]).filter(f=>f.nutrientBasis==='per100'&&!f.deleted).slice().sort((a,b)=>a.title.localeCompare(b.title,'de-AT'));
 const numericFields=[['kcal','kcal'],['protein','Protein (g)'],['carbs','Kohlenhydrate (g)'],['sugar','Davon Zucker (g)'],['fat','Fett (g)'],['saturated','Gesättigte Fette (g)'],['fiber','Ballaststoffe (g)'],['salt','Salz (g)']];
 return `<details class="fc189-panel" id="fc189-panel"><summary>＋ Lebensmittel-Datenbank erweitern <small>· ohne Update</small></summary>
 <p class="fc189-note">Eigene Produkte erscheinen sofort im normalen Ernährungsmenü und werden im verschlüsselten Ernährungsjournal synchronisiert, sobald der Cloud-Abgleich erfolgreich ist. Eintrag ins Tagebuch erfolgt erst beim Antippen des Produkts.</p>
 <form id="fc189-manual-form" class="fc189-form"><input type="hidden" name="id" value="">
 <label>Lebensmittel / Marke<input name="title" maxlength="90" required placeholder="z. B. Brie · natur"></label>
 <div class="fc189-fields"><label>Menügruppe<select name="group">${GROUPS.map(g=>`<option value="${esc(g)}" ${g==='Milchprodukte'?'selected':''}>${esc(g)}</option>`).join('')}</select></label><label>Nährwertbasis<select name="unit"><option value="g">je 100 g</option><option value="ml">je 100 ml</option></select></label><label>Standardportion<input name="defaultAmount" value="30 g" maxlength="60" required placeholder="30 g"></label></div>
 <p class="fc189-note">Nährwerte <strong>pro 100 g bzw. 100 ml</strong>. Nicht bekannte Werte frei lassen (nicht 0 eintragen).</p>
 <div class="fc189-fields">${numericFields.map(([key,label])=>`<label>${label}<input type="number" name="${key}" min="0" max="${nutrientMax190(key)}" step="any" placeholder="unbekannt"></label>`).join('')}</div>
 <details class="fc189-micros"><summary>Vitamine, Mineralstoffe &amp; Spurenelemente (${MICRO_FIELDS_190.length} Felder)</summary><p class="fc189-note">Einheiten beachten: mg ≠ µg. Unbekannte Werte leer lassen.</p><div class="fc189-fields">${MICRO_FIELDS_190.map(([key,label,unit])=>`<label>${esc(label)} (${esc(unit)})<input type="number" name="${key}" min="0" max="${nutrientMax190(key)}" step="any" placeholder="unbekannt"></label>`).join('')}</div></details>
 <label>Quelle / Etikett / Annahme<input name="source" maxlength="250" placeholder="z. B. Nährwertetikett, Herstellerangabe, generische Schätzung"></label>
 <label class="fc189-check"><input type="checkbox" name="estimated" checked> Profil enthält Schätzwerte (auch bei gemischten Quellen)</label>
 <div class="fc189-actions"><button type="submit" class="primary-btn">Im normalen Menü speichern</button><button type="reset" class="secondary-btn" data-action="fc189-form-reset">Neue Eingabe</button><button type="button" class="secondary-btn" data-action="fc189-archive" hidden>Produkt aus Menü entfernen</button></div></form>
 <details class="fc189-gpt"><summary>✨ Etikettfoto mit ChatGPT → JSON importieren</summary><p class="fc189-note">Prompt kopieren, in ChatGPT einfügen, dort Produkt-/Etikettfotos anhängen und den JSON-Datensatz hier einfügen. Compass sendet selbst keine Fotos oder Tresordaten an ChatGPT.</p><button type="button" class="secondary-btn" data-action="fc189-prompt-copy">GPT-Auftrag kopieren</button>
 <form id="fc189-json-form"><label>GPT-JSON-Datensatz<textarea name="json" rows="6" maxlength="16000" placeholder='{"schema":"compass_food_v1","title":"Brie","group":"Milchprodukte","defaultAmount":"30 g","unit":"g","nutrients":{"kcal":334,"protein":20.8},"source":"Generische Schätzung","estimated":true}' required></textarea></label><button type="submit" class="primary-btn">Prüfen und als Produkt speichern</button></form></details>
 <details class="fc189-list"><summary>Meine zusätzlichen Produkte (${foods.length}) · bearbeiten</summary>${foods.length?`<div class="fc189-items">${foods.map(f=>`<button type="button" class="secondary-btn" data-action="fc189-edit" data-id="${esc(f.id)}">${esc(f.emoji||'🍴')} ${esc(f.title)} · ${esc(f.defaultAmount)}</button>`).join('')}</div>`:'<p class="fc189-note">Noch keine eigenen Produkte.</p>'}</details>
 <p class="fc189-note">Keine automatische Fotoerkennung in Compass ohne externe KI-Anbindung. Deine Angaben werden nicht stillschweigend als verifizierte Etikettwerte behandelt. Eine Cloud-Sicherung ist erst bestätigt, wenn der Gerätestatus „Cloud bestätigt“ anzeigt.</p></details>`;
}
export const BRIE_FOOD_189=Object.freeze({id:'brie-generic-20261205',emoji:'🧀',title:'Brie · natur (generischer Referenzwert)',group:'Milchprodukte',defaultAmount:'30 g',kcalLow:100,kcalHigh:100,recipeNote:'Generische Lebensmittelschätzung, keine Marken- oder Etikettwerte. Die Nährwerte können je nach Hersteller abweichen; bei Brie Lab-Art prüfen (nicht immer vegetarisch).'});
export const BRIE_PROFILE_189=Object.freeze({name:BRIE_FOOD_189.title,reference:{amount:100,unit:'g'},nutrients:{kcal:334,protein:20.8,carbs:0.45,sugar:0.45,fat:27.7,saturated:17.4,salt:1.6},extra:{},source:'Generische Lebensmitteldaten · nicht produktspezifisch',note:BRIE_FOOD_189.recipeNote,estimatedNutrients:['kcal','protein','carbs','sugar','fat','saturated','salt']});
