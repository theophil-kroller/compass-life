# Per-user installation, no administrator privileges, classic Outlook COM.
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'CompassLife\OutlookBridge'
$task = 'CompassLife-OutlookBridge'
New-Item -ItemType Directory -Force -Path $root | Out-Null
$config = Join-Path $root 'bridge.json'
$old = $null
if (Test-Path $config) { $old = Get-Content -Raw $config | ConvertFrom-Json }
$default = 'https://theophil-kroller.github.io'
if ($old) { $default = $old.origin }
$origin = Read-Host "Compass HTTPS-Origin (ohne Pfad) [$default]"
if (-not $origin) { $origin = $default }
$uri = [Uri]$origin
if ($uri.Scheme -ne 'https' -or $uri.AbsolutePath -ne '/' -or $uri.Query -or $uri.Fragment -or $uri.UserInfo) { throw 'Nur reine HTTPS-Origin erlaubt.' }
$origin = $uri.GetLeftPart([UriPartial]::Authority)
# Python is already the runtime of the bridge; use its standard library for configuration.
Write-Host 'Pruefe Python und erstelle die lokale Umgebung ...'
if (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 -m venv (Join-Path $root 'venv')
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    & python -m venv (Join-Path $root 'venv')
} else { throw 'Python fehlt. Bitte zuerst Python 3 installieren.' }
if ($LASTEXITCODE -ne 0) { throw 'Python venv fehlgeschlagen' }
$python = Join-Path $root 'venv\Scripts\python.exe'
$pythonw = Join-Path $root 'venv\Scripts\pythonw.exe'
Write-Host 'Installiere Python-Abhaengigkeiten ...'
& $python -m pip install pywin32 tzdata; if ($LASTEXITCODE -ne 0) {throw 'Abhaengigkeiten konnten nicht installiert werden'}
$existing = Get-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue
if ($existing) { Stop-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue }
Copy-Item (Join-Path $PSScriptRoot 'outlook_bridge.py'),(Join-Path $PSScriptRoot 'outlook_calendar.py') -Destination $root -Force
Write-Host 'Erstelle oder aktualisiere die lokale Konfiguration ...'
& $python (Join-Path $PSScriptRoot 'bridge_config.py') $config $origin
if ($LASTEXITCODE -ne 0) { throw 'Lokale Konfiguration fehlgeschlagen' }
$token = (Get-Content -Raw $config | ConvertFrom-Json).token
if ($token -notmatch '^[A-Za-z0-9_-]{32,128}$') { throw 'Lokaler Schluessel ungueltig' }
# User profile ACL; token is never passed on command line or sent to GitHub.
$identity = & whoami.exe
if ($LASTEXITCODE -ne 0 -or -not $identity) { throw 'Windows-Benutzer konnte nicht bestimmt werden' }
Write-Host 'Registriere Windows-Autostart ...' 
$action = New-ScheduledTaskAction -Execute $pythonw -Argument ('"'+(Join-Path $root 'outlook_bridge.py')+'" --serve --config "'+$config+'"') -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $identity
$principal = New-ScheduledTaskPrincipal -UserId $identity -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $task -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $task
$ready = $false
for ($i = 0; $i -lt 15; $i++) {
    Start-Sleep -Seconds 1
    try {
        $headers = @{Origin=$origin; 'X-Compass-Bridge-Key'=$token}
        $status = Invoke-RestMethod -Uri 'http://127.0.0.1:8765/v1/status' -Headers $headers -TimeoutSec 2
        if ($status.ok -eq $true -and $status.source -eq 'classic-outlook-local') { $ready = $true; break }
    } catch { }
}
if (-not $ready) { throw 'Autostart registriert, aber Bridge antwortet nicht. Aufgabenplanung und Windows-Sicherheit pruefen.' }
Write-Host "Installiert: $root"
Write-Host 'Einmalig in Compass > System & Synchronisation > Outlook-Kalender eingeben (Port 8765):'
Write-Host $token
Write-Host 'Schluessel vertraulich behandeln. Klassisches Outlook und eingerichtetes Profil erforderlich.'
