import {WOK_ID_116,WOK_DAY_116,WOK_FOOD_116} from './food-wok-bulgur-tofu-v0592116.js';
/** Compass .40.25.12 · On-demand Rooftop menu catalog. No external requests from quick tap or Today. */
import {MENSA_SEED} from './mensa-seed-v57759402511.js';
import {mensaOffer,mergeMensaCatalog,mensaConsumed,logMensaMeal,mensaResearchReminder,mensaTodayButton} from './mensa-journal-v57759402512.js';
export {mensaOffer,mergeMensaCatalog,mensaConsumed,logMensaMeal,mensaResearchReminder,mensaTodayButton};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateOK=d=>/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const maxlen=(s,n=500)=>String(s??'').trim().slice(0,n);
const ranges=['energyKcal','protein','carbohydrates','fat','fiber','saturatedFat','sugar','salt'];
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const textArray=(xs,n=50)=>Array.isArray(xs)?xs.filter(x=>typeof x==='string').slice(0,n).map(x=>maxlen(x,200)):[];
const stableId=(date,venue='mensa-tu-graz-stremayrgasse')=>`mensa-stremayrgasse-study-${date}`;
const clamp=(n,limit=2500)=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=limit?n:null;
function normalizeRange(v,key){
 if(v==null)return null;
 if(!isObj(v))throw Error(`Nährwert ${key}: min und max benötigt.`);
 const min=clamp(v.min,key==='energyKcal'?6000:1000),max=clamp(v.max,key==='energyKcal'?6000:1000);
 if(min===null||max===null||min>max)throw Error(`Nährwert ${key}: ungültige Bandbreite.`);
 return {min,max,unit:key==='energyKcal'?'kcal':'g',confidence:['high','medium','low'].includes(v.confidence)?v.confidence:'low',not_measured:true};
}
export function normalizeMensaOffer(x){
 if(!isObj(x))throw Error('Menü muss ein JSON-Objekt sein.');
 const date=maxlen(x.menuDate||x.date,10),title=maxlen(x.title,180);
 if(!dateOK(date)||!title)throw Error('Menü braucht ein gültiges lokales Datum und einen Gerichttitel.');
 if(x.timezone&&x.timezone!=='Europe/Vienna')throw Error('Menü-Datum muss Europe/Vienna verwenden.');
 if(x.venueId&&x.venueId!=='mensa-tu-graz-stremayrgasse')throw Error('Falscher Mensa-Standort. Nur Rooftop Stremayrgasse.');
 const estimates=x.nutrientEstimates||x.estimates||{};
 if(!isObj(estimates))throw Error('nutrientEstimates muss ein Objekt sein.');
 const nutrients={};for(const key of ranges)nutrients[key]=normalizeRange(estimates[key]??null,key);
 const src=isObj(x.evidence)?x.evidence:{};
 const url=maxlen(src.sourceUrl||x.sourceUrl,1000);
 if(url&&!/^https:\/\/[^\s<>"']+$/i.test(url))throw Error('Quelllink muss eine HTTPS-Adresse sein.');
 if(x.menuStatus==='confirmed_from_published_menu'&&!url&&src.sourceType!=='user_provided_official_menu_screenshot')throw Error('Online bestätigtes Menü braucht einen prüfbaren HTTPS-Quellenlink. E-Mail-Menüs bitte als estimated_from_source markieren.');
 // A screenshot described in GPT output can be imported, but without an
 // independently verifiable URL it must not be labelled online-confirmed.
 const menuStatus=x.menuStatus==='confirmed_from_published_menu'&&!url?'estimated_from_source':x.menuStatus;
 const candidateEvidence=textArray(x.dailyDozenCandidateCategories||x.candidateDailyDozen);
 const antiAging=textArray(x.antiAgingEightCandidateTopics||x.candidateAntiAgingEight);
 const portion=clamp(x.portionGrams,3000),price=clamp(x.priceActualStudyEuro,50),standard=clamp(x.priceStandardEuro,50),listed=clamp(x.priceMenuListedEuro,50);
 return {id:stableId(date),venueId:'mensa-tu-graz-stremayrgasse',menuDate:date,timezone:'Europe/Vienna',offerId:'veggie-study',
   offerLabel:maxlen(x.offerLabel||'VEGGIE / VEGAN · STUDY TELLER',100),title,description:maxlen(x.description,1000),
   ingredientsNamedInMenu:textArray(x.ingredientsNamedInMenu||x.ingredients,50),portionGrams:portion,
   ingredientWeightsGrams:isObj(x.ingredientWeightsGrams)?Object.fromEntries(Object.entries(x.ingredientWeightsGrams).slice(0,40).filter(([_,v])=>clamp(v,2500)!==null)):null,
   priceStandardEuro:standard,priceActualStudyEuro:price,priceMenuListedEuro:listed,
   allergens:textArray(x.allergens,30),
   nutrientEstimates:{...nutrients,status:'estimated_not_measured',method:maxlen(estimates.method||'modelled_recipe_estimate',120),
    missing:textArray(estimates.missing,30),displayWarning:maxlen(estimates.displayWarning||'Nährwerte sind Schätzungen, keine bestätigten Mensa-Werte.',300),
    micronutrients:isObj(estimates.micronutrients)?estimates.micronutrients:{}},
   dailyDozenCandidateCategories:candidateEvidence,dailyDozenConfirmedServings:{},
   antiAgingEightCandidateTopics:antiAging,antiAgingEightConfirmedEvidence:{},
   evidence:{sourceType:maxlen(src.sourceType||'web_research',80),sourceUrl:url,retrievedOn:maxlen(src.retrievedOn||x.retrievedOn,30),sourceClaimsOnly:maxlen(src.sourceClaimsOnly,300)},
   menuStatus:['confirmed_from_published_menu','estimated_from_source','unverified'].includes(menuStatus)?menuStatus:'unverified',
   confidence:isObj(x.confidence)?x.confidence:{menu:url?'medium':'low',nutrientEstimate:'low'},
   updatedAt:maxlen(x.updatedAt||'',40),catalogVersion:1};
}
/** Accept normal JSON and common GPT copy/paste artifacts without
 * mutating quoted JSON data. Keep the actual parsing and schema validation
 * separate from transport cleanup. No remote call and no changes to storage.
 */
export function cleanMensaJsonInput(raw){
 const source=String(raw??'').trim();
 const fenced=source.match(/```(?:json)?\s*([\s\S]*?)```/i);
 let text=(fenced?fenced[1]:source).trim();
 // Rich-text exports may prefix each line with an HTML-encoded space and a
 // backslash line-continuation (\ + LF), as in the observed GPT export.
 text=text.replace(/\\\r?\n/g,'\n').replace(/^[ \t]*&#(?:x20|32);/gmi,' ')
  .replace(/\u00a0/g,' ').trim();
 if(!text.startsWith('{')&&!text.startsWith('[')){
  const first=Math.min(...[text.indexOf('{'),text.indexOf('[')].filter(n=>n>=0));
  if(Number.isFinite(first))text=text.slice(first);
 }
 if(!text.endsWith('}')&&!text.endsWith(']')){
  const end=Math.max(text.lastIndexOf('}'),text.lastIndexOf(']'));
  if(end>=0)text=text.slice(0,end+1);
 }
 return text;
}
export function parseMensaJSON(raw){
 if(typeof raw!=='string'||raw.length>500000)throw Error('JSON zu groß.');
 let json;const cleaned=cleanMensaJsonInput(raw);
 try{json=JSON.parse(cleaned);}
 catch{
  // Some rich-text GPT exports double-escape quotes *inside* JSON strings.
  try{json=JSON.parse(cleaned.replace(/\\\\(?=")/g,'\\'));}
  catch{throw Error('Mensa-JSON nicht lesbar. Bitte den vollständigen JSON-Block einfügen (Codeblock und kopierte Formatierung werden automatisch erkannt).');}
 }
 const rows=Array.isArray(json)?json:Array.isArray(json?.entries)?json.entries:Array.isArray(json?.menus)?json.menus:[json];
 if(!rows.length||rows.length>35)throw Error('Bitte 1 bis 35 Menüs auf einmal importieren.');
 const menus=rows.map(normalizeMensaOffer);if(new Set(menus.map(x=>x.id)).size!==menus.length)throw Error('Mehrere unterschiedliche Angebote für denselben Tag. Bitte Duplikate klären.');
 return menus;
}
export function installMensaSeed(state){
 if(state.mensaCatalog?.seedImported)return false;
 const initial=MENSA_SEED.entries.map(x=>({...normalizeMensaOffer(x),updatedAt:'2026-10-29T00:00:00.000Z'}));
 state.mensaCatalog=mergeMensaCatalog(state.mensaCatalog,{schemaVersion:1,seedImported:true,entries:initial});return true;
}
export function importMensaOffers(state,rows,at=new Date().toISOString()){
 if(!Array.isArray(rows)||!rows.length||rows.length>35)throw Error('Keine gültige Importvorschau.');
 const current=state.mensaCatalog||{schemaVersion:1,entries:[]};let added=0,updated=0,unchanged=0;
 const byId=new Map((current.entries||[]).map(x=>[x.id,x]));
 for(const raw of rows){const r=normalizeMensaOffer(raw),prev=byId.get(r.id);
   if(prev){const {updatedAt:ignoredStamp,catalogVersion:ignoredVersion,...previousData}=prev;
    const {updatedAt:ignoredNext,catalogVersion:ignoredNextVersion,...nextData}=r;
    if(JSON.stringify(previousData)===JSON.stringify(nextData)){unchanged++;continue;}updated++;
   }else{added++;}
   byId.set(r.id,{...r,updatedAt:at,catalogVersion:(prev?.catalogVersion||0)+1});
 }
 state.mensaCatalog={schemaVersion:1,seedImported:Boolean(current.seedImported),entries:[...byId.values()].sort((a,b)=>a.menuDate.localeCompare(b.menuDate))};
 return {added,updated,unchanged};
}
const viennaDay=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const daysAhead=(day,count=5)=>Array.from({length:count},(_,i)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);});
const showKcal=o=>{const k=o?.nutrientEstimates?.energyKcal;return k?`${k.min}–${k.max} kcal (geschätzt)`:'kcal noch unbekannt';};
/** Only locally saved offers; never request from the internet or infer future meals. */
export function mensaUpcomingWeeks(state,day=viennaDay(),futureWeeks=4){
 const weekday=(new Date(day+'T12:00:00Z').getUTCDay()+6)%7;
 const daysUntilEndOfThisWeek=7-weekday;
 const dates=daysAhead(day,daysUntilEndOfThisWeek+7*Math.min(4,Math.max(0,futureWeeks))).filter(d=>new Date(d+'T12:00:00Z').getUTCDay()!==0&&new Date(d+'T12:00:00Z').getUTCDay()!==6);
 const groups=new Map();
 for(const d of dates){const dt=new Date(d+'T12:00:00Z'),weekday=(dt.getUTCDay()+6)%7;dt.setUTCDate(dt.getUTCDate()-weekday);const monday=dt.toISOString().slice(0,10);
  if(!groups.has(monday))groups.set(monday,{monday,offers:[],missing:[]});const group=groups.get(monday),offer=mensaOffer(state,d);if(offer)group.offers.push(offer);else group.missing.push(d);
 }
 return [...groups.values()].map((g,i)=>({...g,label:i===0?'Diese Woche':i===1?'Nächste Woche':`Weitere Woche · ab ${g.monday.split('-').reverse().join('.')}`}));
}

/** Email import is opt-in: no mailbox access, no network, no consumption logging.
 * Menu mail is user-provided source evidence, never an independently verified URL.
 */
export function mensaEmailToPrompt(raw){
 const source=String(raw??'').trim();
 if(source.length<60||source.length>90000)throw Error('Bitte den Speiseplan-E-Mailtext einfügen (max. 90.000 Zeichen).');
 return `Du extrahierst aus dem folgenden vom Nutzer kopierten E-Mail-Speiseplan der Mensa TU Graz Stremayrgasse NUR das täglich wechselnde vegetarische Hauptgericht (normalerweise der Study-Teller). Keine Webrecherche notwendig und keine zusätzlichen Gerichte erfinden. Prüfe Werktag, Datum/Jahr, Allergenbuchstaben und den im E-Mailtext genannten Preis. Wähle nicht Suppen, Desserts, Fleisch/Fisch oder die anderen dauerhaften Angebote. Steht kein eindeutiges vegetarisches Hauptgericht im Text, lass den Tag aus und melde Unsicherheit nicht als Tatsache.\n\nSchätze unabhängig für jedes Gericht Nährwerte als min/max (kcal, Protein, Kohlenhydrate, Fett, Ballaststoffe, gesättigte Fette, Zucker, Salz) aus plausiblen Rezeptur- und Portionsannahmen; bei fehlender Grundlage null, nicht 0. Mikronährstoffe nur bei genügend Evidenz, sonst {}. Daily Dozen / Anti-Aging Eight ausschließlich Kandidaten, niemals bestätigte verzehrte Portionen. Nie automatisch als gegessen buchen.\n\nGib ausschließlich JSON im vorhandenen Compass-Mensa-Format: {"format":"compass-mensa-catalog-v1","venueId":"mensa-tu-graz-stremayrgasse","timezone":"Europe/Vienna","entries":[{"menuDate":"YYYY-MM-DD","title":"Original-Gerichttitel","description":"Originaltext","ingredientsNamedInMenu":[],"allergens":[],"priceMenuListedEuro":6.70,"priceStandardEuro":null,"priceActualStudyEuro":null,"offerId":"veggie-study","offerLabel":"Vegetarischer Hauptteller (E-Mail)","menuStatus":"estimated_from_source","evidence":{"sourceType":"email_subscription","sourceUrl":"","retrievedOn":"YYYY-MM-DD","sourceClaimsOnly":"Vom Nutzer eingefügter E-Mail-Speiseplan; keine unabhängige Internet-Verifikation"},"nutrientEstimates":{"method":"typical_recipe_estimate","energyKcal":{"min":400,"max":700,"confidence":"low"},"protein":null,"carbohydrates":null,"fat":null,"fiber":null,"saturatedFat":null,"sugar":null,"salt":null,"micronutrients":{},"missing":["Originalrezeptur","Portionsgewicht"]},"dailyDozenCandidateCategories":[],"antiAgingEightCandidateTopics":[]}]} . Beispielwerte niemals pauschal übernehmen. Falls der Listenpreis 6,70 € ist, setze nur priceMenuListedEuro auf 6.70: der tatsächliche Study-Preis ist nicht belegt. Kein sourceUrl erfinden.\n\n=== ORIGINAL E-MAIL ===\n${source}\n=== ENDE ===`;
}
export function parseMensaEmail(raw){
 const source=String(raw??'');
 if(source.length<60||source.length>90000)throw Error('Ungültiger oder zu langer E-Mailtext.');
 if(!/Stremayrgasse/i.test(source))throw Error('Nur Mensa TU Graz Stremayrgasse wird unterstützt.');
 const year=Number((source.match(/(?:Speiseplan\s*KW\s*\d{1,2}\s*(?:\/|,|\s+)?)(20\d\d)/i)||[])[1])||new Date().getFullYear();
 const re=/(Montag|Dienstag|Mittwoch|Donnerstag|Freitag),?\s+(\d{1,2})\.(\d{1,2})\./gi;
 const days=[...source.matchAll(re)],entries=[];
 for(let i=0;i<days.length;i++){
  const match=days[i],d=String(match[2]).padStart(2,'0'),m=String(match[3]).padStart(2,'0');
  const menuDate=`${year}-${m}-${d}`;
  if(!dateOK(menuDate))continue;
  const block=source.slice(match.index+match[0].length,days[i+1]?.index??source.length);
  const prices=[...block.matchAll(/€\s*(\d+[.,]\d{2})/g)];
  // The canonical vegetarian lunch follows dessert and the two daily soups.
  // Do not assume the cheapest meal when these slots cannot be identified.
  if(prices.length<4||Number(prices[0][1].replace(',','.'))>4.5||Number(prices[1][1].replace(',','.'))>4.5||Number(prices[2][1].replace(',','.'))>4.5)continue;
  const main=prices[3],opening=prices[2].index+prices[2][0].length;
  const between=block.slice(opening,main.index).replace(/\r/g,'').trim();
  const lines=between.split('\n').map(x=>x.trim()).filter(Boolean).filter(x=>!/^[(][A-Z ,]+[)]$/.test(x));
  if(!lines.length)continue;
  let chosen=lines.slice(0,2);
  if(chosen[1]&&(/^(In Zusammenarbeit|Kartoffeln,|Die Kombination|Der |Eine )/i.test(chosen[1])))chosen=chosen.slice(0,1);
  const title=chosen.join(' ').replace(/\s+/g,' ').slice(0,180);
  if(!title||/Fleisch|Schwein|Huhn|Chicken|Fisch|Lachs|Gulasch|Würstel/i.test(title))continue;
  const allergy=between.match(/\(([A-Z](?:\s*,\s*[A-Z])*)\)\s*$/);
  const allergens=allergy?allergy[1].split(/\s*,\s*/):[];
  const listed=Number(main[1].replace(',','.'));
  entries.push(normalizeMensaOffer({menuDate,title,allergens,priceMenuListedEuro:listed,priceStandardEuro:null,priceActualStudyEuro:null,
    description:between.slice(0,1000),offerLabel:'Vegetarischer Hauptteller (E-Mail)',menuStatus:'estimated_from_source',
    evidence:{sourceType:'email_subscription',sourceUrl:'',retrievedOn:new Date().toISOString().slice(0,10),sourceClaimsOnly:'Vom Nutzer eingefügter E-Mail-Plan · nicht extern überprüft'},
    nutrientEstimates:{method:'pending_gpt_recipe_estimate',missing:['Portionsgewicht','Rezeptur','Nährwerte müssen noch geschätzt werden']}}));
 }
 if(!entries.length)throw Error('Keine eindeutig erkennbaren vegetarischen Tagesgerichte. Bitte den GPT-E-Mail-Prompt verwenden und die Vorschau prüfen.');
 return entries;
}
export const MENSA_GPT_PROMPT=`Du recherchierst als präziser Menü- und Ernährungsdaten-Assistent. Suche AKTUELL im Internet das Wochenmenü des Standorts \"Mensa Rooftop\" / \"Mensa TU Graz Stremayrgasse\" in Graz (NICHT Inffeldgasse). Ermittle den veganen/vegetarischen \"Study-Teller\" für jeden veröffentlichten Werktag der laufenden und der nächsten vier Kalenderwochen (Europe/Vienna), soweit die jeweiligen Speisepläne bereits online verfügbar sind. Recherchiere ausdrücklich auch die Vorschau für NÄCHSTE WOCHE, danach weitere veröffentlichte Folgetermine. Hole ALLE jetzt veröffentlichten Menütage innerhalb dieses Zeitfensters in einem einzigen JSON-Import, auch falls nur einzelne Tage feststehen. Du darfst vergangene Menütage der laufenden Woche einschließen, wenn sie offiziell dokumentiert sind. Prüfe zuerst das aktuelle Rooftop-Wochenmenü und den ausdrücklich angebotenen Ausblick auf die nächste Woche auf offiziellen Mensa-/TU-Graz-Seiten, ersatzweise klar dokumentierte Speiseplan-Aggregatoren; für jeden Tag die korrekte Quelle und das Originaldatum prüfen. Falls die Vorschau nur Datumsfelder oder Platzhalter ohne Gericht enthält, speichere für diese Tage KEINEN Menüeintrag. Schreibe die bestätigten Original-Gerichtnamen, Angaben zu Zutaten, Allergenen und Preisen mit exakter HTTPS-Quellenadresse und Abrufdatum. Preise für Standard und Study getrennt. Erfinde keine Speisen oder Preise; fehlende Tage NICHT erfinden. Schätze für eine typische Portion Zutaten und Gramm-Mengen transparent und konservativ; Nährstoffe als Bandbreiten mit min/max für energyKcal, protein, carbohydrates, fat, fiber, saturatedFat, sugar, salt. Einheit energyKcal=kcal, übrige=g. Wenn unbekannt: null, niemals 0. Mikronährstoffe nur bei belastbarer Zutatenbasis, sonst {}. Daily Dozen und Anti-Aging Eight sind nur KANDIDATEN, keine bestätigten Tagesportionen. Nutzer hat durch einen Speiseplan nichts gegessen. Gib ausschließlich gültiges JSON zurück, kein Markdown. Schema: {"format":"compass-mensa-catalog-v1","venueId":"mensa-tu-graz-stremayrgasse","timezone":"Europe/Vienna","entries":[{"menuDate":"YYYY-MM-DD","venueId":"mensa-tu-graz-stremayrgasse","timezone":"Europe/Vienna","offerId":"veggie-study","title":"Originalmenütitel","description":"originale Beschreibung","offerLabel":"VEGGIE / VEGAN · STUDY TELLER","ingredientsNamedInMenu":[],"ingredientWeightsGrams":null,"portionGrams":null,"priceStandardEuro":null,"priceActualStudyEuro":null,"allergens":[],"menuStatus":"confirmed_from_published_menu","evidence":{"sourceType":"official_menu","sourceUrl":"https://...","retrievedOn":"YYYY-MM-DD","sourceClaimsOnly":"Originaltitel, Allergene, Preis etc."},"nutrientEstimates":{"method":"typical_recipe_estimate","energyKcal":{"min":480,"max":770,"confidence":"low"},"protein":{"min":12,"max":30,"confidence":"low"},"carbohydrates":null,"fat":null,"fiber":null,"saturatedFat":null,"sugar":null,"salt":null,"micronutrients":{},"missing":["Portionsgröße","Rezeptur"]},"dailyDozenCandidateCategories":[],"antiAgingEightCandidateTopics":[]}]} . Verwende die Zahlen im Beispielschema NICHT als Standardwerte: Schätze jedes Gericht individuell aus Zutaten und Portion. Schätze nur für Gerichte, die tatsächlich mit Quelle auffindbar sind. Prüfe, dass die Werte physikalisch plausibel sind. Ergänze jede Woche neu, keine externen Schreibzugriffe.`;
export function mensaCatalogPanel(state,{draft=null,day=viennaDay(),status='',emailText=''}={}){
 const rows=Array.isArray(state?.mensaCatalog?.entries)?state.mensaCatalog.entries:[];
 const weeks=mensaUpcomingWeeks(state,day);
 const reminder=mensaResearchReminder(state,day);
 return `<section class="mensa-panel" aria-label="Mensa Rooftop Menü-Datenbank"><header><div><small>MENSA ROOFTOP · STREMAYRGASSE · LOKAL VERSCHLÜSSELT</small><h3>Study-Teller · Menü-Datenbank</h3><p>Nur hier: Menübestand prüfen und GPT-Recherche importieren. Der Study-Teller-Button liest bereits gespeicherte Daten, ohne Suche oder Cloud-Abfrage.</p></div><span class="mensa-count">${rows.length} Tage gespeichert</span></header>
 ${status?`<p class="mensa-status">${esc(status)}</p>`:''}
 <section class="mensa-research"><h4>Deine Wok-Alternative · ${WOK_DAY_116}</h4>
 <strong>${esc(WOK_FOOD_116.title)}</strong><small>Bulgur, Karotten, Brokkoli, Erbsen, Sojasprossen und Tofu · Portion geschätzt</small>
 ${day===WOK_DAY_116?`<button type="button" class="secondary-btn" data-action="pj92-food-tap" data-id="${WOK_ID_116}">Als gegessen eintragen</button>`:'<small>Im Ernährungsliste oder über die Lebensmittelsuche als Wok auffindbar.</small>'}
 </section>
 ${reminder.needsResearch?`<p class="mensa-reminder">Für ${reminder.missing.length} der nächsten drei Werktage fehlen Menüdaten. Aktuelle und weitere verfügbare Wochen mit GPT recherchieren und importieren.</p>`:''}
 <div class="mensa-week-sections">${weeks.map(w=>`<section class="mensa-week-section"><header class="mensa-week-head"><h4>${esc(w.label)}</h4><small>${w.offers.length} Gerichte gespeichert · ${w.missing.length} Werktage ohne veröffentlichte Daten</small></header><div class="mensa-menu-list">${w.offers.map(o=>`<article><time>${esc(o.menuDate)}</time><strong>${esc(o.title)}</strong><small>${showKcal(o)} · ${o.evidence?.sourceType==='email_subscription'?'Quelle: E-Mail-Abo':o.menuStatus==='confirmed_from_published_menu'?'Online-Menüquelle geprüft':'Quelle nicht unabhängig geprüft'}</small>${o.evidence?.sourceUrl?`<a href="${esc(o.evidence.sourceUrl)}" rel="noopener noreferrer" target="_blank">Quelle</a>`:''}</article>`).join('')||'<p class="mensa-empty-week">Noch kein Speiseplan veröffentlicht oder importiert. Keine geschätzten Gerichtsnamen.</p>'}</div></section>`).join('')}</div>
 <details class="mensa-archive"><summary>Gespeicherte Menüs (${rows.length}) ansehen</summary><div class="mensa-archive-list">${rows.map(o=>`<div><time>${esc(o.menuDate)}</time><span>${esc(o.title)} · ${showKcal(o)}</span></div>`).join('')}</div></details>
 <div class="mensa-email"><h4>1 · Speiseplan-E-Mail einfügen (ohne Websuche)</h4><form id="mensa-email-form"><textarea name="emailText" rows="7" maxlength="90000" placeholder="Speiseplan KW46 · Mensa TU Graz Stremayrgasse · Montag, 09.11. …" required>${esc(emailText)}</textarea><button type="submit">E-Mail-Menüs lokal erkennen · Vorschau</button> <button type="button" data-action="mensa-email-copy-prompt">GPT-Prompt aus E-Mail kopieren · Nährwerte schätzen</button></form><small>Der E-Mail-Text wird nicht an einen Server geschickt. Nur nach expliziter Bestätigung werden erkannte Menüs gespeichert. Ohne GPT bleiben die Nährwerte unbekannt.</small></div><div class="mensa-research"><h4>Alternativ · GPT recherchiert online</h4><p>Einmal recherchieren: diese Woche, nächste Woche und weitere schon veröffentlichte Wochen (maximal fünf Kalenderwochen). Nicht veröffentlichte Gerichte bleiben offen.</p><textarea id="mensa-gpt-prompt" readonly rows="5">${esc(MENSA_GPT_PROMPT)}</textarea><button type="button" data-action="mensa-copy-prompt">GPT-Rechercheprompt kopieren</button></div>
 <div class="mensa-import"><h4>2 · JSON prüfen und importieren</h4><form id="mensa-import-form"><label for="mensa-json-input">Antwort-JSON von GPT</label><textarea name="json" id="mensa-json-input" rows="6" placeholder='{"format":"compass-mensa-catalog-v1","entries":[...]}' required></textarea><button type="submit">JSON prüfen · noch nicht speichern</button></form></div>
 ${draft?.length?`<div class="mensa-preview"><h4>Importvorschau · ${draft.length} Menüs</h4>${draft.map(o=>`<div><b>${esc(o.menuDate)}</b> · ${esc(o.title)}<small>${showKcal(o)} · ${o.evidence?.sourceType==='email_subscription'?'Quelle: E-Mail-Abonnement':o.evidence?.sourceUrl?`Quelle: ${esc(o.evidence.sourceUrl)}`:'⚠ Quellenlink fehlt'}</small></div>`).join('')}<button type="button" data-action="mensa-confirm-import">${draft.length} geprüfte Menüs importieren</button> <button type="button" data-action="mensa-cancel-import">Verwerfen</button></div>`:''}
 <p class="mensa-disclaimer">Nährwertspannen sind modellbasierte Schätzungen, keine Messwerte. Menüimport erzeugt keine konsumierten Mahlzeiten, keine Daily-Dozen-Häkchen und keine rückwirkenden Änderungen an bereits erfassten Gerichten.</p></section>`;
}
