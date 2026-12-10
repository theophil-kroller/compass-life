# Compass Life 0.5.92.43 — Weekly Planning

Basis: 0.5.92.42 Full Source. Zweite Ansicht innerhalb von „Mein Arbeitstag“, keine neue Hauptnavigation.

## Bedienung
- Today → Mein Arbeitstag → Woche. Tag/Woche bleibt lokal am jeweiligen Gerät gespeichert. Pfeile wechseln in der Wochenansicht um sieben Kalendertage; Heute springt in die aktuelle Woche. Ein Tageskopf öffnet den jeweiligen Tageskalender.
- Montag bis Sonntag mit gemeinsamer lokaler Stundenachse, ganztägigen Terminen, fixen Terminen, Arbeitsfenstern, freien Slots und persönlichen Aufgabenblöcken. Überlappende Termine erhalten separate Spalten. Schmale Ansichten scrollen nur innerhalb des Kalenders horizontal.
- Next Action auswählen und in einen freien Slot ziehen oder antippen. Die native Startzeitauswahl bietet nur passende Ziele und ist auch auf dem Smartphone bedienbar. Blockdauer über den bestehenden Selektor; unbekannter Aufwand wie bisher höchstens 30 Minuten. Verschieben (↕) behält Block-ID, Dauer und ursprüngliches Planungsdatum; Deadline und Aufgabe bleiben unverändert.
- Freie Zeit bedeutet verbleibende Arbeitskapazität ab jetzt, nicht die gesamte historische Wochenkapazität. Eingeplant zählt die gesamte angezeigte Woche. Dissertationszeit geplant / Budget verwendet das in Research First zugeordnete Projekt einschließlich Unterprojekten; ohne Zuordnung keine Schätzung. Das Budget kommt aus .42 (Standard 30 h).
- Kalenderabdeckung wird je Tag geprüft. Fehlende Tage bleiben sichtbar, sind aber nicht neu belegbar. Gespeicherte oder unvollständige Kalenderquellen sind als vorläufig markiert. Bestehende Regeln zu Work/Arbeit, Clock-in, Heimfahrt, eigenen Outlook-Terminen und ganztägigen Abwesenheiten bleiben aktiv. Arbeitsrahmen pro Tag kann in der Tagesansicht angepasst werden.

## Grenzen
Keine wiederkehrenden Zeit-Themes, keine automatische Reservierung von Forschungsblöcken, keine automatische Neuplanung über mehrere Wochen (Roadmap .44/.45). Keine externen Kalenderänderungen. Die Wochenansicht verwendet die vorhandenen `uiPreferences.dailyPlanBlocks` und deren bestehende Speicherung; keine neue Synchronisationslogik. Das vollständige Vite-Produktionsbundle konnte in der Testumgebung mangels npm-Abhängigkeiten nicht erzeugt werden. Der Chromium-Test verwendet Produktionsmodule, CSS und die Workday-Handler mit synthetischen Daten und einem In-Memory-Mutationsadapter, nicht den echten Tresor oder eine Live-Cloud-Verbindung. Gesamte historische Testsuite nicht ausgeführt.

## Installation
Patch nur auf vollständig installierte .42 anwenden, alternativ Full Source. Dateien auf GitHub wie gewohnt ersetzen, Produktionsbuild in GitHub Actions abwarten. Kein Worker-Deployment, keine DB-Migration. Vor dem Update bestehende Daten sichern.
