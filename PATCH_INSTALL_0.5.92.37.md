# Patch .36 → .37

1. Repository sichern und sicherstellen, dass der Ausgangsstand 0.5.92.36 ist.
2. ZIP im Repository-Stammverzeichnis entpacken und die enthaltenen Dateien ersetzen.
3. `npm install --no-audit --no-fund`
4. `npm run check:deploy`
5. `npm run build` (GitHub Pages: VITE_BASE_PATH=/compass-life/)
6. Erst nach erfolgreichem Build committen und pushen; bestehender GitHub-Pages-Workflow übernimmt Deployment.

Kein Worker-Deployment und keine Datenbankmigration nötig. Der Patch enthält die tatsächliche aktive Full-Source-Datei `client/src/main-full-v57759402510.js`; die historische `main.js` wird bewusst nicht geändert.
