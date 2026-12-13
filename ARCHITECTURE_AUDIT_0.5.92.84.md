# Architekturhinweis 0.5.92.84

Diese inkrementelle Version erweitert vorhandene lokale Module:

- Blutdruck: bestehende OMRON-/Heimprotokoll- und Health-Intelligence-Module.
- Life Snapshot: bestehende Personal-Analysis-/Timeline-Auswertung; allgemeine Snapshot-Fülltexte werden unterdrückt.
- Ernährung: bestehender Food-Katalog, Nutrition Intelligence und ingredient-level Daily Dozen Evidence Ledger.

Es wurde keine neue Speicherung, kein Cloud-Aufruf und kein Cloudflare-Worker-Verhalten hinzugefügt. Der Latte ist ein weiteres Food-Preset; zusammengesetzte Nährwerte werden aus dem Produktpulver und dem separat erfassbaren Haferdrink ermittelt. Daily Dozen nutzt nur belegte Zutatenmengen.
