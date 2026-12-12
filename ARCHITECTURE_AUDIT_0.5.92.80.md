# Compass Life – Architecture Audit 0.5.92.80

## Auditbasis

Ausgangspunkt ist der Audit von 0.5.92.78. Der Build 0.5.92.79 ergänzte die getrennte Morgen-/Abend-/Tagesauswertung des Blutdrucks. In 0.5.92.80 wurde die vorhandene lokale Analysekoordination um bereichsübergreifende Zyklen erweitert.

## Bestehende Ebenen und Wiederverwendung

| Ebene | Bestehende Bausteine | Rolle in 0.5.92.80 |
|---|---|---|
| Operativ | Heute, GTD/Inbox, Kalender, Workday, Ernährungstagebuch, Fitness Coach, Journal | Unverändert; tägliche Menüs führen keine neuen Aggregationen synchron beim Öffnen aus. |
| Analytisch | `healthspanModel191`, `nutritionTrendsIndex`, `strengthPeriod`, `researchBalance215`, `intelligence213` | Wiederverwendet für bestehende Gesundheits-, Ernährungs-, Trainings- und Forschungsmodelle. |
| Scheduler | `analysisScheduler278` | Analysen starten nach Tresorfreigabe bzw. lokaler Speicherung, werden nach Inaktivität ausgeführt und warten bei aktiver Interaktion oder Synchronisation. |
| Verschlüsselter Cache | Vault AES-GCM Datensätze | Neue abgeleitete Zyklusdaten liegen verschlüsselt, gerätegebunden und getrennt von Backup/Sync. |
| Synthese | Bestehendes Intelligence-Cockpit | Zyklen als kompakte Ergänzung; kein neuer Navigationspunkt und kein paralleles Dashboard. |

## Implementierte Zyklen

- Rollierende 7-, 14-, 28-, 42- und 90-Tage-Fenster.
- Rückwirkende Zusammenfassung belegter Sechs-Wochen-Blöcke; Blockausrichtung wird beim ersten Zyklus aus dem frühesten beobachteten Datum abgeleitet und danach im lokalen Cache stabil gehalten.
- Rückwirkende Quartalszusammenfassungen ab dem ersten verfügbaren Beobachtungsquartal.
- Ein abgeschlossener Block wird nicht durch spätere Datenimporte überschrieben.
- Berücksichtigt werden protokollierte Ernährung, klassifizierte Kraftsätze, vorhandene HRV-/Schlaf-/Stress-/Ruhepuls-/Body-Battery-Werte, BP-Sitzungen, Gewicht und dokumentierte Forschungszeit.
- Mess- und Protokollabdeckung wird getrennt ausgewiesen. Leere Tage ergeben keine Nullwerte.
- Adaptive Zielprüfung nutzt das vorhandene Research-Wochenziel und gibt bei ausreichender Basis eine nachvollziehbare Überprüfungsempfehlung aus; strategische Nutzerziele und medizinische Grenzwerte werden nicht automatisch verändert.

## Verbleibende Lücken

- Es gibt noch keine persistente, inkrementell invalidierte Tagesaggregattabelle; die bestehenden Modelle bilden die Grundlage und der Scheduler erstellt daraus die Fenster. Der Ernährungstrendindex besitzt bereits seine eigene inkrementelle Cache-Logik.
- Keine statistische N-of-1-Kausalanalyse; Korrelationen werden in dieser Version nicht behauptet.
- Kein automatisches Ändern operativer Zielwerte. Die erste Zielprüfung bleibt eine Empfehlung, bis genügend längsschnittliche Evidenz und sichere Guardrails für echte Anpassungen vorliegen.
- Kein dauerhafter Hintergrundlauf einer geschlossenen PWA. Beim nächsten Öffnen werden verpasste Analysen nachgeholt.
- Datenaktualität wird aus den Messdaten der Quellmodelle übernommen. Garmin-Werte können wegen des manuellen Imports veraltet sein; fehlende oder alte Werte sind keine Readiness-Aussage.
- Geplante Arbeitszeit, Kalenderblöcke und nicht bestätigte Aktivitäten werden nicht als tatsächlich geleistete Arbeit/Forschungszeit gewertet.

## Sicherheit und Performance

- Keine Cloud-Abfrage beim Öffnen des Intelligence-Cockpits.
- Keine Änderung am Cloudflare-Worker.
- Abgeleiteter Zyklus-Cache separat AES-GCM-verschlüsselt; nicht im normalen Vault-Export.
- Scheduler dedupliziert den Analysejob und stellt ihn bei Interaktion oder Synchronisation zurück.
- Production Build, Importgraph, Named-Import-Prüfung, Worker-Syntax und Release-Test-Suite wurden in 0.5.92.80 ausgeführt; Ergebnisse stehen in `TESTRESULTS_0.5.92.80.txt`.
