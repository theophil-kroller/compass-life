@echo off
schtasks /End /TN "CompassLife-OutlookBridge" >nul 2>nul
schtasks /Delete /TN "CompassLife-OutlookBridge" /F
 echo Lokale Dateien und Schluessel bleiben unter %%LOCALAPPDATA%%\CompassLife\OutlookBridge erhalten.
 echo In Compass unter System und Synchronisation die lokale Verbindung entfernen.
pause
