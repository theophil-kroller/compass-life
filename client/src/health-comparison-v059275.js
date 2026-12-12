const fmt=n=>n.toLocaleString('de-AT',{maximumFractionDigits:1});
export function comparison75(m){
 const end=Date.parse(m.today);
 const rows=[['hrv','Nacht-HRV','ms'],['nightHR','Nachtpuls','bpm'],['sleep','Schlaf','h'],['nightStress','Nachtstress','Pkt.'],['rhr','Ruhepuls','bpm'],['weight','Gewicht','kg']].map(([id,label,unit])=>{
  const windows=[new Map(),new Map()];
  for(const r of m.metrics?.find(x=>x.id===id)?.allRows||[]){
   const age=(end-Date.parse(r.day))/86400000;
   if(!r.deleted&&Number.isInteger(age)&&age>=1&&age<=56&&Number.isFinite(r.value))windows[age<=28?1:0].set(r.day,r.value);
  }
  const [a,b]=windows;
  const counts=a.size+' / '+b.size+' Tage';
  if(Math.min(a.size,b.size)<17)return '<li>'+label+' · '+counts+' · Daten fehlen</li>';
  const median=w=>{const s=[...w.values()].sort((x,y)=>x-y);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2};
  const x=median(a),y=median(b);
  return '<li>'+label+' <b>'+fmt(x)+' → '+fmt(y)+' '+unit+'</b> · '+counts+'</li>';
 });
 return `<details class="hs191-card"><summary>Wie verändere ich mich? · Zwei 28-Tage-Zeiträume</summary>
 <p>Früher → zuletzt, bis gestern. Median ab 17 erfassten Tagen je Zeitraum. Diese Auswahlregel dient der Datenabdeckung.</p><ul>${rows.join('')}</ul>
 <p>Sinkt die HRV und steigt zugleich der Nachtpuls? Prüfe, ob du kürzer geschlafen oder intensiver trainiert hast. Das gemeinsame Muster erklärt die Ursache noch nicht.</p>
 <details><summary>Was kann Compass zu den Hume-Themen sagen?</summary>
 <p>Herz · OMRON zeigt den Verlauf zu Hause. SCORE2 braucht unter anderem Praxisblutdruck und Blutfette.</p>
 <p>Schlaf · STOP-Bang und NoSAS schätzen das Apnoerisiko ein. Einzelne Sauerstofftiefs belegen keine chronische Hypoxie.</p>
 <p>Niere · eGFR und Albumin/Kreatinin im Urin brauchen Laborwerte. Leber · FLI schätzt die Wahrscheinlichkeit einer Verfettung ein, FIB-4 das Fibroserisiko.</p>
 <p>Altern · PhenoAge benötigt Blutwerte. Die Trends oben zeigen Veränderungen im Alltag. <a href="https://elifesciences.org/articles/73420">DunedinPACE</a> misst Alterung über DNA-Methylierung.</p></details></details>`;
}
