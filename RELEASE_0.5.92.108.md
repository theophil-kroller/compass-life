# Compass Life 0.5.92.108

- Entfernt doppelte Empfehlungen und Gesundheitskarten aus der rechten Spalte, solange ein Aufgaben-Inspector geöffnet ist.
- Im vergrößerten Arbeitstag zeigt die rechte Spalte bei ausgewählter Aufgabe ausschließlich den kompakten Inspector. Nach dem Schließen kehren Empfehlungen und Gesundheitsinformationen zurück.
- Der normale Arbeitstag behält weiterhin den vollständigen Objektinspektor.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Tests

- Fokussierter Inspector-Test: 5 bestanden.
- `npm run build`: erfolgreich.
- `npm run check:deploy`: Importgraph und benannte Imports erfolgreich (417 Module); Worker-Syntaxprüfung erfolgreich; Release-Tests 481 bestanden, 1 übersprungen, 0 fehlgeschlagen (482 gesamt).
- Vite meldet die bekannten gemischten Static/Dynamic-Import- und Chunkgrößen-Warnungen; der Build ist erfolgreich.

## Einschränkung

- Kein manueller Browser- oder Smartphone-Test in dieser Ausführungsumgebung.
