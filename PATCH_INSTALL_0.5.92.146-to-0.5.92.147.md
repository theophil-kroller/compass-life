# Patch installieren

1. Den Patch im Compass-Quellverzeichnis der Version 0.5.92.146 entpacken und Dateien überschreiben lassen.
2. Im Projektverzeichnis `npm install` und danach `npm run build` ausführen.
3. Die erzeugten Dateien aus `client/dist` wie bisher bereitstellen.
4. Nach erfolgreichem Deployment die vier Garmin-Satz-CSV-Dateien im Smart Import Hub erneut auswählen und den Gesundheitsimport bestätigen. Compass ordnet vier eindeutige Garmin-IDs bei vier offenen Krafteinheiten chronologisch zu. Doppelte Dateien derselben Garmin-ID werden zu einer Einheit zusammengeführt.
