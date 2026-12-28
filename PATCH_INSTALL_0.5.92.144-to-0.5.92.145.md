# Patch installieren

1. Den Patch im Compass-Quellverzeichnis der Version 0.5.92.144 entpacken und Dateien überschreiben lassen.
2. Im Projektverzeichnis `npm install` und anschließend `npm run build` ausführen.
3. Die erzeugten Dateien aus `client/dist` wie bisher bereitstellen.
4. In Compass den Browser-Cache aktualisieren. Die vier Satz-CSV-Dateien erneut im Smart Import Hub auswählen. Compass sucht die zugehörigen FIT-Einheiten automatisch in den bereits erkannten Garmin-Archiven.

Ist eine Zuordnung anhand der Aktivitäts-ID nicht möglich, prüft Compass ein eindeutiges Satzmuster. Mehrdeutige Treffer bleiben offen.
