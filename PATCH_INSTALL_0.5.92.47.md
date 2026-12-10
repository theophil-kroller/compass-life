# Patch .46 → .47
1. Bestehenden .46-Quellcode und Tresor sichern.
2. Patch-ZIP in die Wurzel des .46-Quellcodes entpacken; gleichnamige Dateien überschreiben. Keine Dateien löschen.
3. Änderungen ins GitHub-Repository übernehmen. Produktionsbuild/GitHub Actions prüfen, bevor die Version produktiv verwendet wird.
4. PWA aktualisieren. Sichtbare Version muss 0.5.92.47 sein. Alle Geräte aktualisieren, bevor Lehrprofile synchronisiert werden.
5. Today → Mein Arbeitstag → Lehrplanung → Lehrprofile → Neues Lehrprofil. Kalendertermin anklicken → Lehrplanung → Profil und Terminart zuordnen. Vorbereitung/Korrektur als Next Action übernehmen; Plantermin und optionale Frist prüfen. Teaching Maintenance in Lehrplanung.
Kein Worker-Deployment oder DB-Migration erforderlich, sofern .46 vollständig installiert war. Bei einem abweichenden Ausgangsstand den Full Source verwenden.
