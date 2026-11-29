# Compass Life 0.5.91.77 – Getrennter verschlüsselter Sync für Training und Gesundheitsimporte

## Problem und Reparatur

- **Bisheriger Fehler:** Die Schaltfläche „Training & Messungen jetzt abgleichen“ startete nur das verschlüsselte Trainings-/Körperjournal. Importierte Garmin-/Fitdays-Daten liegen hingegen in einem anderen privaten Cloud-Spiegel. Die System-Schaltfläche für den privaten Spiegel konnte bei fehlender Cloud-Sitzung deaktiviert sein; die Ursache blieb für Nutzer unklar.
- **Neu:** Ein einziger bewusst ausgelöster Abgleich prüft beide unabhängigen E2EE-Kanäle: Geräte-Spiegel mit `healthImports` und Journal mit Coach-Sätzen, Smart Tape, Ernährung etc. Auf dem Hauptgerät wird der Geräte-Spiegel veröffentlicht, auf dem Empfangsgerät abgerufen; das Journal wird auf beiden Geräten symmetrisch zusammengeführt.
- Ein Fehler in einem Kanal blockiert den anderen nicht. Der Bildschirm unterscheidet nun den Erfolg von **Trainings-/Körperjournal** und **Gesundheitsimporten**, zeigt den lokal letzten Messtag sowie Gründe für fehlende Anmeldung oder E2EE-Geräteverknüpfung.
- Der Knopf in der V-Taper-/Trainingsansicht ist auch bei fehlender Cloud-Sitzung benutzbar und führt mit konkreter Erklärung zur vorhandenen Cloud-Anmeldung. Der separate private Geräteabgleich auf der Systemseite löst nun beide Bereiche aus und ist bei abgelaufener Sitzung nicht länger kommentarlos deaktiviert.
- **Datenschutz:** E2EE-Verschlüsselung bleibt unverändert, lokale Daten und Tresor werden nicht neu angelegt oder durch einen neuen Tresor ersetzt. Cloud-Identität ist für die vorhandene Google-authentifizierte private Geräte-Synchronisierung weiter erforderlich. Die Passwort-only-Wiederherstellung eines vollständigen Tresorbackups ist ein anderer Vorgang als diese laufende Journal-Synchronisierung.

## Nutzung auf den beiden Geräten

1. App auf beiden Geräten auf 0.5.91.77 aktualisieren; lokales Backup des funktionierenden Computer-Tresors beibehalten.
2. Am Desktop in Insights → Gesundheit & Körper „Training, Smart Tape & Gesundheitsimporte abgleichen“ wählen. Bei fehlender Sitzung unter System → Cloud-Verbindung die bestehende Cloud-Anmeldung erneuern. E2EE-Schlüssel nur nach Bestand überprüfen, **nicht** neu einrichten, Cloud-Kopien löschen oder den Tresor zurücksetzen.
3. Auf dem Smartphone dieselbe Aktion. Dabei sollte das Journal die Trainingssätze aus dem Handy auf den Desktop übertragen und das Telefon die neueren Smart-Tape-Daten empfangen, sofern beide denselben Account/Synchronisierungsschlüssel verwenden und die Cloud beide Datensätze bestätigt.
4. Prüfen: Lokalster Messtag und beide Kanalstatus auf Laptop/Handy. Fehlermeldungen notieren. Ein erfolgreicher Abgleich auf einem Gerät garantiert noch keinen Download auf dem zweiten.

## Prüfstatus

- 10/10 neue gezielte Tests erfolgreich; 23/23 zusammen mit den beiden vorherigen Regressionstestdateien.
- Gesamtsuite: 2534 Tests; 2467 bestanden, 67 fehlgeschlagen – die **exakt gleichen 67 Fehler** wie beim unveränderten Vorgänger.
- GitHub Deployment Check: 33/33; Importgraph 323 Module, ohne fehlende Imports; Syntax geprüft.
- Produktions-Build mit Vite sowie tatsächliche GitHub/Cloudflare- und Samsung-Ausführung nicht lokal durchgeführt. Keine Änderung am Cloudflare-Worker/D1-Schema, kein neuer Tresor-Migrationsschritt.
