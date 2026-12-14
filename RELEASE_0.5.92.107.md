# Compass Life 0.5.92.107

- Korrigiert den Inspector im vergrößerten Arbeitstag: Ein angeklickter Aufgabenblock zeigt jetzt rechts den kompakten Ausführungs-Inspector mit Fortschritt, Checkliste und Unteraufgaben.
- Im normalen, nicht vergrößerten Arbeitstag bleibt der vollständige Objektinspektor wie bisher erhalten.
- Auf schmalen Displays erscheint der kompakte Inspector unter dem Kalender, damit Kalender und Editor bedienbar bleiben.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Tests

- Fokussierter Inspector-Test: 4 bestanden.
- `npm run build`: erfolgreich.
- `npm run check:deploy`: Importgraph und benannte Imports erfolgreich (417 Module); Worker-Syntaxprüfung erfolgreich; Release-Tests 480 bestanden, 1 übersprungen, 0 fehlgeschlagen (481 gesamt).
- Vite meldet die bekannten gemischten Static/Dynamic-Import- und Chunkgrößen-Warnungen; der Build ist erfolgreich.

## Einschränkung

- Kein manueller Browser- oder Smartphone-Test in dieser Ausführungsumgebung.
