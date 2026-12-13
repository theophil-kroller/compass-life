# Compass Life 0.5.92.84

## Änderungen

- OMRON-Einträge ohne explizite Messortangabe werden in der Auswertung als Heimmessungen behandelt; der Importdialog startet mit „Zuhause“ vorausgewählt. Bestehende Datensätze werden nicht umgeschrieben.
- Blutdruck bleibt nach Morgen- und Abendmessung getrennt darstellbar. Die Interpretation verwendet die vorhandenen Heimprotokoll- und Referenzlogiken.
- Der Life Snapshot auf „Heute“ zeigt nur noch einen konkreten persönlichen Trend mit Beobachtung und Handlungshinweis. Allgemeine Sätze über Dokumentationsabdeckung werden ausgeblendet. Historische Snapshot-Datensätze bleiben erhalten.
- Neues Lebensmittel „Mushroom Latte · smaints Chaga & Shiitake“ für das Menü: Standardportion 1 Messlöffel, 100 ml Hofer My Vay Haferdrink, 500 ml Wasser und Stevia nach Geschmack. Wasser und Haferdrink sind getrennte, editierbare Mengen.
- Produktmakros je Messlöffel und Haferdrink-Mikronährstoffe werden getrennt aggregiert. Vitamin C und Extraktmengen werden aus dem Nutzeretikett je Messlöffel abgeleitet. Unbekannte Pulver-Mikronährstoffe bleiben unbekannt.
- Daily Dozen erfasst nur 500 ml belegtes Wasser und die etikettierte Ingwermenge als anteilige Gewürzmenge. Keine Gutschrift für Hülsenfrüchte, Obst, Beeren oder Chaga-/Shiitake-Extrakte.

## Datenhinweis

Die Standardportion ergibt rund 67 kcal bei 100 ml Haferdrink: 19 kcal für das Pulver laut Händlerangabe plus rund 48 kcal aus dem Haferdrinketikett. Das ist eine Quellenkombination, kein Laborwert. Die Vitamin-C- und Extraktmengen stammen aus dem Fotoetikett (Tagesdosis 2 Messlöffel; für die Standardportion halbiert). Eine Änderung der Haferdrinkmenge aktualisiert die Nährwertaggregation.

## Grenzen

Die App formuliert aus diesen Angaben keine medizinische Diagnose. Das OMRON-Heim-Mapping ist eine Interpretationsregel und verändert die Rohdaten nicht. Die vorhandenen Vite-Hinweise zu gemischten statischen/dynamischen Imports und zur Größe des Hauptchunks bestehen fort.
