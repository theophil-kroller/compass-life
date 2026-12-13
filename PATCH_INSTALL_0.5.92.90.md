# Patch-Installation 0.5.92.90

Voraussetzung ist Compass Life **0.5.92.89**.

1. Sichere das Repository und den lokalen Datentresor.
2. Entpacke die Patch-ZIP im Repository-Root. Behalte die enthaltenen relativen Pfade bei.
3. Prüfe die Änderungen und lade sie anschließend in dein GitHub-Repository hoch.
4. Führe für einen lokalen Produktionsbuild `npm ci` und `npm run build` aus.

Alternativ kannst du das Full-Source-ZIP als vollständigen Quellstand verwenden. Patch und Full Source nicht gemeinsam einspielen.

Der Cloudflare Worker wurde nicht geändert. Die bestehenden historischen Daten und der verschlüsselte Tresor bleiben erhalten.
