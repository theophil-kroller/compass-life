# Compass Life 0.5.92.69
Patch auf .68 im Projektstamm mit Unterordnern anwenden. Client neu veröffentlichen. Kein Worker-Update.
Einstellungen → Smart Import → Dateien auswählen → OMRON · Blutdruck → Vorschau bestätigen. Garmin separat bestätigen.
Englischer OMRON-CSV-Export mit Date, Time, Systolic (mmHg), Diastolic (mmHg), Device und TruRead. Einzelwerte werden übernommen, Average wird ausgelassen. Messort bleibt unbekannt. Das bestehende Healthspan-Modell erkennt Duplikate anhand von Datum, Minute und beiden Druckwerten. Identische Messungen innerhalb derselben Minute können deshalb zusammenfallen.
