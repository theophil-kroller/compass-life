# Architektur-Audit 0.5.92.92

- **Smart Import Hub:** Die vorhandenen Importbestätigungen schreiben über `mutate()` in den lokalen Tresor. Auch Health-Archive, die in Stapeln verarbeitet werden, speichern jeden erfolgreichen Stapel dauerhaft.
- **Gemeinsame Berechnung:** `persist()` stößt nach bestätigtem lokalem Schreiben die vorhandenen Health-Snapshot- und Personal-Analysis-Jobs an. Neu ergänzt ist `training-progress-292` im bereits vorhandenen `analysisScheduler278`.
- **Deduplizierung und Frische:** Der Scheduler führt gleichnamige wartende Jobs zusammen. Die Trainings-/Körperanalyse liest den aktuellen Zustand beim Ausführen, signiert die tatsächliche relevante Datenbasis und speichert nur, wenn während der Berechnung kein neuerer Zustand eingetroffen ist.
- **Persistenz:** Abgeleitete Trainings-/Körperwerte liegen als eigener AES-GCM-verschlüsselter, geräte-lokaler Vault-Datensatz vor. Sie gelangen nicht in reguläre Cloud-Backups oder Sync-Payloads. Rohdaten sind weiterhin maßgeblich.
- **Berechnungen:** Vorhandene `strengthPeriod`, `volume277`, Smart-Tape-Messpaare und `bodySnapshot195` werden wiederverwendet; es gibt keine parallele Definition von Muskelzuordnungen oder Recovery-Scores.
- **UI und Leistung:** Heute-Körpergrafiken werden weiterhin nach dem ersten Render im Leerlauf ergänzt. Analysen laufen über den bestehenden Scheduler, der sie bei aktiver Eingabe, sichtbarer Aktivität oder Cloud-Arbeit zurückstellt.
- **Server:** Keine Änderung am Cloudflare Worker, keine neuen Cloud-Anfragen.
