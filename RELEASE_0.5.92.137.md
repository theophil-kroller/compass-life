# Compass 0.5.92.137

- Garmin-Einzelaktivitäts-CSVs werden direkt vom aktiven Health-Importer verarbeitet und erscheinen nicht mehr im Fitdays-Waagenimport.
- Satzdetails werden über Activity-ID dem Garmin-Training zugeordnet und im Vault gespeichert.
- Bereits vorhandene RIR-Angaben aus Compass Coach bleiben bei ergänzenden Garmin-Imports erhalten.
- Der Smart Import Hub erkennt `activity_<ID>.csv` automatisch als Garmin-Krafttraining.
- Bei fehlender Verbindung führt ein Button direkt zu den Systemeinstellungen.

Validierung: Deployment-Prüfungen und Vite-Produktionsbuild bestanden.
