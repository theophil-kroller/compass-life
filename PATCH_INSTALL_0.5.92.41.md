# Patch 0.5.92.40 → 0.5.92.41

1. Vorhandenes Repository auf .40 sichern bzw. Änderungen committen.
2. ZIP in das Repository-Hauptverzeichnis entpacken; Pfade erhalten und bestehende Dateien ersetzen. Keine Dateien löschen.
3. Änderungen auf GitHub hochladen bzw. committen und pushen. Der bestehende Pages-Workflow führt die Release-Prüfung und den Vite-Build aus.
4. Nach erfolgreichem Deployment App neu laden und Versionsanzeige .41 prüfen.

Kein Worker-Deployment für diesen Patch erforderlich, sofern .40 vollständig installiert ist. Keine Datenbankmigration. Der lokale Vite-Build konnte mangels installierbarer Abhängigkeiten nicht ausgeführt werden. Siehe RELEASE_0.5.92.41.md und TESTRESULTS_0.5.92.41.txt.
