# Compass Life 0.5.91.89 — Patch-Anleitung

**Voraussetzung:** Unveränderter vollständiger Quellstand **0.5.91.88**.

1. Vor dem Update einen Backup-Snapshot des privaten Tresors sicher erstellen und eine Cloud-Synchronisierung bestätigen lassen.
2. ZIP `Compass_Life_0.5.91.89_PATCH_FROM_0.5.91.88.zip` im Root des Repositories entpacken; alle enthaltenen Dateien mit gleicher Pfadangabe ersetzen.
3. GitHub-Deployment/Pages wie gewohnt anstoßen.
4. In Compass den Tresor entsperren, **Ernährung → ＋ Lebensmittel-Datenbank erweitern** öffnen, Eingabe oder GPT-JSON-Import ausprobieren.
5. Nach dem Speichern ist das Produkt im normalen Ernährungskatalog verfügbar. Der Journal-Sync wird bei bestehender Anmeldung automatisch angestoßen; Cloud-Bestätigung im Geräteabgleich prüfen.

**Alternative:** Das vollständige Archiv `Compass_Life_0.5.91.89_FULL_SOURCE.zip` enthält alle bisherigen Updates.

**Wichtig:** Keine Änderungen am Cloudflare-Worker. Kein direktes Etikettfoto-Uploadsystem in Compass; Bilder werden freiwillig und unabhängig in ChatGPT hochgeladen. Die Funktion ersetzt keine sichere regelmäßige Datensicherung.
