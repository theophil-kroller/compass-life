# Patch .37 → .38
1. Repository sichern; Ausgangsversion 0.5.92.37 (mit oder ohne Versionsanzeige-Hotfix).
2. ZIP im Repository-Stammverzeichnis entpacken und enthaltene Dateien ersetzen.
3. `npm install --no-audit --no-fund`
4. `npm run check:deploy`
5. `npm run build` (GitHub Pages: VITE_BASE_PATH=/compass-life/)
6. Nach erfolgreichem Build committen und pushen. Der bestehende GitHub-Pages-Workflow übernimmt das Deployment.

Kein Worker-Deployment, keine Datenbankmigration. Die sichtbare Version wird auf 0.5.92.38 gesetzt. Die historische main.js bleibt unverändert; die aktive Full-Source-Datei wird aktualisiert.
