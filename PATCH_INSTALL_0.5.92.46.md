# Patch .45 → .46
1. Bestehenden .45-Quellcode und Tresor sichern.
2. Patch-ZIP in die Wurzel des .45-Quellcodes entpacken; gleichnamige Dateien überschreiben. Keine Dateien löschen.
3. Änderungen ins GitHub-Repository übernehmen. Produktionsbuild/GitHub Actions prüfen, bevor die Version produktiv verwendet wird.
4. PWA aktualisieren. Sichtbare Version muss 0.5.92.46 sein. Alle Geräte aktualisieren, bevor Meeting-Notizen synchronisiert werden.
5. Today → Termine → Termin anklicken oder Mein Arbeitstag → Tag/Woche → Termin anklicken. Gesprächspunkt hinzufügen, abhaken, Details speichern oder Folgeaufgabe erzeugen. Besprechungsverlauf in Today öffnen.
Kein Worker-Deployment oder DB-Migration erforderlich, sofern .45 vollständig installiert war. Bei einem abweichenden Ausgangsstand den Full Source verwenden.
