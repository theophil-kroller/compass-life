# Compass Life 0.5.92.80

Patch über 0.5.92.79 entpacken. Keine Datenmigration. Keine Änderung am Cloudflare-Worker.

- Bestehendes Intelligence-Cockpit um lokale, bereichsübergreifende Analysefenster ergänzt: 7, 14, 28, 42 und 90 Tage.
- Verwendet die vorhandenen Healthspan-, Ernährungs-, Trainings- und Research-Modelle; zeigt Beobachtungs- und Datenabdeckung, fehlende Einträge bleiben fehlend.
- Automatische Analyse nach Tresorfreigabe sowie nach lokal gespeicherten Änderungen; der vorhandene Scheduler wartet auf Inaktivität und berücksichtigt Synchronisation.
- Ausreichend belegte, abgeschlossene 6-Wochen-Blöcke und Quartale werden rückwirkend aus vorhandenen Daten zusammengefasst. Ein Block benötigt mindestens sechs beobachtete Einträge über mindestens zwei Bereiche, ein Quartal mindestens zwölf. Perioden werden nach dem ersten Abschluss nicht durch spätere Importe überschrieben.
- Adaptive Zielprüfung nutzt das vorhandene Research-Wochenziel. Sie macht bei ausreichender Basis einen begründeten Vorschlag; Nutzerziele werden nicht still überschrieben. Ohne mindestens drei belegte Vergleichszeiträume bleibt die Prüfung zurückhaltend.
- Analyse-Cache ist separat AES-GCM-verschlüsselt, gerätegebunden und nicht Teil von Synchronisation oder Backup. Keine Cloud-Abfrage.

Einschränkungen: Diese Stufe aggregiert und bewertet Datenabdeckung, erzeugt noch keine statistische N-of-1-Kausalanalyse und passt operative Ziele nicht automatisch an. HRV-/Schlaf-/Stresswerte stammen aus den vorhandenen Healthspan-Modellen; Garmin-Aktualität richtet sich nach dem jeweils importierten Messdatum. Quartalsauswertungen entstehen nach Quartalsende. Eine geschlossene PWA führt keine dauerhaften Hintergrundjobs aus; verpasste Analysen werden beim nächsten Öffnen nachgeholt.
