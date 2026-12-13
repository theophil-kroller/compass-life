# Compass Life 0.5.92.96

## Bedienung und Darstellung

- Insights werden nach dem ersten Öffnen automatisch angezeigt, sobald die benötigten Module geladen sind. Der Ladehinweis enthält keine zusätzliche GTD-Erklärung.
- „Gesundheit & Körper“ öffnet direkt „Training & Performance“; Unterreiter-Markierung und gezeigter Bereich stimmen überein.
- Zeitraumfilter starten über alle Insights-Unterseiten hinweg an derselben Position.
- Trainingsvolumen-Karten lösen doppelt URL-kodierte Namen wie `Seitliche%2520Schulter` vollständig auf. Überschriften und MV/MEV/MRV-Bereiche umbrechen auf schmalen Bildschirmen; die Legende nutzt kontrastreiche Texte mit Farbfeldern.
- Die Körperentwicklung auf „Heute“ startet geöffnet und lässt sich einklappen.

## Fehlerkorrektur

- Ein nicht gespeicherter optionaler Schmerz-/Sicherheitsstatus (`safety88`) führt nicht mehr zu einem Laufzeitfehler in der Bereichsampel oder zu einem irreführenden roten Synchronisationshinweis nach dem Abhaken eines Habits.

## Grenzen

- Die Ansicht wurde automatisiert gebaut und mit Regressionstests geprüft; ein manueller Geräte-Browsercheck war in dieser Umgebung nicht verfügbar.
- Der Cloudflare Worker und gespeicherte Datenformate wurden nicht geändert.
