# Compass 0.5.91.76 → 0.5.91.77

Den Patch im Repository-Root auf 0.5.91.76 anwenden oder Full Source benutzen. GitHub Pages deployen, die Versionsanzeige 0.5.91.77 auf beiden Geräten kontrollieren. Kein Cloudflare-Worker-Deploy und keine Datenbankmigration nötig.

**Neues Verhalten:** Unter Insights → Gesundheit & Körper und im privaten Geräteabgleich im System prüft die aktive Aktion beide separaten E2EE-Kanäle (Journal mit Coach-Sätzen/Smart Tape UND privaten Import-Spiegel mit Garmin/Fitdays). Falls auf dem Gerät die Cloud-Sitzung fehlt, navigiert die Schaltfläche zur Cloud-Anmeldung und erklärt den blockierenden Zustand. Teilerfolge und Fehler werden getrennt angezeigt.

**Reihenfolge:** Erst auf dem funktionierenden Laptop mit neuestem Körperdatenimport, dann auf dem Smartphone. Auf dem Smartphone vorhandene Trainingssätze müssen dabei im lokalen Tresor erhalten bleiben und sollten beim Abgleich in die Cloud aufgenommen werden. Auf dem Laptop anschließend noch einmal synchronisieren, damit er die Handy-Sätze aus der Cloud lädt.

**Sicherheit:** Nicht den Tresor neu anlegen, nicht den Geräteabgleich deaktivieren, keine Cloud-Kopien löschen und keine Browserdaten bereinigen. Backup des PCs behalten. Authentifizierung und identischer E2EE-Geräteschlüssel sind erforderlich. Eine aktualisierte App-Version allein genügt nicht. Kein produktiver Zwei-Geräte-Test durchgeführt.
