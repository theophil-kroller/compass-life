# Compass Life – Architecture Update 0.5.92.81

Ausgangspunkt bleibt der Audit in 0.5.92.78 und die Zyklusaggregation aus 0.5.92.80.

## Umsetzung

- Die bestehende Intelligence-Synthese verarbeitet die vorhandenen Healthspan-Mediane und Baselines für HRV, Schlaf, nächtlichen Stress, Ruhepuls und Body Battery.
- Trends vergleichen die letzten sieben Tage mit der vorhergehenden persönlichen 28-Tage-Baseline. Die Mindestabdeckung (4/14 Tage) stammt aus dem vorhandenen Healthspan-Modell.
- Eine 1,5×-Baseline-MAD-Schwelle (bei MAD=0 ersatzweise 10 % der Baseline) filtert nur Anzeige-Rauschen. Sie löst keine Diagnose und keine automatische Trainingsänderung aus.
- Freshness hängt am Messzeitpunkt. Garmin-Importzeit ist kein Messzeitpunkt. Bei Tagesdaten ohne Uhrzeit bleibt die Anzeige auf Kalendertag beschränkt.
- Morgen-, Abend- und andere Blutdrucksitzungen behalten getrennte Freshness-Kanäle.
- Der Today-Hinweis ergänzt die vorhandene Proactive Intelligence nur bei zeitnaher Messung, materialem Einzelfaktor und mindestens einem dokumentierten Trainingstag. Ein vorhandener Hinweis hat Vorrang. Die Empfehlung bleibt bewusst vorsichtig.
- Ernährung und Training werden im selben Hinweis als beobachteter Zeitraumskontext gezeigt, nicht als Ursache des physiologischen Trends.
- Keine neue Score-Logik, keine neue Navigation, kein Worker-Endpunkt. Die Daten bleiben im bestehenden verschlüsselten Offline-Analysecache.

## Grenzen

- Keine multivariate oder kausale N-of-1-Analyse.
- Keine automatische Änderung von Fitness-, Ernährungs- oder Forschungszielen; die vorhandene Research-Zielprüfung bleibt ein Vorschlag.
- Ein Date-only-Messwert kann nicht präzise in „unter 24 Stunden“ fallen; Compass markiert diese Genauigkeitsgrenze.
- Der Tageshinweis bewertet höchstens einen isolierten Trend und ist kein medizinischer Frühwarnbefund.
