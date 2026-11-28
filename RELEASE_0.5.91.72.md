# Release 0.5.91.72

Compass Life 0.5.91.72 · großformatige Cloud-Tresorbackups und vorläufiger RooBar-Menüeintrag
Vorgänger: 0.5.91.71

Neue Funktion:
- Bereits verschlüsselte Tresore bis max. 90.000.000 UTF-8-Bytes (ca. 90 MB) sind statt der bisherigen 18 MB erlaubt.
- Der Cloudflare Worker bestätigt per SQL-Skalaraggregation, ob alle Teile vorhanden sind; er lädt den fertigen Tresor nicht mehr in den Worker-Speicher / eine große D1-Abfrage.
- Neue Teile werden beim Upload mit SHA-256 geprüft, vollständig wiederhergestellte Backups weiterhin mit End-to-End SHA-256 und AES-GCM/Passphrase-Check.
- Upload und Wiederherstellung sind auf bis zu sechs parallele Transfers begrenzt; Fortschritt unter System → Lokaler Tresor sichtbar.
- Regelmäßige automatische vollständige Backups höchstens alle 4 Stunden bei aktiver Cloud-Sitzung, manuelle Sicherung jederzeit.
- Kompatibel mit vorhandener D1-Migration 0021_vault_recovery.sql. Keine neue Migration; Cloudflare Worker MUSS erneut deployed werden.
- Bei >90 MB bleibt eine lokale JSON-Sicherung nötig bzw. die noch nicht entwickelte R2-Variante. Cloudflare D1 Free hat Speicher- und Kontingentgrenzen; 90 MB sind keine unbeschränkte Uploadgarantie.

Menü:
- RooBar Bio Rohkostriegel als PROVISORISCHES, nicht markensortenspezifisches Profil, 1 Riegel=30 g / ca. 110 kcal, 1.7g Protein, 15.6g KH, 11.1g Zucker, 3.9g Fett, 2.1g Ballaststoffe.
- Die genaue RooBar-Sorte sowie ihr Original-Nährwertetikett waren aus der Bilddatei in dieser Laufzeit nicht verlässlich abrufbar. ALLE Makros sind ausdrücklich geschätzt; konkrete RooBar-Sorten sind u. a. auch 40-g-Proteinriegel. Bitte das genaue Produktetikett zur Korrektur abgleichen.
- Keine unbewiesenen Daily-Dozen-/Anti-Aging-Eight-Plant-Credits, Mikroangaben unbekannt.

WICHTIG ZUR WIEDERHERSTELLUNG AM SAMSUNG:
1. Vollständigen Quellstand bzw. Patch in GitHub übernehmen (PWA wird über Pages bereitgestellt).
2. `npm run deploy:api` im Repo mit Wrangler/Cloudflare-Zugriff ausführen. Ohne Worker-Deployment funktionieren große Backups nicht (alter Worker begrenzt Manifest auf 20 MB / 120 Teile).
3. PC-Tresor mit bestehender Passphrase entsperren, in Compass-System „Jetzt verschlüsselt in Cloud sichern“ und auf ERFOLG achten. Gerät nicht schließen, bevor Upload beendet ist.
4. Erst dann am Handy „Ich habe bereits einen Tresor – wiederherstellen“ und dieselbe Passphrase eingeben.
5. Bis zur bestätigten Handy-Wiederherstellung am PC zusätzlich ein verschlüsseltes JSON-Backup herunterladen; Browserdaten nicht löschen.

Qualitätsprüfung:
8/8 spezialisierte Tests erfolgreich (4 neue: RooBar, Portion, Daily-Dozen-Vorsicht, 19,3-MB-End-to-End-Upload/Download).
Volle Suite: 2.493 Tests / 2.426 bestanden / 67 fehlgeschlagen; dieselben 67 Alttestfehler wie 0.5.91.71 (2.489 / 2.422 / 67).
Importgraph: 320 Module korrekt, keine fehlenden relativen Importe. Worker-Syntaxcheck erfolgreich.
Vite-Produktionsbuild nicht lokal ausgeführt; GitHub Actions muss diesen bestätigen. Echter Cloudflare-D1-Rollout sowie Wiederherstellung auf dem Samsung sind noch NICHT ausgeführt/getestet.
