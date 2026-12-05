# Compass Life 0.5.91.89 — dynamische Lebensmitteldatenbank

## Neu
- Im entsperrten **Ernährung**-Schnellmenü direkt oben: **＋ Lebensmittel-Datenbank erweitern**. Selbst erfasste Lebensmittel erscheinen im normalen Menü, sind suchbar und werden im vorhandenen verschlüsselten `nutritionJournal.customFoods` synchronisiert.
- Manuell: Titel, Gruppe, Menge (g/ml), Protein/Kohlenhydrate/Zucker/Fett/gesättigte Fettsäuren/Ballaststoffe/Salz/kcal **je 100 g oder 100 ml**, Quelle und Schätzkennzeichnung.
- GPT-Fotoworkflow: Prompt kopieren, in ChatGPT mit Fotos von Vorderseite/Nährwerttabelle verwenden, zurückgegebenen `compass_food_v1`-JSON-Datensatz in Compass einfügen, Werte kontrollieren und explizit importieren. **Keine Fotos, Accountdaten oder Tresorschlüssel aus Compass an KI übermittelt; keine direkte Foto-/KI-API in Compass.**
- Eigene Produkte bearbeiten, aus dem Menü ausblenden; bereits gebuchte Einträge behalten für diesen Produkttyp ihren historischen Nährwert-Snapshot.
- Nach Speichern wird bei eingerichteter Cloud-Synchronisierung der Journal-Abgleich sofort angestoßen (mit der vorhandenen E2EE-Sync-Mechanik). Cloud-Bestätigung muss im Sync-Status geprüft werden.
- **Brie · natur (generischer Referenzwert)**, 30 g Standard: ca. 100 kcal, 6,24 g Protein, 8,31 g Fett. 100 g: 334 kcal, 20,8 g Protein, 27,7 g Fett; andere Werte geschätzt, kein spezielles Produktetikett. Je nach Lab-Sorte nicht zwingend vegetarisch.
- **Avocado · frisch** war bereits im Bestand (`avocado-fresh-20261115`), wird nicht doppelt angelegt.
- Kein automatischer Tagebucheintrag beim Speichern eines neuen Produktes.

## Sicherheit & Daten
- Änderungen betreffen keine Workouts, Arbeitszeiterfassung, Finanzdaten, Cloudflare-Worker, Tresorverschlüsselung oder bereits vorhandene Lebensmittel-IDs.
- Unbekannte Nährwerte bleiben unbekannt, Eingaben werden validiert (inklusive Grenzwerte und logischer Makro-Konsistenz), unbekannte JSON-Schemata werden abgelehnt.
- Lokale Speicherung ist **nicht** gleichbedeutend mit Cloud-Bestätigung. Auch nach den Änderungen bleiben zuvor gemeldete allgemeine Synchronisierungsprobleme separat zu untersuchen.

## Tests
- 10 neue Regressionstests (inkl. Brie, Avocado, Import, Mengen, Snapshot, Archivierung, Journal-Merge).
- 24/24 gezielte und verwandte Tests bestanden; 33/33 Deployment-Prüfungen bestanden; Import-Graph geprüft.
- Vite-Produktionsbuild und realer Cloud-Abgleich auf Geräten wurden nicht getestet.
