/** Compass 0.5.91.80 – protein budget orientation, without prescriptive dieting.
 * Only logged nutrition and user-configured goals are considered; no assumption
 * that missing entries are zeros or that a target is a physiological minimum.
 */
import {proteinDay88} from './coach-integration-v0588.js';
import {proteinBudgetSolutionsMarkup180} from './protein-budget-planner-v059180.js';
import {dayEnergyStatus} from './energy-goal-v575.js';
import {nutritionFoods,nutritionKcalEstimate} from './personal-journal-v5692.js';
const dayLocal=d=>{const at=new Date(d);return `${at.getFullYear()}-${String(at.getMonth()+1).padStart(2,'0')}-${String(at.getDate()).padStart(2,'0')}`;};
const fmt=(n,d=0)=>Number(n).toLocaleString('de-AT',{minimumFractionDigits:d,maximumFractionDigits:d});
export function proteinBudgetModel180(state,{now=new Date()}={}){
 if(!state)return {level:'unavailable',reason:'Tresor gesperrt'};
 const day=dayLocal(now);
 const p=proteinDay88(state,day);
 const k=dayEnergyStatus(state,{now,foods:nutritionFoods(state),estimate:nutritionKcalEstimate});
 const gap=p.grams===null?null:Math.max(0,p.target-p.grams);
 const availableLow=k.ready&&k.settings.enabled?Math.max(0,k.target-k.high):null;
 const availableHigh=k.ready&&k.settings.enabled?Math.max(0,k.target-k.low):null;
 const caloriesLeft=availableLow;
 const density=gap!==null&&caloriesLeft>0?gap/caloriesLeft*100:null;
 const coverageUnknown=p.unknown>0||k.unknown>0;
 let level='unavailable';
 if(gap!==null&&gap<=5)level='met';
 else if(!k.ready||!k.settings.enabled||p.grams===null||k.known===0)level='unavailable';
 else if(caloriesLeft<=0&&gap>15)level='critical';
 else if(gap>25&&density>=8)level='alert';
 else if(gap>20&&density>=5.5)level='notice';
 else level='on-track';
 return {day,protein:p.grams,proteinTarget:p.target,gap,calorieTarget:k.ready&&k.settings.enabled?k.target:null,
  availableLow,availableHigh,density,level,coverageUnknown,proteinKnown:p.known,calorieKnown:k.known,
  notes:'Proteinziele sind persönliche Trainingsorientierungen; Kalorien sind Schätzwerte.'};
}
export function proteinBudgetAlert180(state,{now=new Date(),compact=false,showSolutions=false}={}){
 const m=proteinBudgetModel180(state,{now});
 if(!['alert','critical','notice'].includes(m.level))return '';
 if(compact){const missing=fmt(m.gap,1);return `<section class="pj180-protein-alert pj228-compact" role="status" aria-label="Proteinbudget-Hinweis"><strong>Protein rechtzeitig einplanen</strong><p>Noch <b>${missing} g Protein</b> bis zum persönlichen Trainingsziel.${m.availableLow===0?' Kalorienbudget rechnerisch ausgeschöpft.':''}</p><button type="button" class="pj180-solutions-trigger" data-action="pj180-protein-solutions" aria-expanded="${showSolutions}">Wie komme ich zu den verbleibenden Proteinen? ${showSolutions?'▴':'▾'}</button>${showSolutions?proteinBudgetSolutionsMarkup180(state,m):''}</section>`;}
 const remaining=m.availableLow===null?'–':fmt(m.availableLow),missing=fmt(m.gap,1);
 const title=m.level==='critical'?'Protein-Ziel bei ausgeschöpftem kcal-Budget':m.level==='alert'?'💪 Protein rechtzeitig einplanen':'💪 Protein und Kalorien im Blick';
 const content=m.level==='critical'
  ?`Dir fehlen rechnerisch noch <b>${missing} g Protein</b> bis zu deiner Trainingsorientierung, das geschätzte kcal-Budget ist bereits aufgebraucht.`
  :`Noch <b>${missing} g Protein</b> bis zu deiner Trainingsorientierung; im konservativen kcal-Budget bleiben etwa <b>${remaining} kcal</b>. Das entspricht ca. <b>${fmt(m.density,1)} g Protein pro 100 kcal</b> in den noch geplanten Speisen.`;
 return `<section class="pj180-protein-alert ${m.level==='critical'?'pj180-critical':''}" role="status" aria-label="Proteinbudget-Hinweis"><strong>${title}</strong><p>${content}</p><button type="button" class="pj180-solutions-trigger" data-action="pj180-protein-solutions" aria-expanded="${showSolutions}">Wie komme ich zu den verbleibenden Proteinen? ${showSolutions?'▴':'▾'}</button>${showSolutions?proteinBudgetSolutionsMarkup180(state,m):''}<small>${m.coverageUnknown?'Einträge ohne Nährwert können die Rechnung verändern. ':''}Protein- und Energieziele sind persönliche Orientierungen, kein medizinischer Mangelbefund und keine Aufforderung, das Defizit zu erzwingen.</small></section>`;
}
