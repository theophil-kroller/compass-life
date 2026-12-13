# Architektur-Audit 0.5.92.93

- **Navigation:** Die bestehende Extended-Schnellleiste wird um einen direkten Einstieg in die vorhandene Planungsgruppe erweitert. Es entsteht kein neues Navigationsmodell. Die existierende Next-Actions-Ansicht wird als erster Eintrag der Gruppe genutzt.
- **Health:** Der vorhandene `healthspanView191` und der bestehende Longevity-/Health-Score werden weiterverwendet. Der Score steht im Überblick vor dem Early-Warning-Hinweis. Die kompakte Anzeige nutzt weiterhin `earlyWarning211`; es gibt keinen zusätzlichen Score und keine neue Warnlogik.
- **Trainingsdiagramme:** Muskelgruppen und Volumenwerte stammen weiterhin aus `ANATOMY_REGIONS` und `volume277`. Die Anzeige dekodiert nur Legacy-URL-Escapes und erhöht den Kontrast.
- **Performance / Datenschutz:** Keine neuen Berechnungen beim Öffnen, keine Cloud-Anfragen, keine Worker-Änderungen. Vorhandene Rohdaten und verschlüsselte lokale Daten bleiben unverändert.
- **Migration:** Keine Datenmigration erforderlich.
