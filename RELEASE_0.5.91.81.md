# Compass Life 0.5.91.81 — Ehrmann High Protein Vanilla Pudding

**Basis:** 0.5.91.80; Patch direkt auf diese Version anwenden.

Neuer einzelner Lebensmittel-Menüeintrag: **Ehrmann High Protein Vanilla Pudding (200 g)** aus Milch. Etikett Nutzerfotos 30.11.2026 je 100 g: 76 kcal, 10 g Protein, 5,5 g Kohlenhydrate (davon 4 g Zucker), 1,5 g Fett (davon 1 g gesättigt), 0,12 g Salz. Ein ganzer Becher: **152 kcal, 20 g Protein**, 11 g Kohlenhydrate (8 g Zucker), 3 g Fett, 2 g gesättigte Fettsäuren, 0,24 g Salz.

Portionsauswahl `1 Becher (200 g)`, `0,5 Becher`, `2 Becher` sowie präzise Grammangaben; proportional in Kalorien- und Makronährstoffberechnung, kein automatischer Verzehreintrag. Katalogbereich Milchprodukte; Tag Proteinreich; auch Proteinbudget-Vorschlägen als Milchprodukt hinzugefügt.

Laut Etikett Laktose <0,01 g/100 g (Obergrenze, nicht 0). Ballaststoffe, Vitamine und Mineralstoffe nicht angegeben und ausdrücklich nicht als Null gespeichert. Kein Greger/Daily-Dozen-Pflanzenpunkt. Bestehende Puddings bleiben unter ihren bisherigen IDs unverändert. **Keine Vault- oder D1-Migration; kein Cloudflare-Worker-Update.**

## Installation

Patch auf 0.5.91.80 anwenden, GitHub Pages aktualisieren und sichtbare Versionsnummer kontrollieren. Keine Browserdaten oder Tresore löschen.

## Tests

Die gezielten neuen Tests prüfen die Menüeindeutigkeit, Mengen, Nährwerte, Daily Dozen und Proteinplanung. Ein echtes Deployment/Produktionsbuild ist nicht durch diese Tests ersetzt.
