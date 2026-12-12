# Compass Life 0.5.92.77

Patch über 0.5.92.76 entpacken. Keine Datenmigration. Vorhandene Guided Workouts bleiben unverändert.

- Adaptive Hypertrophy Intelligence im V-Taper Coach mit Growth, Consolidation, Maintenance und Recovery. Die Modi beruhen auf transparenten Heuristiken und sind keine klinisch validierten Entscheidungsregeln.
- Compass speichert die Messzeitpunkte von Garmin-Wellnesspunkten. Für zusammengefasste Schlaf- und HRV-Werte verwendet es das Ende des Schlafintervalls. Blutdruck nutzt Messdatum und Messzeit. Blutdruck nutzt Messdatum und Messzeit. Bei tagesbasierten Quellen ohne Uhrzeit zeigt Compass „Uhrzeit fehlt“ und verwendet den Eintrag nicht als aktuellen Erholungswert. Zeitfenster lassen sich im Coach konfigurieren.
- Das aufklappbare Diagramm wertet sechs Kalenderwochen aus bereits zusammengeführten Garmin- und Guided-Workout-Sätzen aus. Es zeigt direkte, indirekte und gekennzeichnete Aufwärmsätze. Nicht klassifizierte Sätze bleiben ausgewiesen. Wenn der Garmin-Export keine Aufwärmkennzeichnung enthält, zeigt Compass diese als nicht erfasst.
- MV/MEV/MRV beginnen als allgemeine illustrative Werte von 4/8/16 direkten Sätzen pro Woche. Sie sind keine individuellen Messwerte oder Überlastungsdiagnose. Die grüne/goldene/graue/rote Farbfläche ist ein grober Orientierungsrahmen.
- Workout-Empfehlungen bewahren Gesundheitsdaten, deren Messalter, Trainingsempfehlung, RIR-Vergleich und tatsächliche Sätze im jeweiligen Guided-Workout-Snapshot. Spätere Importe schreiben alte Empfehlungen nicht um.
- Diese Regeln sind sportwissenschaftlich inspirierte persönliche Heuristiken. Ernährung ist sichtbarer Kontext und verändert den Modus nicht automatisch. Bei fehlenden physiologischen Messzeiten nutzt Compass persönliche Satzvergleiche oder stabilisiert das Training, statt Erholung anzunehmen.
- Der Cloudflare Worker wurde nicht geändert.
