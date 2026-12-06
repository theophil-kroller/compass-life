# Compass-Life 0.5.91.92 — Healthspan Clinical Archive

Base: 0.5.91.91 Healthspan Foundation. This release adds the historical laboratory archive ahead of the previously proposed Recovery & Early Warning release. No risk prediction, recovery score or aging score has been added.

## New
- Insights → Gesundheit & Körper → Healthspan → Laborarchiv: local JSON file selection, schema validation, confirmation and import via existing vault mutation flow.
- Stable record IDs make repeated imports idempotent. Conflicting IDs reject the complete batch before changing state. Different same-day records remain separate.
- Historical archive shows measurements grouped by original marker and unit, dates, source, reference text, notes, and scatter points. Individual records can be deleted. No gaps are filled and no values are interpreted as current.
- A conservative explicit label/unit projection exposes supported clinical markers to the existing Healthspan model. The raw archive is the only stored copy of imported records; the projected values do not create duplicate stored measurements. Ambiguous values are archived without projection. No risk is calculated; the prepared SCORE2 view flags entries older than 365 days (a UI freshness rule, not a medical guideline). Same-date values are not adjudicated for future clinical models.
- The file format is `{"schema":"compass_lab_archive_v1","records":[{"id":"example-id","day":"2020-01-01","label":"Example marker","unit":"example unit","value":1,"reference":"","source":"Example source","note":""}]}`. Actual health data must be imported separately; none are included in source, tests, patch or deployment.
- No new server migration, API call, dependency, or explicit clinical sync. Existing encrypted vault persistence and backup mechanisms are used; verify persistence on your device after deploying. No new automatic cross-device clinical sync.

## Validation
19/19 Healthspan tests; 33/33 deployment tests; 338-module import graph OK. Full suite: 2558/2638 pass, 80 failures; same failure names and counts as 0.5.91.91. Production build unavailable locally (Vite not installed). Actual browser and device smoke test pending. See TESTRESULTS_0.5.91.92.txt. GitHub unchanged.
