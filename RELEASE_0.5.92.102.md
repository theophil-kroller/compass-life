# Compass Life 0.5.92.102

- Ergänzt einen optionalen Arbeitsfokus für „Mein Arbeitstag“ und „Next Actions“. Die übrige Navigation lässt sich aus dem Fokus heraus öffnen.
- Die obere Werkzeugleiste kann eingeklappt werden; schnelle Inbox-Erfassung, Arbeitsfokus, Ernährungserfassung und Navigation bleiben erreichbar.
- Inbox-Erfassung schreibt den Eingang zuerst als kleinen, lokal verschlüsselten GTD-Datensatz. Erst nach erfolgreichem lokalem Schreiben wird die Eingabe bestätigt; bei Fehlern bleibt der Text im Formular.
- Im Arbeitsfokus bleiben GTD-/Inbox-Synchronisation sowie bewusst erfasste Menü- und Meeting-Agenda-Änderungen möglich. Andere Journal-Synchronisationen werden bis zum Verlassen des Fokus zurückgestellt.
- Keine Datenmigration. Cloudflare Worker und Worker-Schema unverändert.

## Einschränkung

Der bestehende verschlüsselte Cloud-Journal-Spiegel ist ein gemeinsames Dokument. Menü- und Agenda-Synchronisation verwenden daher weiterhin das vorhandene verschlüsselte Journalformat; diese Version trennt die Daten nicht in unabhängige Cloud-Payloads.
