# Compass Life 0.5.92.78

Patch über 0.5.92.77 entpacken. Keine Datenmigration. Keine Änderung am Cloudflare-Worker.

- Architecture Audit unter `ARCHITECTURE_AUDIT_0.5.92.78.md` ergänzt.
- Zentraler lokaler Scheduler für die bestehende Health-Snapshot-Analyse. Deduplizierte Jobs werden bei aktiver Nutzung, unsichtbarem Tab, Cloud-Sync und Cloud-Backup zurückgestellt.
- Scheduler-Metadaten und Health-Snapshot bleiben separat AES-GCM-verschlüsselt und lokal; keine zusätzlichen Cloud-Anfragen.
- Vorhandene `refreshNow`-Pfade bei ausdrücklichen Health-Importen bleiben zeitkritisch und werden nicht durch langfristige Analysezyklen verzögert.
- Tests: Production Build erfolgreich; Release-Regressionssuite 370 Tests: 369 bestanden, 1 übersprungen (Benchmark), 0 fehlgeschlagen; Importgraph/Namensauflösung 412 Module jeweils erfolgreich. Der Build meldet bereits bekannte Vite-Hinweise zu gemischt dynamisch/statisch importierten Modulen und großen bestehenden Chunks.
