# Compass 0.5.92.132

- Ergänzt klassische Milka Alpenmilch-Schokolade als ganze Tafel mit 100 g Standardportion. Nährwerte je 100 g stammen aus den Herstellerangaben.
- Ergänzt in Insights → Ernährung → Tagesverlauf pro dokumentiertem Tag einen Umschalter „Tag nicht vollständig erfasst“. Die Markierung ist standardmäßig aus, pro Datum gespeichert und wird zwischen Geräten synchronisiert.
- Markierte Tage bleiben in der History erkennbar. Sie gehen nicht in Kalorienmittelwerte, Ernährungstrends, Coach-Zeitraummittel und daraus abgeleitete Defizit-Auswertungen ein. Einzelne dokumentierte Einträge bleiben im Tagebuch erhalten.

## Prüfung

`tests/compass-0592132-milka-incomplete-days.test.mjs` prüft Portionswerte, opt-in Markierung, Synchronisations-Merge, Sichtbarkeit und Ausschluss aus den Mittelwerten.
