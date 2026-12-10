/** Read-only projection of rolling planning. No notifications when no action is required. */
export function planningNotice49(model,{h,duration}={}){
 if(!model)return '';
 const risk=model.radar.filter(r=>['overdue','risk','tight','blocked','estimate'].includes(r.status)||r.latePlanned>0||(r.status==='uncertain'&&r.deficit>0));
 const count=model.proposals.length+model.unplaced.length;
 const messages=[];
 if(risk.length)messages.push(`${risk.length} ${risk.length===1?'Frist':'Fristen'} prüfen`);
 if(count)messages.push(`${count} ${count===1?'Arbeitsblock':'Arbeitsblöcke'} neu planen`);
 if(model.researchGap>0)messages.push(`Dissertation: ${duration(model.researchGap)} fehlen im bekannten Plan`);
 if(!messages.length)return '';
 return `<button type="button" class="wd49-notice" data-action="workday37-review-launch" title="Planungsvorschläge öffnen">${h(messages.join(' · '))} <span aria-hidden="true">›</span></button>`;
}
