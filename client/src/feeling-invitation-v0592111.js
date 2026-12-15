/** Optional, once per local window, using the existing feeling check-in. */
export function feelingWindow111(now,config={}){
 if(!(now instanceof Date)||!Number.isFinite(+now))return null;
 const minutes=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
 const m=now.getHours()*60+now.getMinutes();
 for(const [key,start,end] of [['morning',config.morningStart??'06:00',config.morningEnd??'11:30'],['evening',config.eveningStart??'18:00',config.eveningEnd??'23:00']]){
  const a=minutes(start),b=minutes(end);if(a===null||b===null||a===b)continue;
  // Same-day windows only. Overnight configurations are rejected in the profile.
  if(a<b&&m>=a&&m<b)return key;
 }
 return null;
}
export function feelingInviteKey111(now,config={},checkins=[]){
 const slot=feelingWindow111(now,config);if(!slot)return null;
 const day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 if((Array.isArray(checkins)?checkins:[]).some(e=>{if(!e||e.deleted)return false;const at=new Date(e.at);return Number.isFinite(+at)&&at.getFullYear()===now.getFullYear()&&at.getMonth()===now.getMonth()&&at.getDate()===now.getDate()&&feelingWindow111(at,config)===slot;}))return null;
 return 'compass.feeling-invite111.'+day+'.'+slot;
}
let active=null;
export function feelingInviteView111(state,now=new Date(),storage=globalThis.localStorage){
 if(!state)return '';
 const key=feelingInviteKey111(now,state.healthspan191?.profile?.checkinWindows111,state.feelingCheckins);
 if(!key){active=null;return '';}
 if(active!==key){try{if(storage?.getItem(key))return '';storage?.setItem(key,'shown');}catch{}active=key;}
 const morning=key.endsWith('.morning');
 return `<section class="work-card feeling-invite111"><span>${morning?'Guten Morgen – möchtest du kurz deinen Gefühlscheck-in machen?':'Bevor der Tag endet: Möchtest du noch deinen Gefühlscheck-in machen?'}</span><button type="button" class="secondary-btn" data-action="feeling-open">Check-in</button><button type="button" class="text-link" data-action="feeling-invite-dismiss111">Schließen</button></section>`;
}
export function dismissFeelingInvite111(){active=null;}
export function checkinWindows111(input){
 const keys=['morningStart','morningEnd','eveningStart','eveningEnd'],out={};
 for(const k of keys){const v=String(input[k]||'');if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw Error('Bitte gültige Check-in-Zeiten angeben.');out[k]=v;}
 if(out.morningStart>=out.morningEnd||out.eveningStart>=out.eveningEnd||out.morningEnd>out.eveningStart)throw Error('Check-in-Zeitfenster müssen getrennt sein und innerhalb eines Tages liegen.');
 return out;
}
