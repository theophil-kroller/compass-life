# Patch-Installation 0.5.92.131 → 0.5.92.132

1. Entpacke die Patch-ZIP über eine Kopie des vollständigen Compass-Quellordners 0.5.92.131.
2. Überschreibe vorhandene Dateien und füge neue Dateien hinzu.
3. Prüfe den Importgraphen mit `node scripts/check-import-graph.mjs` und die JavaScript-Importe mit `node --experimental-vm-modules scripts/check-named-imports.mjs`.
4. Führe die gezielten Prüfungen mit `node --test tests/compass-0592132-milka-incomplete-days.test.mjs` aus.

Der Patch ist für 0.5.92.131 vorgesehen. Er enthält keine Änderung an bereits gespeicherten Ernährungseinträgen. Die neue Tageskennzeichnung wird zusätzlich im Ernährungstagebuch synchronisiert.
