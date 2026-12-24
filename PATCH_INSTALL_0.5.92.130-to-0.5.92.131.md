# Patch-Installation 0.5.92.130 → 0.5.92.131

1. Entpacke die Patch-ZIP in eine Kopie des vollständigen Compass-Quellordners 0.5.92.130.
2. Erlaube das Überschreiben der enthaltenen Dateien und bestätige das Zusammenführen der neuen Dateien.
3. Installiere Abhängigkeiten und prüfe den Importgraphen mit `npm install` und `npm run check`.
4. Für den kompletten Release-Testlauf verwende `npm run test:release`.

Der Patch ist für den Quellstand 0.5.92.130 erstellt. Er enthält keine Datenbankmigration und ändert keine bereits gespeicherten Ernährungseinträge.
