# Compass Life 0.5.92.37 — Mein Arbeitstag

Basis: vom Nutzer bereitgestelltes Full Source 0.5.92.36.

## Bedienung
- In Heute öffnet der grafische Button „Mein Arbeitstag“ die Tagesplanung ausschließlich in der mittleren Spalte. Die übrigen Spalten und Menüs bleiben erhalten; beim Öffnen eines Aufgaben-Inspectors bleiben die üblichen Gesundheits-/Ernährungselemente darunter verfügbar.
- Der Modus bleibt bei Rendern, Navigation und Neuladen auf diesem Gerät aktiv. „Beenden“ stellt die normale Heute-Ansicht wieder her. Der Tresor-Autolock bleibt unverändert.
- Tagesnavigation über Pfeile, Heute oder den vorhandenen Kalender. Fixe Kalendertermine (blau), persönliche Arbeitsblöcke (gold), freie Startzeiten und offene Blöcke (amber) sind chronologisch sichtbar. Echte überfällige Deadlines und Kalenderkonflikte werden rot gekennzeichnet und beschriftet.
- Next Actions nach Bereich filtern; dringende Fristen zuerst, Forschung danach. Aufgabe ziehen oder auswählen und freie Startzeit anklicken. Blocklänge wählbar. Bestehende Blöcke per Drag-and-drop oder „Verschieben“ + Startzeit bewegen, auch über Tageswechsel. Fixe Termine bleiben unverändert.
- Unerledigte Blöcke früherer Tage erscheinen automatisch mit einem passenden Vorschlag, sofern der Kalenderstand und die Restaufwandsprüfung dies erlauben. „Übernehmen“ verschiebt den vorhandenen Block, statt ihn zu duplizieren. Alternativ manuell verschieben oder den Block entfernen (die Aufgabe bleibt erhalten). Erstes Planungsdatum, vorheriger Planungstag und Anzahl der tagesübergreifenden Verschiebungen bleiben im Block gespeichert. Keine stillschweigende Neuplanung, keine Änderung harter Deadlines.
- Die bestehende Capacity Engine und die validierte Tagesplanung bleiben die einzige Quelle für zulässige Zeitfenster. Bei unvollständigem/veraltetem Kalenderstand keine neuen Platzierungen. Die bestehenden Kalender-Verfügbarkeitsregeln bleiben unverändert, auch wenn fremde Kalenderblöcke konservativ Zeit sperren.
- Arbeitsblöcke sind lokale Tresor-Planungen, keine externen Kalenderbuchungen. „Block erledigt“ bestätigt nur den Block, nicht die gesamte Aufgabe. Keine Worker-/Datenbankänderung.

## Prüfungen
- 23/23 gezielte Tests (8 neue + 15 vorhandene Tagesplanungstests).
- 47/47 Release-Tests, Importgraph 384 Module ohne fehlende relative Imports, Worker-Syntaxprüfung bestanden.
- Node-Syntaxprüfung des aktiven Full-Source-Einstiegs und der geänderten Module bestanden.
- Vite-Kompilierung nicht abgeschlossen: npm-Registry im Ausführungsumfeld nicht erreichbar (EAI_AGAIN); Offline-Cache enthält body-muscles nicht; Vite nicht installiert. Kein Browser-End-to-End-Test, kein Deployment und kein vollständiger historischer Testlauf behauptet.
