# Compass Life 0.5.92.110

- Offene Aufgaben bleiben in „Next Actions“ planbar, auch wenn bereits ein Arbeitsblock dafür eingeplant ist.
- Weitere Blöcke können für dieselbe Aufgabe angesetzt werden, bis die Aufgabe abgeschlossen ist.
- Aufwandsschätzungen dienen weiter als Orientierung für die vorgeschlagene Blocklänge, sind aber keine Buchungsobergrenze.
- Abgeschlossene, archivierte, zurückgestellte oder anderweitig nicht verfügbare Aufgaben bleiben von der Planung ausgeschlossen.
- Vergangene Zeitfenster, Kalendertermine und bereits belegte Arbeitsblöcke bleiben geschützt.
- Keine Datenmigration. Cloudflare Worker und Schema unverändert. Build nicht deployed.

## Prüfung

- Produktionsbuild mit `npm run build`.
- ZIP-Integrität der bereitgestellten Archive wird geprüft.
- Release-Tests wurden in diesem Build nicht ausgeführt.
