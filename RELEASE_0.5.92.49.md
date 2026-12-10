# Compass Life 0.5.92.49 — Radical Simplicity

Basis: 0.5.92.48. UX-Refactoring, keine neue Datenstruktur.

- Mein Arbeitstag: Tag/Woche, Planung und Beenden in einer kompakten Leiste. Die globale Datumsnavigation steuert Tag oder Woche. Kein zweiter Heute-Button und keine wiederholte Datumsüberschrift. Today-Aufgaben heißen Aufgaben.
- Tages- und Wochenkalender: Next Actions rechts neben der Zeitachse bei ausreichend Platz; auf schmalen Flächen über Aufgaben einblenden. Der mobile Pool schließt nach Auswahl einer Aufgabe. Kalender bleibt unverändert, interne Arbeitsblöcke sind verschiebbar.
- Planung ist standardmäßig geschlossen. Arbeitsrahmen, Kapazitätsdaten, Deadline Radar, Teaching Intelligence und Ideal Week (in Wochenansicht) bleiben über Planung erreichbar. Sicherheitsrelevante Hinweise auf fehlende Kalenderabdeckung bleiben sichtbar.
- Rolling Planning läuft lokal, lesend, nach Render im Idle-Callback und bei sichtbarem Today höchstens einmal pro Minute zusätzlich. Nur bei Handlungsbedarf wird ein zusammengefasster Hinweis in Hinweise & Vorbereitung angezeigt. Öffnen und Übernehmen bleiben explizit; keine automatische Umbuchung. Bestehende Lehrhinweise bleiben erhalten.
- Weekly Life Balance in Wochenreview, mit unabhängiger Wochenwahl. Keine zusätzliche Karte im Arbeitsmodus.
- Research First: direkt anklickbare nächste Handlung, dokumentierte Wochenzeit, geschätzte produktive Wochen. Wochenraster optional auf Desktop, auf Mobilgeräten verborgen. Forschungsplanung als separates Dialogfenster mit gruppierten Details, Outcomes, Budget, Projekt/Strategie und Research Dialogue. Die allgemeine Forschungszeit bleibt im Wochenreview und Zeitjournal.
- Der Arbeitsmodus nutzt bei geschlossenem Inspector mehr Breite. Empfehlungen, Ernährung und Gesundheit bleiben unter dem Arbeitsbereich erreichbar; beim Öffnen des Inspectors wird die normale Spaltenstruktur wiederhergestellt.

## Grenzen
Planung ist ein explizit einblendbarer Bereich im Arbeitstag, kein eigener Hauptmenüpunkt. Keine Push-Benachrichtigungen bei geschlossener App. Vite-Produktionsbuild nicht möglich (vite fehlt); GitHub Actions muss bestätigen. Tests mit synthetischen Daten, keine Prüfung des echten Tresors oder Live-Sync. Vollständige historische Testsuite nicht ausgeführt; ältere Mensa-Assertion aus .47/.48 nicht erneut geprüft. Keine Datenmigration, keine Worker-Änderung.
