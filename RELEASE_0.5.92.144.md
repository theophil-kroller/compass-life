# Compass 0.5.92.144

## Garmin Coach-Historie

Garmin-Satzexporte werden jetzt auch direkt gegen bereits gespeicherte Garmin-FIT-Krafteinheiten abgeglichen. Der Abgleich verwendet die Garmin-Aktivitäts-ID aus dem Dateinamen und aus der gespeicherten Einheit, normalisiert übliche ältere Zahlenformate und erhält den FIT-Sitzungsschlüssel beim Ergänzen der Details.

Die vier bereitgestellten Satz-CSV-Dateien wurden zusammen mit gespeicherten FIT-Sitzungen geprüft. 32 Satzzeilen werden übernommen und in der Coach-Historie den vier Trainingstagen zugeordnet. Vorhandene Coach- und FIT-Daten werden über den bestehenden Sitzungsabgleich zusammengeführt.

## Prüfung

- Gezielter Garmin-Satzexport-Testsatz: 22 bestanden
- Produktions-Build: erfolgreich
- Die vollständige historische Testsuite enthält weiterhin unabhängige, bereits bestehende Fehler außerhalb dieses Garmin-Imports.
