# Compass Life 0.5.91.83 — beide Kurzhantelsets aktiv

## Fehlerbehebung

- Beide vom Nutzer bestätigten 28-kg-Scheibensets sind als insgesamt 56 kg Scheiben erfasst: acht Scheiben je Gewichtsklasse 1 / 1,5 / 2 / 2,5 kg.
- **12 auf 13 kg je Hantel** ist zulässig. Eine symmetrische Belegung pro Hantel: **je Seite 2 × 2,5 kg + 1 × 1,5 kg**; die Bestandsprüfung berücksichtigt beide Hanteln.
- Frühere v1-Einstellungen (nur erstes Set) werden beim Einlesen mit dem zweiten Kit ergänzt. Die Migration ist idempotent: ein bereits umgestelltes v2-Profil wird nicht erneut addiert.
- Bereits bestätigte Übungen, Trainingseinheiten, Arbeitszeiten und Tresor-Daten bleiben unverändert. Kein Schreibzugriff auf Workout-Historie.
- Geräteübersicht im Coach zeigt zwei Sets, 56 kg Gesamtscheiben, korrekten 13-kg-Aufbau und veränderbare Bestandszahlen.
- Eine wiederaufgenommene Coach-Sitzung mit altem Equipmentprofil nutzt die normalisierte neue Berechnung, ohne bestätigte Sätze zu verändern.

## Prüfergebnisse

- **52/52** gezielte Coach-/Equipment-/Kompatibilitätstests bestehen; zusätzlich fünf neue dedizierte Regressionstests.
- Gesamtsuite: **2.510 bestanden / 67 fehlgeschlagen (2.577 insgesamt)**. Exakt dieselben 67 fehlgeschlagenen Testnamen wie bei unverändertem 0.5.91.82 (2.505 bestanden / 67 fehlgeschlagen).
- **33/33 Deployment-Prüfungen erfolgreich**, Importgraph vorhanden.
- Produktions-Vite-Build und echter Smartphone-Test wurden nicht ausgeführt.

## Deployment

- Patch nur auf 0.5.91.82 anwenden; ansonsten den Full Source verwenden.
- Nur GitHub Pages/Frontend aktualisieren; keine Cloudflare-Worker-/D1-/Tresormigration.
- Bei einem geöffneten Coach nach dem Deployment neu laden, damit der neue Equipmentbestand in den Plan übernommen wird. Laufende bestätigte Sätze nicht löschen.
- Das separat gemeldete Problem mit unzuverlässiger automatischer Workout- und Arbeitszeitsynchronisierung ist **nicht** Bestandteil dieses Updates.
