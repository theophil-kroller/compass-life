/** Lightweight mobile food search. Build only visible tiles, once per query. */
const esc113=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm113=s=>String(s??'').toLocaleLowerCase('de-AT').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim();
export function mobileFoodIndex113(foods=[],entries=[],searchText=f=>f.title){
 const counts=new Map();
 for(const e of entries){if(!e||e.deleted||!e.foodId)continue;const r=counts.get(e.foodId)||{count:0,last:0};r.count++;r.last=Math.max(r.last,Date.parse(e.at)||0);counts.set(e.foodId,r);}
 const rows=foods.filter(f=>f?.id).map((food,order)=>({food,order,text:norm113(searchText(food)),...(counts.get(food.id)||{count:0,last:0})}));
 rows.sort((a,b)=>b.count-a.count||b.last-a.last||a.order-b.order);
 return {rows,groups:[...new Set(rows.map(r=>r.food.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de-AT'))};
}
export function mobileFoodResults113(index,query='',group='',limit=24){
 const q=norm113(query),matches=index.rows.filter(r=>(!group||r.food.group===group)&&(!q||r.text.includes(q)));
 return {rows:matches.slice(0,limit),total:matches.length,query:q};
}
export function mobileFoodMarkup113(result,limit=24){
 const cards=result.rows.map(({food,count})=>`<button type="button" class="pj92-food-tile food113-tile" data-action="pj92-food-tap" data-id="${esc113(food.id)}"><span>${esc113(food.emoji||'🍴')}</span><strong>${esc113(food.title)}</strong><small>${esc113(food.defaultAmount||'')}</small>${count?`<small>${count}× erfasst</small>`:''}</button>`).join('');
 return `<p class="food113-count" role="status">${result.total} Treffer · häufigste zuerst</p><div class="food113-grid">${cards||'<p>Keine passenden Lebensmittel.</p>'}</div>${result.total>limit?'<button type="button" class="secondary-btn food113-more" data-food113-more>Weitere anzeigen</button>':''}`;
}
