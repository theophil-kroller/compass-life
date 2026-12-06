# Compass Life 0.5.91.90 – Patch-Installation

Basis: unveränderter Quellstand 0.5.91.89 (Commit d3176955d9647561a7a0a6c22f35c2045a4195a7). Tresor-Backup und Cloud-Status wie gewohnt prüfen. ZIP im Repository-Root entpacken und enthaltene Dateien ersetzen; nicht einen zusätzlichen Unterordner hochladen. Alternativ vollständiges FULL_SOURCE-ZIP verwenden. Keine Datenmigration nötig.

Prüfung: `node --test tests/compass-059189-user-foods.test.mjs tests/compass-059190-micronutrients-drinks.test.mjs` und `npm run check:deploy` waren erfolgreich. Vor Produktivdeployment Vite-Build in der regulären GitHub-Actions-Umgebung ausführen. Die historische Gesamtsuite enthält 80 schon in .89 fehlschlagende Tests, keine zusätzlichen in .90.
