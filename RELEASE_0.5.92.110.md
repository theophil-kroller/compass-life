# Compass Life 0.5.92.110

- Offene Aufgaben bleiben in „Next Actions“ planbar, auch wenn bereits Arbeitsblöcke dafür eingeplant sind.
- Weitere Blöcke können für dieselbe Aufgabe angesetzt werden, bis die Aufgabe abgeschlossen ist.
- Aufwandsschätzungen orientieren die vorgeschlagene Blocklänge, bilden aber keine Buchungsobergrenze.
- Abgeschlossene, archivierte, zurückgestellte oder anderweitig nicht verfügbare Aufgaben bleiben ausgeschlossen.
- Vergangene Zeitfenster, Kalendertermine und bereits belegte Arbeitsblöcke bleiben geschützt.
- Behebt zusätzlich den Versionskonflikt zwischen Paketmetadaten und Hauptdatei, der den GitHub-Deploy-Check gestoppt hatte.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Prüfung

- `npm run build`: erfolgreich.
- `npm run check:deploy`: erfolgreich; 482 bestanden, 1 übersprungen, 0 fehlgeschlagen (483 gesamt).
- Planungstests: 23 bestanden, 0 fehlgeschlagen.
- ZIP-Integrität der bereitgestellten Archive geprüft.
