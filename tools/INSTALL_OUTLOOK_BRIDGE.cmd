@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-OutlookBridge.ps1"
if errorlevel 1 echo Installation fehlgeschlagen. Bitte Fehlermeldung pruefen.
pause
