# Compass Life – Architecture Audit 0.5.92.78

## Geprüfter Quellstand

Geprüft wurde der Client-Quellstand 0.5.92.77 vor dieser Änderung. Die Anwendung ist eine lokale PWA mit einem zentralen UI-/App-Orchestrator (`client/src/main-full-v57759402510.js`), vielen spezialisierten ES-Modulen und einem separaten Cloudflare-Worker für Konto, Synchronisation und ausgewählte Schnittstellen.

## Inventar der Bereiche

| Bereich | Vorhandene Umsetzung | Einordnung |
|---|---|---|
| Alltag & GTD | Heute, Inbox, Pläne, Menschen, Wochenreview, Projekte, Fristen, Kalender, Mein Arbeitstag und Arbeitszeit | Operativer Kern. Speicherung im lokalen Tresor; tägliche Menüs sind von Insights-Modulen getrennt. |
| Intelligence-Navigation | Übersicht & Intelligence (Life Balance, Wochenkompass, Kapazität, Zusammenhänge, Explore, Life Report), Gesundheit & Körper, Leben & Orte, Zeit & Produktivität, Datenquellen | Viele Unterseiten sind eigenständige Detailansichten. Die Navigation ist bereits gruppiert; eine weitere Cockpit-Ebene wäre redundant. |
| Health Intelligence | Healthspan mit Frühwarnung, Blutdruck, HRV, Stress, Schlaf, Body Battery, Recovery, Longevity, Laborarchiv, chronischen Risiken, Experimenten, Referenzen, Körper und Aktivität | Die vorhandenen Module berechnen und präsentieren jeweils fachbezogene Perspektiven. Teile greifen dieselben importierten Garmin-/OMRON-Werte auf. |
| Proactive Intelligence | Lokale Hinweise für Heute, unter anderem aus der Health-Snapshot-Engine und dem Forschungszeitmodell | Bereits eine Synthese nahe an der operativen Oberfläche. Keine gesonderte Cloud-Abfrage beim Öffnen. |
| Nutrition Intelligence | Ernährungstagebuch, Tageszusammenfassung, Daily Dozen, Nährstoffe, Verläufe, Timing, Zusammenhänge, Mensa und Coach | Mehrere Detailansichten über dasselbe Journal. Fehlende Einträge werden ausdrücklich nicht als Nullaufnahme interpretiert. |
| Fitness Coach | V-Taper Coach, Übungen/Sätze, Guided Workouts, Kraftverlauf und Adaptive Hypertrophy Intelligence | Training und Health-Kontext sind verbunden. Sechs-Wochen-Volumenanalyse und Messzeitpunkte sind bereits vorhanden. |
| Recovery | Recovery-Ideen und -Termine; Health-Recovery, Schlafdefizit, Stress, Body Battery und Belastungstrends | Recovery erscheint in verschiedenen fachlichen Ansichten. Ein gemeinsames, versioniertes Aggregat für alle Fachbereiche existiert noch nicht. |
| Body Composition | Fitdays, Smart Tape, Körperumfänge, Transformation, Körperanalyse und Ernährungskontext | Mehrere Perspektiven verwenden teils dieselben Messreihen und berechnen ihre Darstellungen in der jeweiligen Ansicht. |
| Research & Work | Arbeitszeit, Zeitjournal, Produktivität, Dissertation-/Research-Cockpit, Kapazität, Teaching-/Projekt-Intelligence und Life Balance | Teils dieselben Kalender- und Zeitjournaldaten, aber unterschiedliche Fragen und Zeiträume. Die Berechnungen sind nicht zentral inkrementell orchestriert. |
| Bestehende Aggregation | `healthspanModel191`, `createSnapshotEngine213`, `healthInputs277`, Recovery-/Cardio-/Nutrition-/Work-Modelle | Die Snapshot-Engine bündelt bereits Health-Indikatoren und hält einen Fingerprint der Eingaben vor. Mehrere Detailmodelle werden beim Öffnen ihrer Ansichten separat berechnet. |
| Lokale Jobs | Health-Snapshot bisher per `requestIdleCallback`/Timer; einige Importe und UI-Bereiche nutzen eigene verzögerte Aufgaben | Kein zentraler Scheduler, keine gemeinsame Deduplizierung oder zentrale Pausenregel für Analysejobs. |
| Synchronisation | GTD-Sync nach Eingabepause, separater Journal-/Kalenderabgleich, verschlüsselte Cloud-Wiederherstellung und lokaler Tresor | Cloud-Sync verwendet bereits Quiet-Time-Regeln. Analysen waren davon nicht koordiniert. Worker wurde in 0.5.92.78 nicht geändert. |

