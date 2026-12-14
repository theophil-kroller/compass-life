# Compass Life 0.5.92.106

- Korrigiert die Inspector-Umschaltung im Arbeitstag: Der kompakte Ausführungs-Inspector erscheint ausschließlich, wenn die Arbeitstag-Ansicht vergrößert ist.
- Im nicht vergrößerten Arbeitstag bleibt der vollständige Aufgaben-Inspector mit dem bisherigen Editor erhalten – unabhängig vom globalen Compass-Modus.
- Fortschrittsanzeige, Checklisten und Unteraufgaben des kompakten Inspectors bleiben unverändert und verwenden die vorhandenen Aufgabenaktionen.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Tests

- Fokussierter Inspector-Test: 3 bestanden.
- `npm run build`: erfolgreich.
- `npm run check:deploy`: Importgraph und benannte Imports erfolgreich (417 Module); Worker-Syntaxprüfung erfolgreich; Release-Tests 479 bestanden, 1 übersprungen, 0 fehlgeschlagen (480 gesamt).
- Vite meldet die bekannten gemischten Static/Dynamic-Import- und Chunkgrößen-Warnungen; der Build ist erfolgreich.

## Einschränkung

- Kein manueller Browser- oder Smartphone-Test in dieser Ausführungsumgebung.
