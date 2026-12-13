# Architektur-Audit 0.5.92.96

- Die bestehenden Insights-, Healthspan-, Trainings- und Journalmodule bleiben zuständig; keine parallele Analyse oder zusätzliche Cloud-Abhängigkeit.
- Lazy geladene Insights zeichnen die aktuell geöffnete Route nach Abschluss des Imports erneut, auch wenn der Tresorstatus wechselt. Der Ladehinweis nennt nur die Insights-Vorbereitung.
- Der Einstieg in „Gesundheit & Körper“ führt konsistent zu „Training & Performance“; die aktive Unteransicht folgt dem gerenderten Inhalt.
- Zeitraumleisten bleiben in allen Insights-Ansichten an derselben linken Startkante ausgerichtet.
- Trainingsdiagramme dekodieren auch mehrfach URL-kodierte Muskelgruppennamen. Kartenüberschriften umbrechen, Grenzwerte bleiben lesbar und die farbige Legende hat ausreichend Kontrast.
- Der Heute-Bereich „Körperentwicklung“ ist standardmäßig geöffnet und kann zugeklappt werden. Die Auswahl bleibt bei Ansichtsaktualisierungen im laufenden App-Aufruf erhalten.
- Ein fehlender optionaler `safety88`-Eintrag wird bei der Bereichsampel als fehlend behandelt und löst keinen Laufzeitfehler beim Abgleich aus.
- Keine Datenmigration, keine Worker-Änderung und keine neue Cloud-Anfrage.
