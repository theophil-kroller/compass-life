# Compass Life 0.5.92.93

## Mobile Planung und übersichtlichere Health- und Trainingsansichten

- Im Extended-Modus gibt es auf dem Smartphone einen direkten Eintrag **Planen** neben Heute und Inbox. Tippen öffnet die Planungsgruppe; **Next Actions** ist darin der erste Eintrag und führt direkt zur Liste ausführbarer Aufgaben.
- Die bestehende horizontale, wischbare Navigation bleibt erhalten. Der Focus-Modus und die Desktop-Navigation bleiben unverändert.
- Im Health-Überblick folgen auf die Zeitraumwahl zuerst Health Score und Health Momentum. Der redundante „gemeinsames System“-Titel entfällt.
- Personal Early Warning ist im Überblick kompakt: Status, tatsächlich auffällige Marker und die letzte Schlafdauer. Eine zweite Body-Battery-Darstellung und Methodiktext erscheinen dort nicht; die ausführliche Methode bleibt in der Detailansicht.
- Trainingsdiagramme verwenden stärkeren Textkontrast; URL-kodierte Muskelbezeichnungen werden vor der Anzeige dekodiert.
- MV, MEV und MRV werden einmal oberhalb der Muskelkarten erläutert. Wiederholte Grenzwert-Erklärungen in jeder Karte entfallen.
- Die Heute-Körpergrafik beschriftet die Veränderungen mit Einheit und Legende; der lange BIA-Hinweis wurde entfernt.
- Versionsnummer: **0.5.92.93**. Keine Änderung am Cloudflare Worker oder an historischen Rohdaten.

## Einschränkungen

- Die mobile Navigationsänderung wurde als Produktionsmarkup und mit Regressionstests geprüft; der separate Playwright-Browserlauf konnte in dieser Umgebung nicht starten, weil `/usr/bin/chromium` auf eine fehlende Chromium-Binärdatei verweist. Kein Live-Test auf einem realen Smartphone.
- Für die finale visuelle Kontrolle auf dem Gerät ist weiterhin ein Smartphone-Build erforderlich.
