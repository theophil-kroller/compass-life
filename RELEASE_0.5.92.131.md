# Compass 0.5.92.131

## Änderungen

- Ergänzt das Menü um Kartoffelcremesuppe, klassisches Panna cotta, Blutorangen-Panna-cotta-Kuchenstück und „Veg. Wintergenuss Wirsi“.
- Ergänzt Landliebe Grießpudding Zimt als kleinen 125-g-Becher mit den Hersteller-Nährwerten.
- Fügt im eingeklappten Bereich „GPT-Lebensrückblick vorbereiten“ auf der Datensynchronisationskarte einen manuellen Export hinzu. Der Export enthält einen strukturierten Prompt und eine begrenzte Auswahl an Gesundheits-, Ernährungs-, Arbeits-, Trainings- und Vorschau-Daten. Finanzdaten werden nicht exportiert. Er wird erst nach dem Klick erzeugt.
- Beim Auslösen wird eine JSON-Datei heruntergeladen und der vollständige Prompt samt Daten in die Zwischenablage kopiert, sofern der Browser dies erlaubt.

Die Rezeptwerte für die Bad-Blumau-Gerichte sind als grobe Schätzungen markiert. „Veg. Wintergenuss Wirsi“ verwendet den vom Nutzer genannten Namen. Zutaten über Wirsing und möglicherweise Dinkel hinaus sind nicht bestätigt.

## Prüfung

- `tests/compass-0592131-food-life-review.test.mjs` prüft Menüeinträge, Standardportionen, Herstellerwerte und den datensparsamen Export.
