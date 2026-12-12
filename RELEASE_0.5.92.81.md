# Compass Life 0.5.92.81

Patch über 0.5.92.80 entpacken. Keine Datenmigration. Keine Änderung am Cloudflare-Worker.

- Persönliche Trends im Intelligence-Cockpit ergänzen die 7-Tage-Mediane für HRV, Schlaf, nächtlichen Stress, Ruhepuls und Body Battery beim Aufwachen um den Vergleich zur jeweils vorherigen 28-Tage-Baseline.
- Trends werden erst bei mindestens 4 aktuellen und 14 Baseline-Messtagen gezeigt. Eine robuste MAD-Schwelle filtert kleine Ausschläge; sie ist ausdrücklich kein medizinischer Referenzbereich.
- Datenaktualität wird nach tatsächlichem Messzeitpunkt ausgewiesen: unter 24 Stunden, 1–3 Tage, 4–7 Tage, über 7 Tage. Wenn eine Quelle nur das Datum liefert, zeigt Compass keine erfundene Uhrzeit oder 24-Stunden-Genauigkeit.
- Blutdruck-Freshness bleibt nach Morgen, Abend und sonstigen Messzeiten getrennt.
- Die Heute-Ansicht kann höchstens einen kurzen bereichsübergreifenden Hinweis ergänzen. Er setzt einen ausreichend belegten persönlichen Trend, zeitnahen Messstand und dokumentiertes Training voraus; vorhandene Warnungen und andere Hinweise haben Vorrang.
- Jeder Hinweis nennt Datenbasis, Messzeitpunkt und Unsicherheit. Fehlende oder alte Werte werden nicht als Erholungssignal interpretiert; Gesundheitsindikatoren werden nicht zu einem zusätzlichen Score addiert.

Bestehende Analysezyklen und verschlüsselter Local-First-Cache bleiben erhalten. Die adaptive Research-Zielprüfung bleibt eine Empfehlung und überschreibt keine Nutzerziele.

Einschränkungen: Persönliche Vergleiche und robuste Anzeigefilter sind keine klinisch validierten Entscheidungsregeln. Keine Kausal- oder N-of-1-Analyse; zeitliche Begleitung belegt keinen Zusammenhang. Date-only-Werte können nicht zuverlässig in Stundenklassen eingeordnet werden.
