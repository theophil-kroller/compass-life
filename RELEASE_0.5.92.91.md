# Compass Life 0.5.92.91

## Wiederhergestellte Dashboards und schnellere Health-Ansicht

- V-Taper/Körperentwicklung, der bestehende Trainingsverlauf und die Anatomie-Muskelansicht sind wieder direkt über die passenden Bereiche erreichbar. Der lokale Journalabgleich bleibt eingeklappt hinter den Diagrammen.
- Health-Unterbereiche berechnen ihre umfangreichen Diagramme erst beim Öffnen des jeweiligen Bereichs. Die 365-Tage-Messreihen werden nicht mehr beim ersten Render der Übersicht aufgebaut.
- Nocturnal Cardiac Strain, Messreihen und Episoden erscheinen nur, wenn dafür Messdaten vorhanden sind. Leere Nachtpuls- und Begleitplots werden ausgelassen.
- SpO₂-Nachtmittel und Nachtminimum bleiben als Recovery-Charts sichtbar, sobald importierte Messwerte vorhanden sind.
- Blutdruck-Farbdiagramme stehen vor den numerischen Einzelmessungsdetails. INTERHEART hat eine Herzgrafik und eine kurze Einordnung der Punktzahl.
- Der Datenstand-Block wird nur in der Health-Übersicht und nur dann gezeigt, wenn Messstände oder ein Importzeitpunkt vorhanden sind.

## Einschränkungen

- Nocturnal Cardiac Strain beruht weiter auf einem explizit importierten mittleren Schlafpuls; andere Werte werden nicht als Ersatz verwendet.
- Der Wechsel von Health-Unterbereichen bleibt an die bestehende Navigation gebunden; keine Hintergrundberechnungen oder Worker wurden ergänzt.
- Responsive Darstellung wurde durch automatisierte Strukturtests und den Produktionsbuild geprüft. Ein echter mobiler Browserlauf war in dieser Umgebung nicht verfügbar.
