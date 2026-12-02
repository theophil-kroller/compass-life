# Compass Life 0.5.91.82 — Weihnachtsfeier & vegetarische Pizzaiolo-Speisekarte

**Basis:** 0.5.91.81. Keine Vault-, Cloudflare-Worker- oder D1-Migration.

## Neu im Ernährungsmenü

- **Weihnachtsfeier 01.12.2026, tatsächlich gegessen** — ein als **Alternative zur Einzelbuchung** verfügbares Fünf-Positionen-Menü: Pizza Ortolana mit Chili, großer Radler (500 ml als Annahme), Panna cotta, Aperol Spritz (200 ml als Annahme), Tomatencremesuppe. Grobe Gesamtschätzung: **ca. 2.015 kcal**; andere Portionsgrößen können stark abweichen.
- Alle fünf Bestandteile sind **einzeln auswählbar**. Die vorhandene Aperol-Spritz-ID wird wiederverwendet, mit ergänzter generischer 200-ml-Nährstoffschätzung. Neue Einzelprodukte: Ortolana, Radler, Panna cotta, Tomatencremesuppe.
- **10 vegetarisch beschriebene Pizzaiolo-Pizzen**: Margherita (neben generischem Margherita-Eintrag), Marinara, Bufalina, Ortolana, Genobari, Parmigiana, Olivia, Prataiola, Formaggiosa, Non è la Rai.
- **2 Vorspeisen**: Selezione di Formaggi; Selezione Terra. Diese werden ausdrücklich nicht als Pizza gekennzeichnet. Die isolierte Salamizeile aus der Karte wird nicht aufgenommen.
- Mengenangaben mit ganzen/halben Portionen und gramm- bzw. millilitergenauen Eingaben möglich. Alle Portionsgrößen, Kalorien und Makronährstoffe sind ungeprüfte Restaurant-Schätzungen, **nicht** Original-Restaurant-Nährwertangaben.
- Die nicht gegessenen Gänge aus dem früher geplanten vegetarischen Weihnachtsmenü werden **nicht** als tatsächlich verzehrt deklariert.

## Sicherung / Stabilität

Rein additives Katalog- und Nutrition-Profilupdate. Keine automatische Rückbuchung auf den 01.12.2026 und keine Änderungen bestehender Essen-, Training-, Arbeitszeit- oder Cloud-Daten. Der gemeldete erneute Verlust lokaler Daten und die automatische Sync-Lücke müssen unabhängig untersucht und behoben werden. Kein Versprechen, dass der neue Menü-Patch die Sync-Lücke schließt.

## Prüfung

- Neue Tests: 7/7 erfolgreich.
- Gesamt-Testsuite: **2.505 bestanden, 67 bekannte Fehlschläge**, 2.572 insgesamt.
- Deployment-Prüfungen: **33/33 bestanden**.
- Import-Graph: OK.
- Patch/Full Source: auf identischen Dateistand geprüft.
- Vite-Produktionsbuild und Live-Synchronisierung wurden hier nicht durchgeführt.
