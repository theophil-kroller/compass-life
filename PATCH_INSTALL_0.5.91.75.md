# Compass 0.5.91.74 → 0.5.91.75

Den Patch exakt auf den Stand 0.5.91.74 im Repository-Root anwenden und vorhandene Dateien überschreiben. Anschließend Commit/Push ausführen. GitHub Pages baut die aktuelle Web-App; PWA neu laden und Buildnummer kontrollieren. Kein Cloudflare-Worker-Deploy nötig.

- Insights → Gesundheit & Körper: Aktuelle Einordnung auf fünfstufiger **nicht-medizinischer** V-Taper-Orientierungsskala; darunter bleibt die Gesamtentwicklung und der frei wählbare Zeitraum.
- Für neue Einträge: Insights → Gesundheit & Körper / Krafttraining: Journal-Abgleichstatus auf beiden Geräten ablesen und bei Bedarf den Button „Training & Messungen jetzt abgleichen“ ausführen. Nur „Cloud bestätigt“ signalisiert verifizierten Roundtrip auf diesem Gerät.
- Wenn die Messung vom 28.11. fehlt, prüfen, ob sie auf dem Gerät überhaupt im lokalen Tresor ist oder zwar importiert wurde, aber kein komplettes Schulter-/Taillenpaar bildet. Falls Daten nur auf dem Smartphone sind, sicherstellen, dass beide Geräte dieselbe verschlüsselte Geräte-Mirror-Konfiguration besitzen. Nicht durch leeren Cloud-Stand überschreiben.
- Bewahre deine verschlüsselten Tresor-Backups auf; Browserdaten nicht löschen.