## Gefundene Reibungspunkte

1. **Doppelte Berechnung auf Abruf:** Health-Snapshot und Healthspan-Detailansichten können ähnliche Quellreihen erneut verarbeiten. Nutrition-, Recovery-, Körper- und Work-Ansichten berechnen ihre Modelle oft erst beim Rendern. Das ist keine doppelte Speicherung, aber wiederholte Arbeit.
2. **Kein gemeinsamer Analyse-Lebenszyklus:** Fachmodule besitzen eigene Berechnungs- und Aktualisierungspfade. Ein übergreifender 7/14/28/42/90-Tage- und Quartalszyklus mit inkrementellen Invalidierungen ist noch nicht vorhanden.
3. **Mehrere Interpretationsebenen:** Life Balance, Wochenkompass, Healthspan/Proactive und spezialisierte Insights können dieselbe Entwicklung aus unterschiedlicher Perspektive zeigen. Die spezialisierte Navigation ist wertvoll; ein zusätzliches redundantes Dashboard wäre es nicht.
4. **Datenaktualität:** Die Health-Snapshot-Engine signiert importierte Quellenwerte und nutzt bestehende Messzeit-Logik. Die einzelnen Fachansichten haben unterschiedliche Quellabdeckung und Aktualitätsdarstellung.
5. **Geschlossene PWA:** Dauerhafte Hintergrundausführung ist nicht verlässlich. Nach Rückkehr in die App müssen fällige Analysen wieder angestoßen werden.

## Implementierung 0.5.92.78

- Neuer lokaler Scheduler `analysis-scheduler-v059278.js`: dedupliziert Jobs nach Schlüssel, führt sie einzeln aus, wartet bei Interaktion, unsichtbarem Tab, aktivem Formular, Cloud-Sync oder Cloud-Backup und setzt sie bei Rückkehr fort.
- Die vorhandene Health-Snapshot-Engine wird durch den Scheduler gestartet. Ihre bisherigen Modellfunktionen und ihre Fingerprint-/Cache-Logik bleiben maßgeblich; es entsteht keine parallele Health-Berechnung.
- Scheduler-Status wird separat AES-GCM-verschlüsselt im lokalen IndexedDB-Tresor gespeichert. Er wird nicht in Datensatz-Synchronisation oder Cloud-Wiederherstellung aufgenommen.
- Gesundheits-Snapshot bleibt die bestehende separate, verschlüsselte lokale Ablage. Sie bleibt wegwerfbarer Cache und keine zusätzliche Nutzerdatenquelle.
- Jobs laufen nur, solange Compass geöffnet und der Tresor entsperrt ist. Der Scheduler holt beim nächsten Start fällige Arbeit über die bestehende Snapshot-Engine nach. Akute bestehende `refreshNow`-Aufrufe werden nicht verzögert.
- Versionen Client/Build 0.5.92.78; Worker unverändert.

## Bewusst noch nicht umgesetzt

Der Audit bildet die Basis, ist aber keine Behauptung, dass alle strategischen Punkte dieses Auftrags schon fertig sind. In diesem Build gibt es noch **keine** zentral konsolidierten bereichsübergreifenden Aggregate für Nutrition, Training, Körper, Arbeit und Research; keine automatisch ausgewerteten rollierenden Analysezyklen oder Quartalsstrategie; keine adaptive Ziel-Engine; keine gemeinsame Proactive-Synthese aus allen Fachbereichen; und keine Web-Worker-Ausführung. Die vorhandenen Ansichten bleiben erhalten. Diese Schritte benötigen eigene, rückwärtskompatible Inkremente, die vorhandene fachliche Berechnungen wiederverwenden und ihre Datenqualität nicht überzeichnen.

Die Scheduler-Metadaten protokollieren nur zuletzt abgeschlossene Jobnamen und Zeitpunkte. Historische Empfehlungen werden durch diesen Scheduler nicht neu geschrieben. Die bestehende Health-Snapshot-Engine selbst kann bei einem ausdrücklichen Importereignis synchron aktualisieren; das ist weiterhin der zeitkritische Ausnahmeweg.
