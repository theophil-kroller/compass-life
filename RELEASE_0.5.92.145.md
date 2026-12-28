# Compass 0.5.92.145

## Garmin Coach-Historie

Wenn ein älterer FIT-Eintrag keine gespeicherte Garmin-Aktivitäts-ID mehr enthält, sucht Compass nun die zum CSV-Export gehörige FIT-Datei in den bereits erkannten Gesundheitsarchiven. Dafür werden die Aktivitäts-IDs aus dem vollständigen ZIP-Verzeichnis gelesen, nicht nur aus der kurzen Dateiliste für die Anzeige. Compass öffnet nur ZIPs erneut, in denen eine der angefragten Aktivitäts-IDs vorkommt.

Als zusätzlicher Rückfall bleibt ein eindeutiger Vergleich des vollständigen Satzmusters aktiv. Er verlangt mindestens drei Sätze, übereinstimmende Wiederholungen und passende bekannte Gewichte. Mehrdeutige Einheiten werden nicht automatisch zusammengeführt.

Die vier bereitgestellten Satz-CSV-Dateien wurden mit dem direkten ID-Abgleich und dem Rückfall für ältere Datensätze geprüft. Sie enthalten zusammen 32 Sätze.

## Prüfung

- Gezielter Garmin-Satzexport-Testsatz: 24 bestanden
- Produktions-Build: erfolgreich
- Die vollständige historische Testsuite ist weiterhin nicht durchgehend grün; sie meldet auch Fehler in anderen Modulen.
