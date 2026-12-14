# Compass Life 0.5.92.109

- Behebt die Inbox-Schnellerfassung: Klicks auf „In Inbox erfassen“ innerhalb des Dialogs lösen nicht länger fälschlich das Schließen des Hintergrund-Overlays aus.
- Der Inbox-Eintrag wird nach dem Absenden weiterhin zuerst verschlüsselt lokal gespeichert und danach in der Inbox angezeigt; ein Cloud-Abgleich bleibt nachgelagert.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Tests

- Inbox-Capture- und Overlay-Regressionstests: 4 bestanden.
- `npm run build`: erfolgreich.
- `npm run check:deploy`: Importgraph und benannte Imports erfolgreich (417 Module); Worker-Syntaxprüfung erfolgreich; Release-Tests 482 bestanden, 1 übersprungen, 0 fehlgeschlagen (483 gesamt).
- Vite meldet die bekannten gemischten Static/Dynamic-Import- und Chunkgrößen-Warnungen; der Build ist erfolgreich.

## Einschränkung

- Kein manueller Browser- oder Smartphone-Test in dieser Ausführungsumgebung.
