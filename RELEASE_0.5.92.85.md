# Compass Life 0.5.92.85

## Garmin Sleep Score CSV / SpO₂

- Der lokale Gesundheitsimport erkennt Garmin-Connect Sleep-Score CSV-Exporte für Tageslisten und detaillierte Tagesberichte.
- Datiertes „Pulse Ox“ wird als nächtlicher SpO₂-Mittelwert in bestehende Garmin-Nachtdaten übernommen. Der Tagesbericht kann zusätzlich „Lowest SpO2“ als Nachtminimum beisteuern.
- Überlappende Wochen-/Monatsdateien werden pro Datum zusammengeführt. Ein präziserer täglicher Wert hat Vorrang vor einem gerundeten Tagesberichtswert; vorhandene Schlafphasen und andere importierte Nachtwerte bleiben erhalten.
- Die bestehende Garmin-Gesundheitsansicht zeigt eine SpO₂-Zeitreihe und den zuletzt exportierten Mittelwert bzw. das zuletzt exportierte Minimum. Die Schlafphasenansicht bleibt auf Nächte mit echten Phasenwerten beschränkt.
- Vorschau zeigt die Anzahl der SpO₂-Mittelwerte und Minima.
- Wochenaggregate ohne SpO₂ werden erkannt, aber weder in tägliche Beobachtungen zerlegt noch als Messwerte importiert.

## Exportempfehlung

Für historischen persönlichen Vergleich monatliche Exporte mit tagesgenauen Zeilen verwenden und vom Gerätestart bis heute backfillen. In den geprüften Dateien enthält der Jahresbericht Wochenaggregate ohne SpO₂; der 4-Wochen-Bericht enthält tägliche Pulse-Ox-Mittelwerte. Tagesberichte enthalten zusätzlich Nachtminima, falls diese für den Zeitraum exportiert werden. Garmin liefert in diesen Exporten nur Nächte mit einem vorhandenen Messwert; fehlende Werte bleiben fehlend.

## Architektur und Grenzen

Die Werte werden in das bestehende lokale `healthImports.garminNights`-Modell integriert und durch vorhandene Healthspan-/Oxygenation-Auswertungen verwendet. Kein neues Cloud-Verhalten und keine Worker-Änderung. SpO₂ ist eine optische Wearable-Schätzung; Minima belegen nicht Dauer oder Ursache einer Entsättigung. Ein persönliches Band wird erst aus ausreichend vorhandenen Messnächten sinnvoll berechnet.
