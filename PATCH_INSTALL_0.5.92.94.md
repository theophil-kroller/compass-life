# Patch-Installation 0.5.92.94

Voraussetzung ist Compass Life **0.5.92.93**.

1. Repository und lokalen Datentresor sichern.
2. ZIP im Repository-Root entpacken und relative Pfade beibehalten.
3. Änderungen ins Repository übernehmen.
4. Für einen lokalen Produktionsbuild: `npm ci` und danach `npm run build`.

Alternativ das Full-Source-ZIP als vollständigen Quellstand verwenden. Patch und Full Source nicht gemeinsam einspielen.

Der Cloudflare Worker wurde nicht geändert. Bestehende Daten bleiben unverändert.
