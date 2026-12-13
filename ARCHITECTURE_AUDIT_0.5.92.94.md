# Architektur-Audit 0.5.92.94

- Die Körpertrendkarte verwendet unverändert `bodySnapshot195` und Fitdays-Rohmessungen.
- Es wird nur die Darstellung in `trainingLifeSnapshot292` ausgetauscht: horizontale Änderungsbalken mit gemeinsamer Nulllinie und ausgeschriebenen kg-Werten.
- Vorhandene Veränderungswerte bleiben unverändert; Null- und Fehlwerte werden nicht ergänzt.
- Keine neue Berechnungslogik, kein zusätzlicher Health Score, keine Datenmigration und keine Änderung am Worker.
