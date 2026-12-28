# Patch 0.5.92.136 → 0.5.92.137

Diesen Patch über den vollständigen Compass-Quellstand 0.5.92.136 entpacken und vorhandene Dateien ersetzen.

Der zuvor veröffentlichte Full-Source-Build verwendete eine eingefrorene App-Datei, die die Garmin-Satz-CSV-Erweiterung im Bridge-Code nicht ausführte. Dieser Patch integriert den Parser direkt in den tatsächlich verwendeten `health-import.js`-Pfad. Garmin-Satzdateien werden dadurch als Trainingsdetails verarbeitet statt als Fitdays-Messungen. Activity-ID-Zuordnung und Zusammenführung bereits vorhandener RIR-Werte bleiben enthalten.

Der Patch enthält außerdem den direkten Verbindungsbutton unter „Daten synchronisieren“.
