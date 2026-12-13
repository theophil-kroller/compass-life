# Architekturhinweis 0.5.92.85

Der Garmin Sleep Score CSV-Import wurde in den vorhandenen lokalen Health-Importer (`health-import.js`) aufgenommen. Tagesmittel und Tagesminimum werden in die bestehende nächtliche Garmin-Reihe integriert; die existierenden Healthspan-SpO₂-Auswertungen nutzen diese Felder bereits. Die Importansicht hat eine kompakte SpO₂-Karte und zählt nur Werte, die die CSV explizit enthält. Sleep-Score-Wochenaggregate erhalten keine künstlichen Tagesdaten. Keine neue Analysepipeline, kein Cloud-Aufruf, keine Änderung am Cloudflare Worker.
