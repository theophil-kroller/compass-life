# Compass Life 0.5.91.80 — Proteinbudget, Mengenwahl und Trainingszählung

**Basis:** 0.5.91.79; Patch auf dieser Version anwenden.

- **Frühwarnung zum Proteinbudget:** Zeigt bei knapper werdendem kcal-Budget die noch fehlende Proteinmenge und die notwendige Proteindichte, basierend auf dem individuellen Ziel und dem konservativ geschätzten Restbudget. Unvollständige Ernährungserfassung wird als Unsicherheit gekennzeichnet.
- **„Wie komme ich zu den verbleibenden Proteinen?“:** Öffnet konkrete, bereits im Compass-Menü vorhandene proteinreiche Optionen sowie berechnete Kombinationen (kalorienbewusst, ohne Proteinpulver, rein pflanzlich). Jeweils g Protein, kcal, mögliche verbleibende Lücke und rechnerisches Restbudget. Keine automatische Mahlzeitenbuchung und keine Änderung der Zielvorgaben.
- **Stückzahlauswahl:** Getrocknete Nestelberg-Feigen und FürstenMED-Kapseln mit Eingabefeld und ±-Steuerung. Erst ausdrückliche Bestätigung speichert eine Mahlzeit beziehungsweise Kapsel-Einnahme; eine Feige entspricht ca. 10 g, die Etikett-Referenzportion für FürstenMED umfasst 4 Kapseln.
- **Trainingszählung:** Trainingstage als eindeutige Kalendertage und Trainingseinheiten getrennt ausweisen, statt die Zahlen zu vermischen. Die Anzeige hängt weiterhin von verfügbaren Trainingseinträgen und ausgewähltem Zeitraum ab.

## Installation

1. Das PATCH-ZIP **auf den GitHub-Repository-Stand 0.5.91.79** anwenden, alle enthaltenen Dateien in gleicher Ordnerstruktur überschreiben. Alternativ Full Source als vollständigen Quellstand verwenden.
2. GitHub Pages / Frontend deployen und anschließend die sichtbare Version 0.5.91.80 prüfen.
3. Ernährungsmenü öffnen: Bei knapper Proteinbilanz Frühwarnung und Schaltfläche für Proteinoptionen prüfen; Feige/FürstenMED testen. Trainingsjournal zeigt Tage und Einheiten getrennt.

**Keine Cloudflare-Worker-Migration nötig.** Bitte keine Browserdaten oder Tresordaten löschen. Die gezeigten Proteinvorschläge basieren auf Menü-Nährwerten und geschätztem Kalorienbudget; keine Zusicherung eines tatsächlichen Kaloriendefizits.

## Tests

- Gezielte neue Tests: 12 bestanden.
- Gesamttests: 2.559 total, 2.492 bestanden, 67 fehlgeschlagen (unveränderte Anzahl bereits vorhandener Fehlschläge).
- Deployment-Prüfungen: 33/33 bestanden.
- Realer Gerätebetrieb und kompletter Vite-Produktionsbuild: hier nicht durchgeführt.
