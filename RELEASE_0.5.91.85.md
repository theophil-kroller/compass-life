# Compass Life 0.5.91.85 · Sicherer Hauptgerätewechsel

Der verschlüsselte Cloud-Tresor kann bei der Wiederherstellung eine ältere `privateDeviceMirror.mode=receiver`-Rolle enthalten. Das führt in Version 0.5.91.84 auf neuen Rechnern zu einer irreführenden Meldung „Lokales Speichern fehlgeschlagen: ... Lesemodus“. Dieses Release ergänzt unter Einstellungen → Geräteabgleich den Button **„Diesen Computer als Hauptgerät übernehmen“** für eingerichtete Empfangsgeräte.

## Sicherheitsablauf
1. Auf dem bisherigen Hauptgerät alle Import-/Finanzänderungen abschließend synchronisieren und Compass dort schließen. Eine verschlüsselte Backup-Datei zusätzlich herunterladen.
2. Auf dem neuen Computer denselben Cloud-Account und Tresor öffnen; den **Gesundheitsdaten-Abgleich** ausführen und prüfen, ob der Stand vollständig ist.
3. Button „Diesen Computer als Hauptgerät übernehmen“ wählen und die explizite Rückfrage bestätigen. Compass prüft Finance und Health gegen exakt dieselben entschlüsselten Cloud-Inhalte wie im lokalen Tresor. Abweichungen / fehlende Cloud-Stände brechen ohne Übernahme ab.
4. Erst dann werden identische verschlüsselte Inhalte mit Cloud-CAS erneut bestätigt, wobei sich die Cloud-Versionsnummern erhöhen; vorheriges Hauptgerät wird durch alte Version beim nächsten Schreiben blockiert, falls es nicht explizit neu eingerichtet wird.
5. Nach Bestätigung schreibt dieses Gerät neue Finanz-/Garmin-Importe als Hauptgerät. Auf dem alten Gerät später ein verschlüsseltes Backup anfertigen und es als Empfangsgerät neu einrichten; **nicht** Cloud-Daten löschen.

## Grenzen
- Dies ist eine Übernahme eines einzelnen Schreibgeräts, **keine** konfliktfreie Multi-Writer-Synchronisierung der Finanz- und Gesundheitsimporte.
- Die Übernahme garantiert nicht, dass nicht synchronisierte Änderungen des alten Hauptgeräts bereits in der Cloud liegen. Vorherigen Hauptrechner deshalb unbedingt zuerst abgleichen.
- Da zwei Cloud-Bereiche nacheinander bestätigt werden, kann bei Netzfehler ein Teil bereits eine neue Cloud-Version haben, während die lokale Rolle Empfangsgerät bleibt. Erneuter sicherer Versuch möglich; keine Daten werden gelöscht.
- Im Hintergrund laufende alte Versionen können als Hauptgerät noch lokale Daten verändern; um Konflikte zu vermeiden, alle Geräte aktualisieren und das bisherige Hauptgerät während der Übernahme schließen.
- Workout-/Ernährungsjournal wird separat zusammengeführt; die neue Funktion repariert nicht alle alten Sync-/Arbeitszeitprobleme.
