# Compass Life 0.5.91.75 – Trainings-/Körperdaten-Abgleich und V-Taper-Einordnung

## V-Taper: neue Einordnungsskala

- **Immer aktuell**: die Einordnung nutzt die neueste vollständige Smart-Tape-Messung mit Schulter und Taille aus demselben Check-in, unabhängig davon, welchen früheren Vergleichszeitraum du oben auswählst.
- **Fünf beschreibende Compass-Bereiche (keine wissenschaftlichen Normen):** unter 1,15 = wenig ausgeprägt; 1,15–<1,25 = leicht; 1,25–<1,35 = moderat; 1,35–<1,45 = deutlich; ab 1,45 = stark ausgeprägt. Die numerischen Grenzen sind transparent als redaktionelle Orientierung definiert, keine Gesundheitsklassen, keine Attraktivitätsrangliste, keine medizinische Zielvorgabe.
- Lesbare navy-goldfarbene Skala mit aktuellem numerischen Messwert, markiertem Standort, letzter gültiger Messung, dem nächsthöheren Orientierungsbereich sowie ausklappbarer Erklärung.
- Die Zahl 1,618 wird ausdrücklich nicht als wissenschaftlich bewiesenes Ideal dargestellt; Schulter-/Taillen-**Umfänge**, nicht gemessene Körperbreiten, werden verglichen.
- **Referenz zur Einordnung, nicht zur Normsetzung:** ANSUR II (US Army, 2010–2012), sekundäre Aufbereitung unter https://vtapermax.app/guides/average-shoulder-to-waist-ratio/ . Das ist keine repräsentative Norm für alle Erwachsenen.

## Geräte-Journal / Krafttraining / Körpermessungen

- Das verschlüsselte Geräte-Journal synchronisiert nicht nur GTD-Aufgaben, sondern auch bestätigte Krafttrainingssätze und das Smart-Tape-Journal, **sofern** auf beiden Geräten ein gültiger Geräte-Mirror eingerichtet ist und dieselbe verschlüsselte Cloud-Sektion genutzt wird.
- Zusammenführung von geführten Krafttrainingssitzungen nach stabiler Session-ID, Übung und Satz. Frühere unvollständige Offline-Snapshots dürfen bereits bestätigte Sätze nicht stillschweigend entfernen.
- Veränderte Einträge lösen den Journal-Abgleich frühzeitig aus, statt auf längere Inaktivität zu warten. Cloud-Success-Status erst nach überprüfter Cloud-Rücklese.
- Insights → Körper und Krafttraining zeigt lokal erfasste Workout-/Smart-Tape-Bestände, Cloud-Erfolgszeitpunkt und eine manuelle Abgleichmöglichkeit; Probleme bei der Einrichtung des privaten Gerätemirrors werden deutlich.
- Ein importierter Messtag ohne vollständiges Schulter-/Taillen-Paar (z. B. einzelner Termin 28.11.) wird unterhalb der V-Taper-Gesamtgrafik inklusive Ausschlussgrund angezeigt. Rohdaten werden weder erfunden noch gelöscht.

## Datenschutz / Migration / Deployment

- Bestehende Daten und verschlüsselter Tresor bleiben erhalten; keine Migration des Tresorformats und keine Cloudflare-D1-Migration. Für diese Version sind keine Worker-Dateien verändert.
- Patch 0.5.91.74 → 0.5.91.75 im Repository-Root auf Version 0.5.91.74 anwenden, dann GitHub Pages aktualisieren. Die Cloud-Synchronisierung selbst erfordert gültige Anmeldung, Netzwerk und korrekt verbundenen privaten Geräteschlüssel. Der Patch kann keinen Cloud-Abgleich erzwingen, wenn die Geräte bisher unterschiedliche Schlüssel oder Konten verwenden.
- Kein Test mit echtem Tresor oder live Cloudflare-Produktivzugang wurde ausgeführt. Vor manueller Wiederherstellung / Neuverknüpfung der Geräte ein verschlüsseltes Backup sichern. Weder Browser-Website-Daten noch Tresor löschen.

## Teststand

- 17 gezielte Release-Tests aus 0.5.91.74/0.5.91.75 bestanden (13 bestehende und 4 zusätzliche V-Taper-Skalentests).
- Vollständige JavaScript-Testsuite: 2517 total, 2450 bestanden, 67 fehlgeschlagen. Exakt dieselben 67 Fehlertitel wie bei Version 0.5.91.74 (2507 total, 2440 bestanden, 67 fehlgeschlagen), keine Regression.
- Importgraph erfolgreich: 321 JS-Module, keine fehlenden relativen Imports; Syntaxprüfung der geänderten JS-Dateien erfolgreich.
- 33/33 Deployment-Prüfungen erfolgreich.
- Ein eigenständiger Vite-Produktionsbuild konnte hier mangels installierter Vite-Abhängigkeit nicht ausgeführt werden; erfolgt über die vorgesehene GitHub-Actions-Pipeline.
