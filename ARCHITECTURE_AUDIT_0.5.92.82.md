# Architektur-Notiz 0.5.92.82

- Die Personal Life Insights laufen in `buildPersonalAnalysis280` mit denselben Health-, Trainings-, Ernährungs- und Forschungsmodellen wie die bestehenden Personal-Analysis-Zyklen.
- Berechnung und Persistenz nutzen `analysisScheduler278` und den verschlüsselten lokalen `personal_analysis_cycles_v059280`-Datensatz. Es wurde kein zweiter Scheduler, keine Cloud-Anfrage und kein Worker-Endpunkt ergänzt.
- Die Heute-Kachel liest ein vorgefertigtes Ergebnis. Reviews und Timeline werden erst innerhalb des bestehenden Intelligence-Cockpits gerendert.
- Tages-, Wochen- und abgeschlossene Perioden werden mit Messzeitpunkten und Datenbasis versioniert. Nachimporte hängen bei veränderter Datenbasis einen Nachtrag an; Erstfassungen bleiben erhalten.
- Arbeitsintervalle werden über vorhandene Journaldaten aggregiert, überlappende Intervalle vereinigt. Befinden wird aus tatsächlich erfassten Check-ins gezählt. Aufgaben erscheinen als aktueller Fristenstand, nicht als historische Leistung.
- Frühwarnung bleibt beim bestehenden lokalen Snapshot-Engine; nach Tresorentsperrung wird die akute Analyse direkt angestoßen.
- Nährwerte der Erbsen sind ausschließlich ein additiver Lebensmitteleintrag in der bestehenden Food-Katalogstruktur. Die Spezieswerte ohne Packungsdeklaration bleiben als Schätzwerte markiert.
