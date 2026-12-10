# Patch .44 → .45
1. Bestehenden .44-Quellcode und Tresor sichern.
2. Patch-ZIP in die Wurzel des bestehenden .44-Quellcodes entpacken; gleichnamige Dateien überschreiben. Keine Dateien löschen.
3. Änderungen ins bestehende GitHub-Repository übernehmen. Produktionsbuild/GitHub Actions prüfen, bevor die Version produktiv verwendet wird.
4. PWA aktualisieren. Sichtbare Version muss 0.5.92.45 sein.
5. Today → Mein Arbeitstag → Planung prüfen. Zunächst mit einzelnen Vorschlägen testen.
Kein Worker-Deployment oder DB-Migration erforderlich, sofern .44 vollständig installiert war. Bei einem abweichenden Ausgangsstand den Full Source verwenden.
