# Compass Life 0.5.91.74 – V-Taper-Gesamtverlauf und frei wählbarer Messzeitraum

## Neue Bedienung unter Insights → Gesundheit & Körper → Dein V-Taper-Fortschritt

- **Letzte Messung** (Standard): Vergleich des neuesten vollständigen Schulter-/Taillen-Messtags mit dem vorherigen Messtag; bewahrt das bisherige Verhalten.
- **Seit Beginn**: Ratio, Prozentänderung, Schulter-/Taillenumfänge und Silhouettenüberlagerung zwischen dem ersten vollständigen und dem jüngsten Smart-Tape-Messtag.
- **Zeitraum wählen**: Start- und Enddatum direkt aus tatsächlich vorhandenen vollständigen Smart-Tape-Messtagen wählen; dieselben Kennzahlen und Konturen beziehen sich auf diese beiden Daten. Gleiches/vertauschtes Datum ergibt keine künstlichen Differenzen, sondern einen Hinweis.
- **Immer sichtbare Gesamtbilanz:** Ratio-Gesamtveränderung in %, absolute Schulter-/Taillenumfänge in cm, Beginn/Ende und Anzahl der vollständigen Messtage, unabhängig vom aktiven Vergleich.
- **Verlaufskurve** über alle vollständigen Messtage, ein Punkt pro Datum; mehrere vollständige Check-ins am selben Tag verwenden nur den letzten für die Tagesanzeige. Kein geschätzter Zwischenwert.
- **Messqualität:** Schulter und Taille werden je Check-in weiterhin nur bei identischem Zeitpunkt, Quelle, Methode und Protokoll zusammengefügt; fragwürdige Einzelwerte werden ausgeschlossen. Die Silhouette bleibt eine modellierte Darstellung aus Umfängen, kein Körperscan und kein Beweis für Muskelzuwachs.
- **Datenhaltung:** Alle neuen Umschalter/Datumsfelder beeinflussen ausschließlich die aktuelle Anzeige. Keine Änderung/Neuberechnung der gespeicherten Messwerte, kein Vault-Formatwechsel, keine Cloudflare-Worker-Migration.
- Die gewählten Daten beeinflussen die V-Taper-Vergleichswerte; die daneben angezeigten Kontextkarten zu Training, Gewicht und Ernährung folgen weiterhin der darüberliegenden allgemeinen Insights-Zeitauswahl.

## Deployment

Den Patch 0.5.91.73 → 0.5.91.74 im GitHub-Repository-Root auf den exakten Vorgängerstand anwenden oder diesen Full Source verwenden, anschließend GitHub Pages Build/Deploy. Der Cloudflare-Worker wurde in dieser Version nicht verändert und muss dafür nicht neu ausgerollt werden. Bestehenden Tresor weder löschen noch zurücksetzen.

## Teststand

- Neue gezielte Tests: 7/7, gemeinsam mit sechs bestehenden V-Taper-Tests 13/13 erfolgreich.
- Volle Suite: 2507 Tests, 2440 bestanden, 67 fehlgeschlagen. Die Fehlernamen sind exakt dieselben 67 wie beim unveränderten Vorgänger 0.5.91.73 (2500 Tests, 2433 bestanden, 67 fehlgeschlagen).
- Importgraph: 320 JavaScriptmodule, keine fehlenden relativen Imports; Syntaxprüfung der geänderten JS-Dateien erfolgreich.
- CI-Release-Tests: 33/33 erfolgreich.
- Vite-Produktionsbuild lokal nicht ausführbar: Abhängigkeit `vite` ist nicht installiert; GitHub Actions installiert sie beim Deployment.
- Echte Nutzer-Messdaten und Produktivdeployment konnten hier nicht getestet werden; Tests beruhen auf anonymen synthetischen Vier-Tage-Daten.
