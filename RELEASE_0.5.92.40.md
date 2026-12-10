# Compass Life 0.5.92.40 – fünf Bereiche, separate Labels

Basis: 0.5.92.39. Die Tagesplanung und Arbeitszeitlogik bleiben erhalten. Keine neue Wochenansicht in diesem Release.

- Hauptfilter: Alle, Forschung, Lehre, Verwaltung, Counseling, Privat. Ohne Bereich ist keine inhaltliche Kategorie; in Next Actions unter Weitere Filter. Projekt- und Ordnerbereich werden bei fehlender direkter Zuordnung geerbt.
- Bereichs-Dropdown und Tagesplaner verwenden dieselbe Zuordnung. Klick auf Bereich filtert; Ziehen auf eine Aufgabe weist zu. Bei offenem Inspector: Speichern. Kontext bleibt unabhängig.
- Bestehende Prüfungen → Lehre, Familie → Privat, Meeting → Projektbereich oder Verwaltung, Weiterbildung → Projektbereich oder ohne Bereich. Alte Kategorien bleiben zunächst im Speicher erhalten und erscheinen als Labels. Bei explizitem Speichern oder Bereichswechsel werden sie in normale Tags überführt. Labels können im Inspector entfernt werden. Bei mehr als 12 Labels wird die Speicherung mit Hinweis abgebrochen, nicht still gekürzt. Neue private Aufgaben haben kein automatisches Familien-Label. Neue UKO-Punkte: Verwaltung + UKO/Meeting-Labels.
- Weitere Filter: Label, Energieaufwand, Status, Kontext, Ohne Bereich. Die Anzahl überfälliger Deadlines bleibt auch bei geschlossenem Filterbereich sichtbar (im gewählten Kontext). Bestehende Deadlines und Arbeitsblöcke werden nicht geändert.
- Echte neue gespeicherte Kategorie Privat: Worker-Aufgaben- und Projektvalidierung erweitert; alte Werte bleiben akzeptiert. Keine SQL-Migration. Kein Massenupdate bestehender Daten.

## Installation
Patch über exakt .39 kopieren (alle Verzeichnisse beibehalten). **Zuerst Worker aktualisieren** (im bestehenden Repository `npm install` falls nötig, dann `npm run deploy:api` mit der üblichen Cloudflare-Konfiguration). Danach Web-Quellcode auf GitHub hochladen bzw. Pages-Workflow ausführen. Ohne Worker-Update kann die Cloud-Synchronisation neuer Privat-Aufgaben/Projekte abgelehnt werden. Andere Geräte ebenfalls auf .40 aktualisieren. Kein Datenbank-Migrationsbefehl erforderlich.

## Prüfungen
69/69 Release-Tests bestanden; 36/36 zusätzliche UKO-, Familien-, Aufgaben- und Projekt-Tests bestanden. Importgraph 386 Module, Worker-Syntax und aktive JS-Syntax bestanden. Vite-Build nicht möglich (Vite nicht installiert). Vollständiger historischer Testlauf lief nach 200 Sekunden ins Timeout und zeigte bereits Fehler; keine vollständige Regressionstest-Freigabe. Kein Live-Deployment und kein Browser-End-to-End-Test.
