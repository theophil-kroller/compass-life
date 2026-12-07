/** Laboratory guide: reference intervals are sourced per record, never inferred from another sample. */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>Number.isFinite(v)?v.toLocaleString('de-AT',{maximumFractionDigits:6}):'—';
const norm=x=>String(x??'').toLowerCase().trim().replace(/\s+/g,' ');
const guides=[
[/^hämoglobin a1c|^hba1c/,'Langzeitblutzucker','Anteil verzuckerter Hämoglobinmoleküle; bildet die mittlere Glukose der vergangenen etwa 2–3 Monate ab.'],
[/^hämoglobin$|^hemoglobin$/,'Sauerstofftransport','Gemessen wird die Konzentration des sauerstoffbindenden roten Blutfarbstoffs im Blut. Hilft, eine Anämie und die Sauerstofftransportkapazität einzuschätzen. Niedrige Werte können z. B. bei Eisenmangel oder Blutverlust auftreten; erhöhte bei Flüssigkeitsmangel oder vermehrter Bildung roter Blutkörperchen.'],
[/^erythrozyten/,'Rote Blutkörperchen','Gemessen wird die Zahl roter Blutkörperchen pro Blutvolumen. Sie transportieren Sauerstoff. Abweichungen helfen, Anämien und vermehrte Zellbildung einzuordnen; Hämoglobin, Hämatokrit und Zellindizes ergänzen die Aussage.'],
[/^hämatokrit/,'Zellanteil im Blut','Gemessen wird der Volumenanteil roter Blutkörperchen am gesamten Blut. Dient der Einordnung von Anämien und erhöhter Erythrozytenmasse. Flüssigkeitsmangel kann ihn erhöhen, Flüssigkeitsüberschuss verdünnen; zusammen mit Hämoglobin und Erythrozyten beurteilen.'],
[/^mcv/,'Zellgröße','Gemessen wird die mittlere Größe roter Blutkörperchen. Kleine Zellen können z. B. bei Eisenmangel, große bei B12- oder Folatmangel auftreten. MCV hilft, Anämien zu differenzieren.'],
[/^mchc/,'Hämoglobinkonzentration','Gemessen wird die mittlere Hämoglobinkonzentration innerhalb der roten Blutkörperchen. Unterstützt zusammen mit MCV und MCH die Einordnung von Störungen der Hämoglobinbildung.'],
[/^mch/,'Hämoglobingehalt','Gemessen wird die durchschnittliche Menge Hämoglobin pro Erythrozyt. Niedrige Werte können auf eine eingeschränkte Hämoglobinbildung hinweisen; zusammen mit MCV, MCHC und Eisenstatus beurteilen.'],
[/^rdw/,'Variation der Zellgröße','Gemessen wird die Streuung der Größe roter Blutkörperchen. Ein hoher RDW zeigt unterschiedlich große Zellen und kann bei verschiedenen Mangelzuständen oder veränderter Blutbildung auftreten.'],
[/^thrombozyten/,'Blutstillung','Gemessen wird die Zahl der Blutplättchen, die bei der Blutstillung einen ersten Verschluss bilden. Niedrige Werte können mit Blutungsneigung, erhöhte mit reaktiven Veränderungen oder Störungen der Blutbildung verbunden sein.'],
[/^mpv/,'Plättchengröße','Gemessen wird die durchschnittliche Größe der Blutplättchen. Kann Hinweise auf deren Neubildung und Umsatz geben, ist allein jedoch wenig spezifisch; zusammen mit der Thrombozytenzahl beurteilen.'],
[/^leukozyten/,'Immunabwehr','Gemessen wird die Gesamtzahl weißer Blutkörperchen pro Blutvolumen. Sie hilft, Infektionen, Entzündungen oder Veränderungen der Blutbildung zu erkennen. Medikamente, körperliche Belastung und weitere Faktoren können die Zahl beeinflussen.'],
[/^neutroph/,'Angeborene Immunabwehr','Diese Zellen bekämpfen unter anderem Bakterien und Pilze. Erhöhte Zahlen können bei Infektionen, Entzündung oder akuter Belastung auftreten; deutlich erniedrigte absolute Zahlen können die Infektionsabwehr beeinträchtigen.'],
[/^lymphozyten/,'Spezifische Immunabwehr','Lymphozyten umfassen T-, B- und NK-Zellen und unterstützen spezifische Immunantworten. Veränderungen helfen unter anderem bei der Einordnung von Virusinfektionen und Immun- oder Blutbildungsstörungen.'],
[/^mono/,'Immunabwehr','Monozyten beseitigen Fremdmaterial und können sich zu Makrophagen entwickeln. Erhöhte Zahlen können unter anderem bei länger dauernder Entzündung oder in der Erholungsphase einer Infektion vorkommen.'],
[/^eosinoph/,'Immunabwehr','Eosinophile sind an der Parasitenabwehr und allergischen Entzündung beteiligt. Die Messung hilft, z. B. Allergien, Asthma, Arzneimittelreaktionen oder bestimmte Parasiteninfektionen einzuordnen. Ein niedriger Wert ist isoliert oft wenig aussagekräftig.'],
[/^basoph/,'Immunabwehr','Basophile setzen unter anderem Histamin frei. Die Messung ergänzt die Einordnung allergischer und entzündlicher Prozesse; deutliche anhaltende Erhöhungen können auch bei Blutbildungsstörungen vorkommen.'],
[/^unreife granulo/,'Blutbildung','Gemessen werden unreife Vorstufen von Granulozyten im peripheren Blut. Eine Zunahme kann auf eine gesteigerte Freisetzung aus dem Knochenmark hinweisen, etwa bei Infektion oder Entzündung.'],
[/^ferritin/,'Eisenspeicher','Speicherprotein für Eisen. Niedrige Werte sprechen häufig für erschöpfte Eisenspeicher; Entzündung kann Ferritin erhöhen.'],
[/^vit\. d|^vitamin d/,'Vitamin-D-Status','Vitamin D ist unter anderem für Kalziumhaushalt und Knochen wichtig. Die genaue Testform und Einheit bestimmen die Einordnung.'],
[/^vit\. b12|^vitamin b12/,'Blutbildung und Nerven','Vitamin B12 ist wichtig für DNA-Synthese, rote Blutkörperchen und Nervensystem.'],
[/^folsäure|^folat/,'Zellteilung','Folat unterstützt DNA-Synthese und Blutbildung.'],
[/^hdl/,'Lipidstoffwechsel','HDL-Cholesterin wird zur kardiovaskulären Risikoeinschätzung verwendet; isoliert kein vollständiger Risikomarker.'],
[/^ldl/,'Atherogene Lipide','LDL-Cholesterin ist ein wichtiger Risikofaktor für Atherosklerose. Individuelle Therapieziele hängen vom Gesamtrisiko ab.'],
[/^(gesamt)?cholesterin/,'Lipidstoffwechsel','Gesamtcholesterin umfasst Cholesterin verschiedener Lipoproteine; zusammen mit HDL, LDL und Risikoprofil bewerten.'],
[/^triglyceride/,'Fettstoffwechsel','Transportform von Fetten im Blut; abhängig unter anderem von Mahlzeiten und Stoffwechsel.'],
[/^apo.?b/,'Atherogene Partikel','Apolipoprotein B bildet die Anzahl atherogener Lipoproteinpartikel näherungsweise ab.'],
[/^lipoprotein/,'Lipidstoffwechsel','Lipoprotein(a) ist überwiegend genetisch beeinflusst; Einheit und Risikokontext beachten.'],
[/^glucose|^glukose/,'Blutzucker','Glukosekonzentration im Blut; Nüchternstatus und Zeitpunkt beeinflussen die Bewertung.'],
[/^(hs-?)?crp/,'Entzündung','C-reaktives Protein ist ein unspezifischer Entzündungsmarker; hs-CRP und Standard-CRP nicht unbesehen gleichsetzen.'],
[/^kreatinin/,'Nierenfunktion','Abbauprodukt des Kreatinstoffwechsels; beeinflusst unter anderem durch Muskelmasse. Bestandteil der eGFR-Schätzung.'],
[/^(e?gfr)/,'Nierenfiltration','Schätzung der glomerulären Filtrationsrate. Formel und normierte Körperoberfläche müssen eindeutig sein.'],
[/^harnstoff/,'Stickstoffausscheidung','Abbauprodukt des Eiweißstoffwechsels; abhängig unter anderem von Nierenfunktion, Flüssigkeit und Proteinzufuhr.'],
[/^hsre|^harnsäure/,'Möglicherweise Harnsäure','Die Abkürzung Hsre ist nicht eindeutig dokumentiert; Originalbefund prüfen. Harnsäure ist ein Purinabbauprodukt.'],
[/^alt|^gpt/,'Leberzellen','Alanin-Aminotransferase; kann bei Schädigung von Leberzellen ansteigen.'],
[/^asat|^ast|^got/,'Leber und Muskel','Aspartat-Aminotransferase kommt unter anderem in Leber und Muskeln vor.'],
[/^ggt/,'Leber und Gallenwege','Gamma-Glutamyltransferase; kann bei Leber- oder Gallenwegsveränderungen erhöht sein.'],
[/^ap$|^alp|^alkalische/,'Leber, Galle und Knochen','Alkalische Phosphatase stammt vor allem aus Leber und Knochen.'],
[/^ck$/,'Muskelstoffwechsel','Kreatinkinase kann nach intensiver Muskelbelastung und bei Muskelschädigung ansteigen.'],
[/^ldh/,'Gewebestoffwechsel','Laktatdehydrogenase kommt in vielen Geweben vor; unspezifischer Marker.'],
[/^tsh/,'Schilddrüsenregulation','Thyreoidea-stimulierendes Hormon reguliert die Schilddrüse; zusammen mit freien Schilddrüsenhormonen interpretieren.'],
[/^na$|^natrium/,'Elektrolyte','Natrium beeinflusst Flüssigkeitshaushalt sowie Nerven- und Muskelfunktion.'],
[/^k$|^kalium/,'Elektrolyte','Kalium ist wichtig für elektrische Erregbarkeit von Nerven, Muskeln und Herz.'],
[/^cl$|^chlorid/,'Elektrolyte','Chlorid trägt zum Flüssigkeits- und Säure-Basen-Haushalt bei.'],
[/^ca2|^calcium|^kalzium/,'Mineralstoffhaushalt','Kalzium ist wichtig für Knochen, Muskeln und Signalübertragung; Gesamtwert kann von Albumin abhängen.'],
[/^mg$|^magnesium/,'Mineralstoffhaushalt','Magnesium unterstützt enzymatische Prozesse und Nerven- und Muskelfunktion.'],
[/^aptt/,'Blutgerinnung','Aktivierte partielle Thromboplastinzeit: misst Teile der plasmatischen Gerinnung in Sekunden.'],
[/^pz int|^inr/,'Blutgerinnung','Bezeichnung im Archiv prüfen; INR standardisiert die Prothrombinzeit.'],
[/^pz|^quick/,'Blutgerinnung','Prothrombinzeit bzw. Quick-Wert; beschreibt Teile der plasmatischen Gerinnung.'],
[/^fibrinogen/,'Gerinnung und Entzündung','Fibrinogen ist Vorstufe von Fibrin und kann auch bei Entzündung ansteigen.'],
[/^albumin/,'Proteinstatus','Wichtiges Transportprotein im Blut; abhängig unter anderem von Leberfunktion, Entzündung und Flüssigkeitshaushalt.']
];
export function labGuide198(label){const g=guides.find(([r])=>r.test(norm(label)));if(!g)return null;const k=norm(label),d=/^(neutroph|lymphozyten|mono|eosinoph|basoph|unreife granulo)/.test(k),prefix=d?(/abs|absolut/.test(k)?'Absolute Zellzahl dieser Untergruppe pro Blutvolumen. ':/rel|%/.test(k)?'Prozentualer Anteil dieser Untergruppe an den weißen Blutkörperchen. ': 'Zellzahl bzw. Anteil dieser Untergruppe laut Befund. '):'';return {category:g[1],meaning:prefix+g[2]};}
export function labReference198(reference){const text=String(reference??'').trim(),number='(-?\\d+(?:[.,]\\d+)?)',read=x=>x==null?null:Number(x.replace(',','.'));let lo=null,hi=null;if(/^Chronik:/i.test(text)){lo=read(text.match(new RegExp('unten\\s+'+number,'i'))?.[1]);hi=read(text.match(new RegExp('oben\\s+'+number,'i'))?.[1]);}else if(/^Originalbefund:/i.test(text)){const x=text.replace(/^Originalbefund:\s*/i,'');const m=x.match(new RegExp('^'+number+'\\s*[–—-]\\s*'+number+'$'));if(m){lo=read(m[1]);hi=read(m[2]);}}if(lo!==null&&hi!==null&&hi<=lo)return null;return lo!==null||hi!==null?{lo,hi}:null;}
export function labRange198(r){const ref=labReference198(r.reference);if(!ref||!r.unit||!Number.isFinite(r.value))return null;const {lo,hi}=ref,v=r.value,status=lo!==null&&v<lo?'below':hi!==null&&v>hi?'above':'within';return {...ref,status};}
export function labGuideView198(label){const g=labGuide198(label);return g?`<div class="hs195-insight"><span>${esc(g.category)}</span><small>${esc(g.meaning)}</small><a href="https://medlineplus.gov/lab-tests/" target="_blank" rel="noopener noreferrer">Laborlexikon · MedlinePlus</a></div>`:'';}
export function labRangeView198(r){const x=labRange198(r);if(!x)return '<small>Kein eindeutig auswertbarer Referenzbereich mit Einheit.</small>';const {lo,hi,status}=x,v=r.value,base=lo??hi,range=lo!==null&&hi!==null?hi-lo:Math.max(Math.abs(base)*.35,0.1),a=Math.min(lo??base-range, v)-range*.3,b=Math.max(hi??base+range,v)+range*.3,pct=z=>100*(z-a)/(b-a),start=lo===null?0:pct(lo),end=hi===null?100:pct(hi);const title=status==='below'?'Unter damaliger Referenz':status==='above'?'Über damaliger Referenz':'Im damaligen Referenzbereich';return `<div class="hs198-lab-range"><strong class="hs198-lab-status ${status==='within'?'hs194-good':'hs194-attention'}">${title}</strong><div class="hs195-scale hs197-scale"><div class="hs195-scale-track"><span style="left:0;width:${start}%;background:#d47d7d"></span><span style="left:${start}%;width:${end-start}%;background:#58ae91"></span><span style="left:${end}%;width:${100-end}%;background:#d47d7d"></span><i style="left:${pct(v)}%"></i></div><div class="hs195-scale-label"><span>${lo===null?'Keine Untergrenze':fmt(lo)}</span><span>${esc(r.unit)} · Laborreferenz</span><span>${hi===null?'Keine Obergrenze':fmt(hi)}</span></div></div></div>`;}
