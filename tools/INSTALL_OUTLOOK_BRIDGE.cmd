@echo off
setlocal
powershell.exe -NoProfile -File "%~dp0Install-OutlookBridge.ps1"
if errorlevel 1 echo Installation fehlgeschlagen. Bitte Fehlermeldung pruefen.
pause
