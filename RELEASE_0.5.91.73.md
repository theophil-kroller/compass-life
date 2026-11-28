# Release 0.5.91.73

Compass Life 0.5.91.73 – Cloud-Tresor HTTP-500-Diagnostik und RooBar Plant Protein Hazelnuts 40 g

Cloud-Recovery Fix:
- Beim Start des durch die bestehende Compass-Sitzung authentifizierten Cloud-Backups wird geprüft, ob die beiden Tabellen der Migration 0021_vault_recovery.sql vorhanden sind.
- Falls sie fehlen (z.B. Frontend/Worker veröffentlicht, aber Migration nicht remote eingespielt), richtet der Worker sie idempotent ein. Er verändert dabei keine vorhandenen Tresordaten und führt keine unverschlüsselte Datensicherung durch.
- Bei fehlender Cloudflare-D1-Anbindung, fehlendem Schema beim anonymen Abruf oder Kontingent-/sonstigen Datenbankfehlern erscheint jetzt ein strukturiertes HTTP 503 statt eines unklaren 500, mit der Phase begin/part/commit/read.
- Die Client-Fehlermeldung benennt die fehlgeschlagene Upload-Phase und erklärt, dass das Computer-Original nicht gelöscht werden darf.
- Fehlerlogs enthalten nur Klassifikation und Phase, weder Passwort noch den verschlüsselten Dateninhalt oder einen geheimen Recovery-Locator.
- Die Änderung ist ein möglicher Fix der häufigen Ursache *fehlende Remote-Migration*. Die konkrete Ursache des am 28.11.2026 fotografierten HTTP-500 ist ohne Cloudflare-Logs nicht nachgewiesen; andere Ursachen wie D1-Quotas/Kapazität können fortbestehen.
- Die 90-MB-Grenze und verschlüsselten, in Teilen übertragenen Backups aus .72 bleiben unverändert.

RooBar korrigiert:
- Produkt: RooBar Bio PLANT PROTEIN Hazelnuts, chocolate covered. Ganze Packung 40 g, nicht 30 g.
- Exakte abgebildete Herstellerangaben pro 40 g: 202 kcal, 8 g Eiweiß, 13 g Kohlenhydrate, 12 g Zucker, 13 g Fett, 2 g Ballaststoffe, 0,10 g Salz. Auf dem Etikett sind gesättigte Fette durch eine Falte verdeckt – unbekannt statt erfunden.
- Konfirmierte 12 % geröstete Haselnüsse -> 4,8 g bei 40 g Riegel. Anteilige Daily-Dozen-Nussportion ~0,16; der Dattelanteil ist nicht sicher lesbar und erhält keine automatische Obst-Gutschrift.
- Bestehender interner Produkt-ID wird absichtlich NICHT verändert; früher gespeicherte Tagesbucheinträge bleiben auffindbar. Nur Produktname, Standardgewicht, Nährwertprofil und Portionsskalierung sind korrigiert.

Aktivierung:
1. Den weiterhin funktionierenden Tresor auf dem PC als verschlüsselte JSON-Datei separat lokal sichern. Kein Löschen von Browserdaten.
2. Patch .72 -> .73 oder Full Source nach GitHub übernehmen. Wichtig: veröffentlichtes Cloudflare-Worker-Bundle aktualisieren. Empfohlene Reihenfolge mit Cloudflare-Zugang: `npm run db:remote` (Migration 0021; idempotent), `npm run deploy:api` und GitHub Pages deployen.
3. Den PC-Tresor entsperren und „System → Lokaler Tresor → Jetzt verschlüsselt in Cloud sichern“ bis zur Erfolgsmeldung ausführen.
4. Erst danach auf Samsung mit derselben Tresor-Passphrase die Cloud-Wiederherstellung starten. Kein separates Google-Login zum Abrufen erforderlich.
5. Falls neuer Fehler `vault-storage-capacity-reached` erscheint: D1-Quotas/Speicher im Cloudflare-Dashboard kontrollieren. Für die genaue Ursache Worker-Logs per `cd worker && npx wrangler tail compass-api` ansehen. Nicht den Tresor löschen.

Tests:
- 15/15 gezielte Tests erfolgreich (alte Cloud-Recovery-Tests, 19,3-MB-Transfer, neue HTTP-500-Abwehr, RooBar).
- Volle Suite: 2.500 Tests; 2.433 bestanden; 67 fehlgeschlagen – dieselben 67 Alttestfehler wie 0.5.91.72 (2.493 Tests / 2.426 bestanden / 67 fehlgeschlagen). Keine neuen Testfehler.
- 320 Modulimporte geprüft. Worker-Syntaxprüfung erfolgreich. CI-Teilmenge `npm run check:deploy`: 33/33 Tests bestanden.
- Keine echte Cloudflare-D1-Verbindung und keine reale Samsung-Wiederherstellung getestet. Lokale Vite-Produktionskompilierung nicht durchgeführt, da Vite hier nicht installiert ist.
