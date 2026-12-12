# Compass Life 0.5.92.79

Patch über 0.5.92.78 entpacken. Keine Datenmigration. Keine Änderung am Cloudflare-Worker.

- Blutdruck-Verlauf mit separaten Morgen-, Abend- und zusätzlichen Tagesmessungen.
- Systolische und diastolische Verläufe bleiben in eigenen Diagrammen mit beschrifteter mmHg-Achse und sichtbaren Referenzzonen.
- Die letzten sieben Tage zeigen für Morgen und Abend jeweils Mittelwert und Min/Max über vorhandene Messsitzungen. Fehlende Messzeiten werden nicht einer Tagesphase zugeschrieben.
- Aufklappbares 14-Tage-Protokoll mit Messzeit, systolischem/diastolischem Wert und erkennbaren Sitzungsschnittmitteln. Praxiswerte und Messort-offene Werte bleiben separat abrufbar.
- Einzelmessungen und Mehrtages-Heimmittel bleiben unterscheidbar; bestehende Grenzwerte und Kategorielogik wurden nicht geändert.

Tests: Production Build erfolgreich; Importgraph/Namensauflösung 412 Module jeweils erfolgreich; Release-Suite 385 Tests: 384 bestanden, 1 übersprungen (Benchmark), 0 fehlgeschlagen. Der Build meldet bestehende Vite-Hinweise zu gemischten Imports und großen Chunks.
