# Compass Life 0.5.92.92

## Trainingsübersicht, Körperentwicklung und Import-Refresh

- Die Trainingsübersicht ergänzt die beanspruchten Muskelgruppen um separate Sechs-Wochen-Diagramme der dokumentierten direkten Arbeitssätze. Die Coach-Ansicht mit auswählbarer Muskelgruppe bleibt bestehen. MV/MEV/MRV sind ausdrücklich vorläufige Schätzungen.
- Die Heute-Seite erhält kompakte Verläufe für V-Taper und Körperzusammensetzung, sofern passende Messreihen existieren.
- „Gesundheit & Körper“ führt direkt in „Training & Performance“.
- Die Intelligence-Unterpunkte zeigen einen zurückhaltenden Ampelhinweis aus dem gespeicherten Personal Early Warning. Fehlende oder veraltete Analysen bleiben neutral; der Hinweis ist keine Diagnose und keine Bewertung des Muskelwachstums.
- Jeder nach einem Smart-Import dauerhaft gespeicherte Datenstand stößt über den gemeinsamen lokalen Scheduler eine Neuberechnung an. Wiederholte Anstöße aus mehreren Importstapeln werden zusammengeführt; der zuletzt aktuelle Stand wird als verschlüsseltes lokales Aggregat gespeichert.
- Das Aggregat enthält Messzeitpunkt, Signatur der Datenbasis, V-Taper-Messpaare, Fitdays-Körpertrends und Sechs-Wochen-Muskelvolumen. Rohdaten bleiben maßgeblich; das Aggregat ist neu aufbaubar.
- Bestehende Health- und Personal-Intelligence-Snapshots werden nach den normalen lokalen Speicheränderungen ebenfalls aktualisiert. Cloudflare Worker und Cloud-Aufrufe beim Öffnen des Fitness Coach bleiben unverändert.

## Einschränkungen

- Der Scheduler wartet, bis die Interaktion pausiert; bei geöffnetem/geschlossenen PWA-Hintergrundbetrieb wird keine dauerhafte Ausführung vorausgesetzt. Nach dem nächsten Öffnen wird die Analyse erneut eingeplant.
- Die Ampelfarbe fasst den aktuellen Early Warning Status zusammen und ist kein unabhängiger Statusalgorithmus für jeden einzelnen Tab.
- Körperzusammensetzungswerte von Fitdays sind BIA-Schätzungen. Muskelvolumen beruht auf dokumentierten Satzdaten und vorhandenen Übungszuordnungen.
- Kein Live-Test auf einem realen Smartphone in diesem Durchlauf.
