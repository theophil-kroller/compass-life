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
$token = $null
if ($old -and $old.token -match '^[A-Za-z0-9_-]{32,128}$') { $token = $old.token }
if (-not $token) { $bytes = New-Object byte[] 32; $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); try {$rng.GetBytes($bytes)} finally {$rng.Dispose()}; $token = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_') }
Get-Command py -ErrorAction Stop | Out-Null
& py -3 -m venv (Join-Path $root 'venv'); if ($LASTEXITCODE -ne 0) {throw 'Python venv fehlgeschlagen'}
$python = Join-Path $root 'venv\Scripts\python.exe'
$pythonw = Join-Path $root 'venv\Scripts\pythonw.exe'
& $python -m pip install pywin32 tzdata; if ($LASTEXITCODE -ne 0) {throw 'Abhaengigkeiten konnten nicht installiert werden'}
$existing = Get-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue
if ($existing) { Stop-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue }
Copy-Item (Join-Path $PSScriptRoot 'outlook_bridge.py'),(Join-Path $PSScriptRoot 'outlook_calendar.py') -Destination $root -Force
@{origin=$origin;port=8765;token=$token} | ConvertTo-Json | Set-Content -Path $config -Encoding UTF8
# User profile ACL; token is never passed on command line or sent to GitHub.
$identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$action = New-ScheduledTaskAction -Execute $pythonw -Argument ('"'+(Join-Path $root 'outlook_bridge.py')+'" --serve --config "'+$config+'"') -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $identity
$principal = New-ScheduledTaskPrincipal -UserId $identity -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $task -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $task
Write-Host "Installiert: $root"
Write-Host 'Einmalig in Compass > System & Synchronisation > Outlook-Kalender eingeben (Port 8765):'
Write-Host $token
Write-Host 'Schluessel vertraulich behandeln. Klassisches Outlook und eingerichtetes Profil erforderlich.'
