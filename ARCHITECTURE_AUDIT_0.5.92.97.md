# Architektur-Audit 0.5.92.97

- Trainingsdiagramme verwenden weiterhin `ANATOMY_REGIONS` als kanonische Muskelgruppenquelle.
- Diagrammtexte werden nun als HTML-Text escaped. Die vorherige globale JavaScript-Funktion `escape()` URI-kodierte Sonderzeichen und erzeugte sichtbare Sequenzen wie `%DF`, `%E4` und `%20`.
- Legacy-Labels werden zusätzlich mehrfach dekodiert; bekannte Muskel-IDs verwenden ihre kanonische Bezeichnung aus der Anatomie-Zuordnung.
- Die Zeitraumsteuerung in Insights erhält eine eigene volle Zeile über dem Abschnittstitel. Das Layout hängt nicht mehr davon ab, ob rechts daneben genug Platz für den Titel ist.
- Keine neue Analyse, keine Datenmigration und keine Worker-Änderung.
