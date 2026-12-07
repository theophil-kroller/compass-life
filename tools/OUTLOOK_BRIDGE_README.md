# Compass Outlook Bridge .19 (Windows) – Calendar Reliability
1. ZIP entpacken; Python 3 (mit `py` oder `python` Launcher) und klassisches Outlook mit eingerichtetem Profil bereitstellen. Neues Outlook allein unterstützt COM nicht. Alte manuell gestartete Bridge zuerst beenden.
2. `INSTALL_OUTLOOK_BRIDGE.cmd` doppelklicken. Prüfe die HTTPS-Origin der eigenen Compass-Seite (kein Pfad). Installer legt einen benutzerspezifischen Python-venv unter `%LOCALAPPDATA%\CompassLife\OutlookBridge` an, installiert pywin32 und tzdata und registriert einen Task beim Windows-Login. Kein Administrator, kein systemweiter Dienst. Firmenrichtlinien beachten.
3. Einmalig angezeigten Schlüssel in Compass > System & Synchronisation > Outlook-Kalender bei Port 8765 eintragen und **Outlook-Kalender jetzt aktualisieren** klicken. Browser ggf. lokalen Netzwerkzugriff erlauben. Schlüssel nicht in GitHub/Cloud oder Nachrichten kopieren. Der Schlüssel bleibt separat im verschlüsselten lokalen Tresor erhalten. Neuinstallation behält den Schlüssel.
4. Bridge läuft ohne sichtbares Konsolenfenster; Windows-Anmeldung startet sie erneut. Compass fragt die Bridge bei geöffneter, entsperrter und sichtbarer App automatisch bis zu alle 15 Minuten ab. Bei geschlossener PWA ist die Bridge erreichbar, aber sendet keine Daten selbständig an Cloudflare. Keine Outlook-Schreibzugriffe. Der bestehende verschlüsselte Journalabgleich kann die importierten Kalenderdaten auf andere Geräte bringen, sofern er eingerichtet ist.
5. Status im Today-Dashboard und System. Bei Fehlern: Aufgabenplanung prüfen, klassisches Outlook öffnen, Portkonflikte und lokale Browser-Berechtigungen prüfen. `STOP_OUTLOOK_BRIDGE.cmd` stoppt bis zum nächsten Login. `UNINSTALL_OUTLOOK_BRIDGE.cmd` entfernt den Task, nicht die Dateien; lokale Verbindung zusätzlich in Compass entfernen. Windows-Installation in Linux nicht ausführbar getestet.

Hotfix: Konfiguration mit Python secrets, Windows-Benutzer per whoami, authentifizierte lokale Startkontrolle. Keine Änderung der Windows-Sicherheitsrichtlinien. Falls Windows die Ausführung weiterhin ausdrücklich blockiert, nicht umgehen; Freigabe über zuständige IT oder vertrauenswürdig signierte Version erforderlich. Installation unter Windows/CLM nicht getestet.

## Update from .18.2 (existing working installation)
No reinstall or key change is necessary. Close any manually started bridge (Ctrl+C). From the extracted .19 package directory in PowerShell:

```powershell
Stop-ScheduledTask -TaskName "CompassLife-OutlookBridge"
$root = Join-Path $env:LOCALAPPDATA 'CompassLife\OutlookBridge'
Copy-Item "$root\outlook_bridge.py" "$root\outlook_bridge.py.bak"
Copy-Item "$root\outlook_calendar.py" "$root\outlook_calendar.py.bak"
Copy-Item .\outlook_bridge.py, .\outlook_calendar.py -Destination $root -Force
Start-ScheduledTask -TaskName "CompassLife-OutlookBridge"
```
Do not change bridge.json, venv or the scheduled task. After deploying Compass .19, use System & Synchronisation → Outlook Calendar → Bridge-Verbindung testen. Then update the calendar. Do not share the bridge token. If files are blocked by a managed security policy, obtain IT approval rather than changing the policy.

.19 includes the .18.2 Outlook-side recurring-master filter, an authenticated diagnostic probe, a single-flight COM lock, duration and calendar metadata. The lock covers requests in one Bridge process; do not start a second Bridge manually. The local HTTP probe confirms the standard calendar and count of MAPI stores, not full synchronization. A successful calendar refresh confirms the read of discovered default calendars.
