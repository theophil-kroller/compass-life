/** Laboratory guide: reference intervals are sourced per record, never inferred from another sample. */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>Number.isFinite(v)?v.toLocaleString('de-AT',{maximumFractionDigits:6}):'—';
const norm=x=>String(x??'').toLowerCase().trim().replace(/\s+/g,' ');
const guides=[
[/^hämoglobin a1c|^hba1c/,'Langzeitblutzucker','Anteil verzuckerter Hämoglobinmoleküle; bildet die mittlere Glukose der vergangenen etwa 2–3 Monate ab.'],
[/^hämoglobin$|^hemoglobin$/,'Sauerstofftransport','Hämoglobin ist der rote Blutfarbstoff, der Sauerstoff bindet. Niedrige Werte können auf Anämie hinweisen; hohe Werte können unter anderem mit Flüssigkeitsmangel zusammenhängen.'],
[/^erythrozyten/,'Rote Blutkörperchen','Zellzahl der sauerstofftransportierenden Erythrozyten. Zusammen mit Hämoglobin und Hämatokrit betrachten.'],
[/^hämatokrit/,'Zellanteil im Blut','Anteil der roten Blutkörperchen am Blutvolumen; abhängig auch vom Flüssigkeitshaushalt.'],
[/^mcv/,'Zellgröße','Mittleres Volumen eines Erythrozyten; unterstützt die Einordnung verschiedener Anämieformen.'],
[/^mchc/,'Hämoglobinkonzentration','Mittlere Hämoglobinkonzentration in den roten Blutkörperchen.'],
[/^mch/,'Hämoglobingehalt','Mittlere Hämoglobinmenge pro rotem Blutkörperchen.'],
[/^rdw/,'Variation der Zellgröße','Beschreibt Unterschiede in der Größe roter Blutkörperchen.'],
[/^thrombozyten/,'Blutstillung','Blutplättchen tragen zur Blutstillung bei. Wiederholt niedrige oder hohe Werte sind im Verlauf und klinischen Kontext einzuordnen.'],
[/^mpv/,'Plättchengröße','Mittleres Volumen der Blutplättchen; zusammen mit deren Anzahl beurteilen.'],
[/^leukozyten/,'Immunabwehr','Gesamtzahl der weißen Blutkörperchen; kann sich unter anderem bei Infektionen, Entzündung oder Medikamenteneinfluss verändern.'],
[/^neutroph/,'Angeborene Immunabwehr','Neutrophile Granulozyten unterstützen vor allem die Abwehr bakterieller Infektionen. Relative und absolute Werte sind unterschiedliche Messgrößen.'],
[/^lymphozyten/,'Spezifische Immunabwehr','Lymphozyten umfassen unter anderem T- und B-Zellen; relative und absolute Zahlen getrennt betrachten.'],
[/^mono/,'Immunabwehr','Monozyten können sich zu Makrophagen entwickeln und unterstützen Abwehr und Gewebeabbau.'],
[/^eosinoph/,'Immunabwehr','Eosinophile können unter anderem bei allergischen Reaktionen oder Parasitenbefall ansteigen.'],
[/^basoph/,'Immunabwehr','Basophile sind an Entzündungs- und allergischen Reaktionen beteiligt.'],
[/^unreife granulo/,'Blutbildung','Unreife Vorstufen von Granulozyten im Blut; können bei gesteigerter Knochenmarkaktivität auftreten.'],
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
export function labGuide198(label){const g=guides.find(([r])=>r.test(norm(label)));return g?{category:g[1],meaning:g[2]}:null;}
export function labReference198(reference){const text=String(reference??'').trim(),number='(-?\\d+(?:[.,]\\d+)?)',read=x=>x==null?null:Number(x.replace(',','.'));let lo=null,hi=null;if(/^Chronik:/i.test(text)){lo=read(text.match(new RegExp('unten\\s+'+number,'i'))?.[1]);hi=read(text.match(new RegExp('oben\\s+'+number,'i'))?.[1]);}else if(/^Originalbefund:/i.test(text)){const x=text.replace(/^Originalbefund:\s*/i,'');const m=x.match(new RegExp('^'+number+'\\s*[–—-]\\s*'+number+'$'));if(m){lo=read(m[1]);hi=read(m[2]);}}if(lo!==null&&hi!==null&&hi<=lo)return null;return lo!==null||hi!==null?{lo,hi}:null;}
export function labRange198(r){const ref=labReference198(r.reference);if(!ref||!r.unit||!Number.isFinite(r.value))return null;const {lo,hi}=ref,v=r.value,status=lo!==null&&v<lo?'below':hi!==null&&v>hi?'above':'within';return {...ref,status};}
export function labGuideView198(label){const g=labGuide198(label);return g?`<div class="hs195-insight"><span>${esc(g.category)}</span><small>${esc(g.meaning)}</small><a href="https://medlineplus.gov/lab-tests/" target="_blank" rel="noopener noreferrer">Laborlexikon · MedlinePlus</a></div>`:'';}
export function labRangeView198(r){const x=labRange198(r);if(!x)return '<small>Kein eindeutig auswertbarer Referenzbereich mit Einheit.</small>';const {lo,hi,status}=x,v=r.value,base=lo??hi,range=lo!==null&&hi!==null?hi-lo:Math.max(Math.abs(base)*.35,0.1),a=Math.min(lo??base-range, v)-range*.3,b=Math.max(hi??base+range,v)+range*.3,pct=z=>100*(z-a)/(b-a),start=lo===null?0:pct(lo),end=hi===null?100:pct(hi);const title=status==='below'?'Unter damaliger Referenz':status==='above'?'Über damaliger Referenz':'Im damaligen Referenzbereich';return `<div class="hs198-lab-range"><strong class="hs198-lab-status ${status==='within'?'hs194-good':'hs194-attention'}">${title}</strong><div class="hs195-scale hs197-scale"><div class="hs195-scale-track"><span style="left:0;width:${start}%;background:#d47d7d"></span><span style="left:${start}%;width:${end-start}%;background:#58ae91"></span><span style="left:${end}%;width:${100-end}%;background:#d47d7d"></span><i style="left:${pct(v)}%"></i></div><div class="hs195-scale-label"><span>${lo===null?'Keine Untergrenze':fmt(lo)}</span><span>${esc(r.unit)} · Laborreferenz</span><span>${hi===null?'Keine Obergrenze':fmt(hi)}</span></div></div></div>`;}
