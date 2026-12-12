# Compass Life 0.5.92.82

## Personal Life Insights & Life Snapshot

- Ein kurzer, vorberechneter Daily Life Snapshot erscheint auf „Heute“. Insights, Wochenreviews, abgeschlossene Sechs-Wochen-Blöcke und persönliche Empfehlungen bleiben im vorhandenen Intelligence-Cockpit; es kommt kein Hauptmenü hinzu.
- Reviews fassen belegte Bereiche in verständlicher Sprache zusammen und nennen Zeitraum, Datenbasis und Messzeitpunkte. Sie verwenden bestehende Compass-Aggregate und lokale Daten.
- Eine Life Timeline speichert Erstfassungen und angehängte Nachträge lokal verschlüsselt. Nachimporte ersetzen alte Einschätzungen nicht. Die Suche filtert lokal die gespeicherten Reviews.
- Aus Arbeits-/Forschungszeit, protokolliertem Befinden und aktuellem Fristenstand werden nur beobachtete Einträge verwendet. Aufgaben erscheinen nur als aktueller Fristenstand, da Compass keine verlässlichen historischen Erledigungszeitpunkte speichert.
- Bei unzureichender Datenbasis bleibt die Einordnung neutral. Fehlende Einträge werden nicht als Nullwerte, schlechte Regeneration oder Zielversagen interpretiert. Es gibt keinen neuen Life Score und keine Kausalbehauptung.
- Die Analyse nutzt den bestehenden Background Scheduler und die bestehende verschlüsselte lokale Personal-Analysis-Ablage. Alte Tageszusammenfassungen und abgeschlossene Perioden können bei geänderten Daten einen nachvollziehbaren Nachtrag erhalten.

## Heute-Frühwarnung

- Die lokale Early-Warning-Berechnung wird nach dem Entsperren sofort angestoßen, statt erst nach dem Öffnen von Insights sichtbar zu werden. Die lokale Anzeige aktualisiert sich nach Abschluss; es wird keine zusätzliche Cloud-Anfrage ausgelöst.

## Ernährung

- „Hofer BIO-Tiefkühlerbsen · Zurück zum Ursprung“ ist als Menüpunkt mit einer geschätzten 75-g-Handvoll ergänzt. Label-Makros und USDA-Schätzwerte für nicht ausgewiesene Ballaststoffe/Mikronährstoffe sind im Datensatz getrennt gekennzeichnet. Die Portion lässt sich in Gramm ändern.

## Einschränkungen

- Snapshot-Texte sind regelbasierte Beobachtungen, keine klinisch validierten Algorithmen. Sie können zeitliche Begleitung, aber keine Ursache belegen.
- Ein täglicher Snapshot entsteht nur bei ausreichender Datenabdeckung. Der Fristenstand ist aktuell; historische Task-Abschlüsse werden nicht rekonstruiert.
- Die Handvoll Erbsen ist nicht gewogen. Hofer weist auf der Produktseite keine Mikronährstoffe oder Ballaststoffe aus; diese werden deshalb als generische Näherungswerte markiert.
- Die Timeline ist auf 2.000 Einträge begrenzt; der verschlüsselte lokale Analyse-Datensatz ist auf 5 MB begrenzt.
- Cloudflare Worker und Server-Schema bleiben unverändert.
