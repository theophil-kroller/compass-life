# Compass Life 0.5.91.76 – V-Taper-Etappen und erkennbarer lokaler Sync-Status

## Einordnung und sichtbarer Messverlauf

- Die bisherige fünfstufige, explizit redaktionelle V-Taper-Skala zeigt jetzt **★ die erste vollständige Messung**, alle übrigen Messungen als Punkte und den aktuellen Ratio-Wert als Markierung.
- Unterhalb der Skala erscheinen der Anfangs- und Endwert mit jeweils ihrem Messtag; der bereits vorhandene echte zeitliche Ratio-Verlauf bleibt sichtbar.
- Der technisch formulierte Aufklapper „Wie sind diese Bereiche zu verstehen?“ wurde entfernt. Stattdessen ein kurzer, konstruktiver und vorsichtig formulierter Text je Stufe (z. B. „Die erste V-Kontur entsteht“); keine Versprechen über die Wahrnehmung Dritter.
- Die Bänder sind persönliche Compass-Orientierung, **keine wissenschaftlich validierten Grenzwerte**; die Texte sagen nicht, ab welcher Ratio andere Personen einen Unterschied sicher erkennen. Die Ratio basiert auf realen Schulter- und Taillen-Umfängen, nicht aus einer Silhouette errechneten Breiten. Messwerte werden nicht verändert.

## Smart-Tape und Trainingssynchronisierung

- Der Status des verschlüsselten Journals erscheint jetzt **vor** der Körperanalyse. Er nennt den neuesten auf diesem Gerät lokal gespeicherten Messtag, die Anzahl lokaler Messtage und einen cloudbestätigten Sync-Zeitstempel oder einen konkreten Fehler. Ein Button erlaubt den unmittelbaren Abgleich.
- Neue Body-Tape-Messungen und geführte Trainingssätze lösen nach einem abgeschlossenen verschlüsselten lokalen Speichern früher einen Journal-Abgleich aus.
- Die Zusammenführung der Smart-Tape-Messungen wird zeitlich stabil und dedupliziert identische Originalmessungen auch dann, wenn dieselbe Exportdatei auf zwei Geräten mit unterschiedlichen Record-IDs importiert wurde. Verschiedene tatsächliche Messzeitpunkte bleiben getrennt, Rohdaten und bestätigte Trainingssätze erhalten.
- **Grenze:** Dies implementiert weder automatisch eine Cloud-Anmeldung noch eine neue Synchronisierung ohne vorhandenen verschlüsselten Geräteabgleich. Verschiedene lokale Dateistände 19.11. und 29.11. beweisen nicht, ob die Cloud diese neueren Daten bereits besitzt. Das muss auf beiden Geräten live überprüft werden. Bei fehlendem Sync-Schlüssel/Anmeldung zeigt die App dies explizit.

## Installation / Datenschutz

- Patch 0.5.91.75 → 0.5.91.76 im Repository-Root anwenden oder vollständige Quellen verwenden, GitHub Pages aktualisieren. Kein Worker-Deploy, keine D1- oder Tresormigration.
- Vor einem Geräteabgleich oder Wiederherstellen eine verschlüsselte Sicherung des funktionierenden Geräts erstellen. Browserdaten und Tresor nicht löschen.
- UI und Journal wurden lokal simuliert und getestet; keine echte produktive Cloud / realer Samsung-Tresor getestet.

## Prüfstatus

- 7/7 neue Funktions-/Deduplikationstests erfolgreich, zusätzlich vorherige gezielte V-Taper-Tests erfolgreich.
- Komplette Node-Suite: 2.524 Tests, 2.457 bestanden, 67 fehlgeschlagen – exakt dieselben 67 namentlichen Altfehler wie in 0.5.91.75; keine zusätzlichen Fehler.
- Importgraph 322 Module erfolgreich, Deployment-Prüfungen 33/33 erfolgreich, Syntax der veränderten JS-Dateien erfolgreich.
- Vite-Produktionsbuild nicht lokal durchgeführt: Vite-Abhängigkeit nicht installiert; die CI-Pipeline muss dies separat prüfen.
