# Compass Life 0.5.92.83

## Health Dashboard · Datenstand & mobile Kapazität

- Das Health-Dashboard zeigt unter „Datenstand prüfen“ die letzten auswertbaren Messtage für Schlaf, Stress und Body Battery getrennt vom Zeitpunkt des letzten lokalen Imports. So wird erkennbar, ob ein aktueller Import tatsächlich neuere Messwerte enthält.
- Die mobile Today-Kachel blendet Metabolic Capacity nicht mehr aus, wenn die letzte vollständige Nacht gestern war. Der Wert trägt nun seinen tatsächlichen Messtag; Werte älter als einen Tag bleiben ausgeblendet.
- Keine Änderung an Gesundheitsberechnungen, Importdaten, Worker oder Datenbank.

## Tests

- `node --test tests/compass-059251-context-companion.test.mjs tests/compass-059194-health-intelligence.test.mjs` — 20 Tests bestanden.
- Web-Build: siehe Build-Protokoll in diesem Paket.

## Einschränkung

Der neu sichtbare Datenstand macht eine Importlücke erkennbar, importiert aber keine Messpunkte, die im lokalen Tresor nicht gespeichert oder vom Parser nicht erkannt wurden. Falls der Dashboard-Datenstand weiterhin am 7. Dezember endet, obwohl „Letzter lokaler Import“ heute zeigt, muss die konkrete Garmin-Datei bzw. die Importvorschau untersucht werden.
