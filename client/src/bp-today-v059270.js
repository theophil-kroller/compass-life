import {bpModel209} from './healthspan-cardio-v059209.js';
import {openOmron70} from './bp-dashboard-v059270.js';

const fmt=n=>n.toLocaleString('de-AT',{maximumFractionDigits:1});
function bar74(v,sys,office){
 const [lo,low,cut,high,hi]=sys?[70,90,120,office?140:135,170]:[40,60,70,office?90:85,110];
 const pos=x=>Math.max(0,Math.min(100,(x-lo)*100/(hi-lo)));
 const label=v<low?'niedrig':v<cut?'grün':v<high?'erhöht':'hoch';
 return `<span class="bp74scale"><span>${sys?'SYS':'DIA'} · ${label}</span><span class="bp74track" style="--low:${pos(low)}%;--cut:${pos(cut)}%;--high:${pos(high)}%;--point:${pos(v)}%"><i></i></span></span>`;
}
export function todayBP70(state,today){
 const clinical=(state?.healthspan191?.measurements||[]).filter(r=>r?.kind==='bp'&&r.day<=today&&Date.parse(today)-Date.parse(r.day)<14*86400000);
 if(!clinical.length)return '';
 const {latest:r,category,home,all}=bpModel209({today,clinical,span:7});
 if(!r)return '';
 const current=r.day===today;
 const stamp=(current?'Heute':r.day.split('-').reverse().join('.'))+(/^([01]\d|2[0-3]):[0-5]\d$/.test(r.measurementTime)?' · '+r.measurementTime:'');
 const urgent=current&&(r.systolic>180||r.diastolic>120);
 const indication=all.some(x=>x.day===today&&x.afibIndicator==='yes');
 const marked=all.some(x=>x.day===today&&x.irregularHeartbeat==='yes');
 const advice=[];
 if(urgent)advice.push('Sehr hoher Einzelwert. Bei Brustschmerz, Atemnot oder neurologischen Ausfällen sofort 144. Ohne Beschwerden nach mindestens einer Minute in Ruhe erneut messen. Bleibt der Wert so hoch, unverzüglich ärztlich abklären.');
 if(indication||marked)advice.push((indication?'AFib-Gerätehinweis':'Gerätehinweis auf unregelmäßigen Puls')+' heute · keine Diagnose, ärztlich abklären.');
 if(current&&r.movement==='yes')advice.push('Bewegung erkannt · in Ruhe erneut messen.');
 else if(current&&!urgent&&(r.diastolic<60||r.systolic<90))advice.push('Niedriger Einzelwert · bei Wiederholung oder Schwindel ärztlich besprechen.');
 if(category==='high')advice.push('Heimserie an oder über der Hypertonieschwelle · ärztlich besprechen.');
 else if(category==='elevated')advice.push('Heimserie im erhöhten Bereich · Verlauf beobachten.');
 else if(current&&!urgent&&!category&&r.context==='home'&&r.movement!=='yes'&&(r.systolic>=135||r.diastolic>=85))advice.push('Einzelwert an oder über der Heimschwelle · in Ruhe nachmessen.');
 if(!advice.length&&current&&openOmron70(r))advice.push('Messort für den Heimvergleich prüfen.');
 const status=category?'Heimserie Ø '+fmt(home.sys)+' / '+fmt(home.dia)+' mmHg · '+home.days+' Tage bis '+home.end.split('-').reverse().join('.'):(current?'Noch keine vollständige Heimserie':'Letzte Messung · kein heutiger Wert');
 return `<button type="button" class="bp70today" data-action="bp70-detail" data-tone="${urgent?'urgent':advice.length?'watch':'info'}"><span>Blutdruck · ${stamp}</span><strong>${r.systolic} / ${r.diastolic} mmHg${Number.isFinite(r.pulse)?' · Puls '+r.pulse:''}</strong>${bar74(r.systolic,true,r.context==='office')}${bar74(r.diastolic,false,r.context==='office')}<span>${status}</span>${advice.length?'<b>'+advice.join(' ')+'</b>':''}</button>`;
}
