# Compass Life 0.5.91.88 — Patch 3 von 3

## Voraussetzungen
Nur auf den vollständigen Quellcode von Version **0.5.91.87** anwenden. ZIP am Repository-Stammverzeichnis entpacken und vorhandene Dateien ersetzen. Neue Dateien hinzufügen. Danach über den bestehenden GitHub-Pages-Workflow deployen.

## Inhalt
- Life Report: zusätzliche Ernährungsseite (erfasste Protein- und Kalorienverläufe) sowie Makronährstoff-/Ballaststoffabdeckung; Produkte ohne Nährwertangaben gelten als Datenlücke.
- Life Report: bestätigte Coach-Sätze, Trainingstage und vergleichbare Kraftprogression nach Übung/Reps.
- Life Report: Smart Tape, vollständiger V-Taper-Verlauf mit ★ Startwert und Einzelumfängen.
- Report-Quellenübersicht: Coach und Smart Tape mit sichtbarem Datenstand.
- Stützt sich auf die Jahressperre aus .86 und das Körper-&-Kraft-Radar aus .87; diese bleiben unverändert.

## Daten/Deployment
Frontend-only; weder D1-/Worker-Migration noch Änderung am verschlüsselten Tresorformat. Vorhandene Nutzerdaten werden durch diesen Patch nicht angefasst. Einen tatsächlichen Browser-/Produktionsbuild konnten die lokalen Tests nicht ersetzen.

## Prüfungen
35/35 gezielte Report-/Radar-/Jahressperren-Tests, 33/33 Deployment-Tests und Importgraph (334 Module) bestanden. Patch und Full Source wurden auf identische Dateiinhalte geprüft.
