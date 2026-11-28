# Compass 0.5.91.72 → 0.5.91.73 – Patch-Installation

ZIP im GitHub-Repository-Root über 0.5.91.72 entpacken und Dateien ersetzen. Keine alten Tresor-Daten oder Browserdaten löschen.

Bei Cloud-500: **Auch den Worker neu deployen**; ein GitHub-Pages-Update allein ändert den Cloudflare-Worker nicht. Mit berechtigtem Wrangler-Zugang am besten zuerst `npm run db:remote` (Migration 0021), dann `npm run deploy:api`. Der neue Worker kann fehlende Tresor-Tabellen beim authentifizierten Backup-Start zusätzlich automatisch einrichten. Die RooBar in Compass ist nun die 40-g-Variante „Plant Protein Hazelnuts“ mit deklarierten Herstellerwerten.

Am Computer zuerst lokal verschlüsseltes Tresor-Backup herunterladen und den Cloud-Upload bis zur Erfolgsmeldung ausführen. Danach erst die automatische Wiederherstellung am Handy probieren. Ein Fehler 503 mit Phase/Beschreibung zeigt den verbliebenen Datenbankblocker genauer an; dann Cloudflare-Logs prüfen.

Vollständige Hinweise: `RELEASE_0.5.91.73.md`.
