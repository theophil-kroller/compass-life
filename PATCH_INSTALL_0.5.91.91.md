# Patch 0.5.91.91 installieren

1. Basis muss 0.5.91.90 sein (GitHub Commit e2cc54589018e7f389541fd82d086299ea336eb1). Vorher Tresor-Backup und Cloud-Status wie gewohnt prüfen.
2. Patch-ZIP im bestehenden Repository-Root entpacken und enthaltene Dateien ersetzen; keinen zusätzlichen Unterordner anlegen. Alternativ FULL_SOURCE-ZIP für den vollständigen Quellstand verwenden. Keine Dateien löschen, keine Datenbankmigration und keinen Worker neu konfigurieren.
3. `node --test tests/compass-059191-healthspan.test.mjs` und `npm run check:deploy` ausführen. In regulärer Umgebung mit npm-Abhängigkeiten `npm run build` bzw. GitHub Actions ausführen. Nicht bei fehlgeschlagenem Build deployen.
4. Nach Deployment und PWA-Aktualisierung sichtbare Version 0.5.91.91 prüfen. Insights → Gesundheit & Körper → Healthspan öffnen; Datenaktualität, Zeitfenster und Profil-/Labor-/Blutdruckspeicherung nach erneutem Entsperren prüfen. Für Praxistest nur eigene echte Werte eingeben oder Testtresor nutzen.
5. Klinische Einträge bleiben in lokalem verschlüsseltem Tresor; kein eigener Live-Sync zwischen Geräten in dieser Version. Bestehende verschlüsselte Backup-Mechanik bleibt unverändert. Kein medizinisches Warnsystem.
