# .32 → .33
Back up source and use the existing Compass backup. Extract patch over .32 source root, overwrite matching files, no deletions. Deploy as usual. On phone load .33 once through existing browser/PWA reload before new lockscreen button is available. The lockscreen circular arrow checks the PWA update; the agenda circular arrow syncs data, not app version. Do not clear browser data or reset vault.

Windows bridge: close any manually started bridge (Ctrl+C). From source root in PowerShell, with the working Outlook Bridge already installed:

```powershell
$root = Join-Path $env:LOCALAPPDATA 'CompassLife\OutlookBridge'
Stop-ScheduledTask -TaskName 'CompassLife-OutlookBridge'
Copy-Item "$root\outlook_calendar.py" "$root\outlook_calendar.py.before33.bak" -ErrorAction Stop
Copy-Item .\tools\outlook_calendar.py "$root\outlook_calendar.py" -Force -ErrorAction Stop
Start-ScheduledTask -TaskName 'CompassLife-OutlookBridge'
```

Keep bridge.json, venv, Outlook profile and scheduled task unchanged. If a copy fails, restore the backup if needed and restart the task; do not bypass managed security policy. Then open Compass on Windows, update Outlook calendar in System & Synchronisation, and compare the UKO time with Outlook. If stale old copies with changed IDs remain, allow a second successful snapshot. Update Google authorization if its cache is stale. No event deletion in Google/Outlook. Real COM behavior and smartphone PWA lifecycle not verified here.
