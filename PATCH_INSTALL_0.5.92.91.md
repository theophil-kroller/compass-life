# Patch-Installation 0.5.92.91

Voraussetzung ist Compass Life **0.5.92.90**.

1. Sichere das Repository und den lokalen Datentresor.
2. Entpacke die Patch-ZIP im Repository-Root und behalte die relativen Pfade bei.
3. Prüfe und übernimm die Änderungen in dein GitHub-Repository.
4. Führe für einen lokalen Produktionsbuild `npm ci` und `npm run build` aus.

Alternativ kannst du das Full-Source-ZIP als vollständigen Quellstand verwenden. Patch und Full Source nicht gemeinsam einspielen.

Der Cloudflare Worker wurde nicht geändert. Bestehende Historie und der verschlüsselte Tresor bleiben erhalten.
