# Architektur-Audit 0.5.92.95

- Health-Detailseiten verwenden weiter die bestehenden Healthspan- und Nutrition-Module; es entsteht keine neue Aggregationslogik.
- Doppelte Healthspan-Hero-Titel und wiederholte Einführungszeilen wurden aus den Detailreitern entfernt.
- Herz & Kreislauf beginnt mit den vorhandenen Blutdruck- und Interheart-Karten; der 28-Tage-Vergleich folgt darunter.
- Ernährung verwendet im Überblick eine gemeinsame Zeitraumleiste vor den Ernährungs-Unterreitern. Die vorhandenen lokal gespeicherten Ernährungsdaten und Empfehlungen bleiben Grundlage.
- Experiments zeigt direkt den Bereich Personal Health Experiments und den Planungsdialog.
- Keine Datenmigration, keine Cloud-Anfragen, keine Worker-Änderung.
