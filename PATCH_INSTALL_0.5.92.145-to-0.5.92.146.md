# Patch installieren

1. Den Patch im Compass-Quellverzeichnis der Version 0.5.92.145 entpacken und Dateien überschreiben lassen.
2. Im Projektverzeichnis `npm install` und danach `npm run build` ausführen.
3. Die erzeugten Dateien aus `client/dist` wie bisher bereitstellen.
4. In Compass im Smart Import Hub die Garmin-Satz-CSV-Dateien auswählen. In der Vorschau für jede nicht automatisch zugeordnete Datei den passenden gespeicherten Trainingstag wählen und anschließend den Import bestätigen.

Die ausgewählten Sätze werden gesammelt in Coach-History und Muskelkarte übernommen. Dateien ohne Zuordnung bleiben offen.
