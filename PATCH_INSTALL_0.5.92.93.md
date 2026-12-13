# Patch-Installation 0.5.92.93

Voraussetzung ist Compass Life **0.5.92.92**. Der Patch ist inkrementell auf dieser Quellversion aufgebaut.

1. Repository und lokalen Datentresor sichern.
2. ZIP im Repository-Root entpacken und relative Pfade beibehalten.
3. Änderungen in das Repository übernehmen und den üblichen GitHub-Build ausführen.
4. Für einen lokalen Produktionsbuild: `npm ci` und danach `npm run build`.

Alternativ kann das Full-Source-ZIP den vollständigen Quellstand ersetzen. Patch und Full Source nicht gemeinsam einspielen.

Der Cloudflare Worker wurde nicht geändert. Bestehende Trainings-, Gesundheits- und Tresordaten bleiben erhalten.
