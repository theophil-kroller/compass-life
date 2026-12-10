# Compass Life 0.5.92.41 – Context-aware UX

Basis: 0.5.92.40. Roadmap-Phase 1. Keine neue Datenstruktur, kein Worker-Update und keine SQL-Migration.

## Änderungen
- Mensa in Today: Ursache der übergroßen Smartphone-Karte behoben (240px flex-basis wurde in einer vertikalen Flexbox zur Höhe). Bis 600px kompakter Titel, Quick-Log und nach Erfassung kurze Bestätigung ohne erneuten Buchungsbutton. Desktop behält Menütext.
- Mensa in Today ab 15:00 Uhr (Europe/Vienna, inkl. Sommerzeit) ausgeblendet, unabhängig von gespeichertem Menü, Erfassungsstatus oder fehlendem Menü. Nutrition/Insights und Journal bleiben unverändert erreichbar. Wochenend-/Feiertagsregel bleibt erhalten.
- UKO in Today: automatische Agenda bis 60 Minuten nach dem tatsächlichen Kalenderende. Bei fehlender/ungültiger Uhrzeit wird keine Endzeit erfunden; die Agenda bleibt am ausgewählten aktuellen/zukünftigen Tag zugänglich. Historische Tage erhalten keine automatisch eingeblendete Agenda.
- Explizites Wiederöffnen über den Kalender bleibt möglich. Nach Ablauf kann die manuell geöffnete Agenda mit „Agenda schließen“ beendet werden. UKO-Verlauf nach Ablauf auch unter „Weitere Planung“. Offene Punkte und Notizen bleiben erhalten; die bestehende Carry-forward-Logik bleibt unverändert. Kein Eingriff in Google-/Outlook-Termine.
- Bei geöffneter App wird der Zeitstatus alle 10 Sekunden und beim Zurückkehren in die App geprüft. Nur bei tatsächlich abgelaufenen Anzeigen erfolgt eine UI-Änderung. Geöffnete Dialoge und aktive Formulare werden nicht durch den automatischen UKO-Wechsel unterbrochen; die Ausblendung erfolgt danach. Keine zusätzlichen Netzwerkaufrufe oder Schreibvorgänge für die Zeitprüfung.
- Version in beiden package.json-Dateien, sichtbarer Release-Konstante und aktiver App-Konstante aktualisiert. Tagesplanung, Next-Action-Bereiche und Daten bleiben erhalten.

## Installation
Patch über exakt .40 kopieren (Verzeichnisstruktur beibehalten, vorhandene Dateien ersetzen). Alternativ Full Source verwenden. Anschließend wie gewohnt auf GitHub hochladen und Pages-Workflow prüfen. Für .41 allein ist kein Worker-Deployment erforderlich, sofern .40 bereits vollständig installiert ist. Keine Datenbankmigration. Die ZIP-Dateien enthalten Quellcode, nicht das kompilierte Web-Bundle.

## Prüfung
- `npm run check:deploy`: 124/124 Tests bestanden; Importgraph 387 Module, Worker-Syntax bestanden. Relevante Mensa-/UKO-/Today-Tests jetzt Teil der Release-Prüfung.
- Syntaxprüfung aller geänderten JS-Dateien bestanden.
- Chromium-Komponententests mit produktivem Markup und CSS bei 320/390/600/1440px bestanden; Mensa-Bestätigung bei 390px ca. 33px hoch. Ablaufprüfung mit isoliertem Render-Stub; Schutz aktiver Formulare/Dialoge und manuelles Wiederöffnen geprüft. Zusätzliche vorhandene UKO- und Today-Layout-Browsertests bestanden.
- Lokaler Vite-Build nicht möglich: npm registry DNS EAI_AGAIN, Vite nicht installiert. Kein vollständiger historischer Testlauf, kein End-to-End-Test der gebündelten App mit echtem Tresor/Sync und kein Live-Deployment. GitHub Actions muss den Vite-Build bestätigen.

## Nächster Release
.42 Dissertation First: Desktop-Countdown, kompaktes Mobile-Design, Forschungszeitbudget und Research Outcomes. Nicht Bestandteil von .41.
