/** Compass 0.5.91.80 · Read-only daily protein options from the existing, quantified food catalog.
 * No purchase, meal entry, diet-goal change or assertion of inventory. The kcal limit is
 * the conservative remainder of the user-configured, estimated calorie-deficit target.
 */
import {vtaperProteinOptions145} from './vtaper-nutrition-coach-v059144.js';
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const round=(n,d=1)=>Math.round(n*10**d)/10**d;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>Number(n).toLocaleString('de-AT',{minimumFractionDigits:d,maximumFractionDigits:d});
const isShake=p=>p.kind.startsWith('Shake');
const isPlant=p=>p.kind.includes('pflanzlich');
/** Best sum of 1 to 4 DISTINCT, catalog-defined servings, never more than once of the same product.
 * Products need a measured kcal and protein basis; even a partial scenario must fit the budget.
 */
export function proteinBudgetCombination180(options,{gap,budget,filter=()=>true}={}){
 if(!finite(gap)||gap<=0||!finite(budget)||budget<=0)return null;
 const foods=options.filter(p=>filter(p)&&finite(p.kcal)&&p.kcal>0&&finite(p.protein)&&p.protein>0&&p.kcal<=budget);
 let best=null;
 const consider=(selected,kcal,protein)=>{
  if(!selected.length)return;
  const reaches=protein+1e-9>=gap;
  // Prefer reaching the target; for unattainable cases maximize coverage first.
  const score=reaches?kcal+selected.length*24+Math.max(0,protein-gap)*0.35:
   -(protein*1e3)+kcal+selected.length*24;
  if(!best||(reaches&&!best.reaches)||(reaches===best.reaches&&score<best.score)){
   best={items:selected.slice(),kcal:round(kcal),protein:round(protein),remainingProtein:round(Math.max(0,gap-protein)),remainingKcal:round(Math.max(0,budget-kcal)),reaches,score};
  }
 };
 function visit(from,items,kcal,protein){
  consider(items,kcal,protein);
  if(items.length>=4)return;
  for(let i=from;i<foods.length;i++){
   const x=foods[i],nextKcal=kcal+x.kcal;if(nextKcal>budget+1e-7)continue;
   items.push(x);visit(i+1,items,nextKcal,protein+x.protein);items.pop();
  }
 }
 visit(0,[],0,0);
 if(!best)return null;
 const {score,...result}=best;return result;
}
export function proteinBudgetSuggestions180(state,m){
 const gap=m?.gap,budget=m?.availableLow;
 if(!finite(gap)||gap<=0||!finite(budget)||budget<=0)return {options:[],plans:[],reason:'Kein konservativ verbleibendes Kalorienbudget oder kein berechenbares Proteinziel.'};
 const options=vtaperProteinOptions145(state,{needed:gap,budget})
  .filter(p=>finite(p.kcal)&&p.kcal>0&&p.kcal<=budget&&finite(p.protein)&&p.protein>=12)
  .sort((a,b)=>b.proteinPer100Kcal-a.proteinPer100Kcal||a.kcal-b.kcal);
 const variants=[
  {id:'efficient',label:'Kalorienbewusste Kombination',filter:()=>true},
  {id:'no-shake',label:'Ohne Proteinpulver',filter:p=>!isShake(p)},
  {id:'plant',label:'Rein pflanzlich',filter:isPlant}
 ];
 const unique=new Set(),plans=[];
 for(const variant of variants){
  const combination=proteinBudgetCombination180(options,{gap,budget,filter:variant.filter});
  if(!combination)continue;
  const signature=combination.items.map(x=>x.id).sort().join('|');
  // Avoid repeated identical plans under different headings; explain if one category is impossible.
  if(unique.has(signature))continue;
  unique.add(signature);
  plans.push({...combination,id:variant.id,label:variant.label});
 }
 return {options,plans,reason:options.length?'': 'Keine bereits hinterlegte proteinreiche Standardportion passt in das verbleibende Budget.'};
}
export function proteinBudgetSolutionsMarkup180(state,m){
 const plan=proteinBudgetSuggestions180(state,m);
 const headline= m.availableLow===null?'kein ermittelbares Restbudget':`${fmt(m.availableLow)} kcal Restbudget`;
 const warning='Alle Werte sind Nährwertrechnungen aus deinem Menü, keine tatsächliche Verfügbarkeit oder Aufforderung zum Essen. Das Kalorienziel ist eine Schätzung; nicht erfasste Mahlzeiten und Produkt-/Portionsabweichungen können die Bilanz ändern.';
 return `<div class="pj180-solutions" aria-label="Proteinoptionen im Kalorienbudget"><div class="pj180-solutions-head"><strong>💪 Wie erreiche ich mein Proteinziel?</strong><button type="button" class="pj180-solutions-close" data-action="pj180-protein-close" aria-label="Vorschläge schließen">×</button></div><p>Noch <b>${fmt(m.gap,1)} g Protein</b> zum persönlichen Tagesziel · <b>${headline}</b>. Die folgenden Mengen sind Vorschläge, <strong>noch nicht gegessen oder protokolliert</strong>.</p>
 ${plan.reason?`<p class="pj180-solutions-note">${esc(plan.reason)}</p>`:''}
 ${plan.options.length?`<div class="pj180-solutions-food"><strong>Proteinreiche Einzelportionen</strong><div class="pj180-solutions-rows">${plan.options.slice(0,6).map(x=>`<div class="pj180-solutions-row"><span>${esc(x.title)}<small>${esc(x.amount)} · ${esc(x.kind)}${x.estimatedProtein||x.estimatedKcal?' · Nährwerte teils geschätzt':''}</small></span><b>${fmt(x.protein,1)} g</b><small>${fmt(x.kcal)} kcal</small></div>`).join('')}</div></div>`:''}
 ${plan.plans.length?`<div class="pj180-solutions-combos"><strong>Passende Kombinationen aus dem Menü</strong>${plan.plans.map(p=>`<div class="pj180-solutions-combo"><strong>${esc(p.label)}</strong><p>${p.items.map(x=>`${esc(x.amount)} ${esc(x.title)}`).join(' + ')}</p><div class="pj180-solutions-total"><b>${fmt(p.protein,1)} g Protein</b><span>${fmt(p.kcal)} kcal</span><span>${p.reaches?'Proteinziel rechnerisch erreichbar':`Noch ${fmt(p.remainingProtein,1)} g offen`}</span><span>${fmt(p.remainingKcal)} kcal Budget übrig</span></div></div>`).join('')}</div>`:''}
 <small>${warning}</small></div>`;
}
