# Compass Life 0.5.92.97

## Korrekturen

- Muskelgruppennamen in Trainingsdiagrammen werden nicht mehr mit JavaScript-URI-Escaping ausgegeben. Namen wie „Großer Gesäßmuskel“ und „Wadenmuskel (Gastrocnemius)“ erscheinen korrekt statt als `%DF`/`%20`-Folgen.
- Bekannte Muskelgruppen nutzen die kanonischen Bezeichnungen des Anatomie-Moduls; Legacy-Labels werden zusätzlich wiederholt dekodiert.
- Die Zeitraumleiste hat in Insights immer eine eigene, links ausgerichtete Zeile. Der Bereichstitel steht darunter und wird nicht mehr neben die Zeitwahl geschoben.

## Grenzen

- Produktionsbuild und automatisierte Regressionen sind erfolgreich. Ein manueller Browsercheck wurde in dieser Laufumgebung nicht durchgeführt.
- Cloudflare Worker und gespeicherte Datenformate wurden nicht geändert.
