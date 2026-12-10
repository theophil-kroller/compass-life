# Compass Life 0.5.92.38 — Tageskalender und persönliche Kapazität

Basis: Full Source 0.5.92.37. Enthält die Korrektur der sichtbaren Release-Version unabhängig davon, ob der .37-Hotfix bereits installiert wurde.

## Neu
- „Mein Arbeitstag“ bleibt in der mittleren Heute-Spalte. Tageskalender mit Stundenraster (8 AM, 9 AM …), zeitproportionalen Terminkarten, parallelen Terminen nebeneinander, Jetzt-Linie, ganztägigen Hinweisen und farblich erkennbaren freien Zeitfenstern. Next Actions stehen rechts daneben; auf schmalen Bildschirmen kompakt darüber. Die vorhandenen äußeren Today-Spalten bleiben unverändert.
- Work ist ein Arbeitszeitfenster, kein Termin. Die tatsächlichen Uhrzeiten aus dem Google-/persönlichen Kalender definieren die Kapazität (z. B. 08:30–17:00); mehrere Work-Blöcke werden zusammengeführt, Lücken bleiben erhalten. Exaktes „Arbeit“ und konfigurierte Verfügbarkeitstitel sind Alternativen, wenn kein Work-Eintrag vorhanden ist. Ohne solche Einträge gelten die bestehenden Kapazitätseinstellungen.
- Persönliche Termine aus Google und Outlook sowie Gruppentermine mit eigenständigem Kürzel kro werden berücksichtigt. Fremde Outlook-Gruppentermine blockieren nicht. Persönliche Outlook-Kalender werden anhand der bestehenden Einstellungen erkannt; ohne Auswahl dient ein eindeutig vorhandener Kalender namens Kalender/Calendar als Fallback. Ganztägige Familienhinweise/Fristen erscheinen oberhalb des Rasters und blockieren nicht automatisch; explizite Abwesenheit (Urlaub, frei, krank, etc.) blockiert weiterhin.
- Die Abdeckung wird nur für den gewählten Tag geprüft, nicht für 14 Tage. Gespeicherte oder unvollständige Kalenderdaten mit explizitem Work-Fenster erlauben vorläufige lokale Planung mit Warnhinweis. Ohne Tagesabdeckung und ohne Work-Marker keine erfundene Kapazität. Fehlende/alte Quellen werden angezeigt; Aktualisieren verwendet die bestehenden Google-/Outlook-Funktionen. Bei späteren Kalenderkonflikten bleiben die lokalen Arbeitsblöcke sichtbar und werden gekennzeichnet.
- Drag-and-drop und Touch-/Tastatur-Auswahl verwenden weiterhin die validierte Tagesplanung. Freie Startpunkte in der Kalenderfläche (15-Minuten-Raster plus exakter erster freier Zeitpunkt); Dauer und Restaufwand werden weiterhin geprüft. Rollierende Vorschläge bleiben bestätigungspflichtig. Keine Änderungen an Google/Outlook, Worker oder Datenbank.

## Verifikation
- 31/31 gezielte Tagesplanungs- und Kalender-Tests, darunter ein Testfall nach dem Screenshot: Work 08:30–17:00, eigene Termine, fremde Gruppentermine und ganztägige Familienfrist.
- 56/56 Release-Tests, Importgraph 385 Module ohne fehlende relative Imports, Worker-Syntaxprüfung bestanden.
- Chromium-Komponentenprüfung mit Beispieldaten: 10-Stunden-Raster, zeitproportionale Karten, überlappende Termine, Desktop-Layout, mobile Breite 390 px ohne horizontalen Überlauf und erreichbare Drop-Ziele.
- Vollständige Vite-Kompilierung nicht abgeschlossen (Vite im Ausführungsumfeld nicht installiert). Kein Live-Kalender, kein vollständiger App-End-to-End-Test, kein Deployment.
