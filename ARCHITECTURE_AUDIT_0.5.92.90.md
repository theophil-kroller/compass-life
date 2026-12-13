# Compass Life 0.5.92.90 — Health Intelligence Consolidation

## Architecture inventory (relevant current modules)

- **Navigation:** `client/src/insights-navigation-v57750.js` owns the shared Insights taxonomy used in desktop and mobile layouts. The Health group now links to one Health & Body entry point with eight physiological perspectives.
- **Health view:** `client/src/healthspan-v059191.js` is the existing local aggregator and renderer. It composes early warning, recovery, cardiac/BP, chronic-model context, body composition, V-Taper, training, nutrition, clinical-history and N-of-1 modules.
- **Longitudinal health model:** `healthspan-v059191.js`, `healthspan-period-v059197.js`, and the `healthspan-*` modules normalize existing imports and stored measurements. Daily values are deduplicated and missing dates are not filled with zero.
- **Shared Personal Intelligence:** `personal-analysis-v059280.js` holds rolling/quarter/block aggregation, freshness, cross-domain personal observations and saved life snapshots. `intelligence-snapshot-v059213.js` supplies the existing Today early-warning snapshot. Both are stored through the encrypted local vault and coordinated by `analysis-scheduler-v059278.js`.
- **Fitness and nutrition:** Existing strength/hypertrophy and nutrition modules remain in place and are linked from their consolidated perspectives. Their journals and history are not migrated or rewritten.
- **Background and sync:** existing analysis scheduler, local encrypted vault, Garmin/Health import pipelines, journal sync and calendar sync remain in use. No new cloud calls or worker endpoints were added.

## Consolidation in 0.5.92.90

- Replaced duplicated top-level health destinations with: Overview; Heart & Circulation; Recovery & Strain; Body & Metabolism; Training & Performance; Nutrition & Longevity; Clinical History; Experiments.
- Existing detailed Sleep, Body Battery, Stress and Activity routes remain reachable. Their complete legacy dashboards are opened as detail views; shared summary context is presented in the consolidated physiological sections.
- Unified health time controls: Today, 7 days, 4 weeks, 6 weeks, 90 days, 1 year and all recorded time. The selection controls the displayed window; the HRV baseline and warning calculation retain their own method-specific reference windows.
- Added the already-computed Personal Intelligence observation to the health overview when it is dated for today and freshness checks permit it. This reuses the saved analysis; it does not calculate another score or trigger a new request.
- The first unlocked Today render is no longer preceded by the full intelligence refresh. Existing local snapshot startup remains in place and refresh is triggered after first render.
- Chronological age, Fitdays Body Age and Garmin Fitness Age remain separate. No age ratio or new biological-age formula was introduced.

## Preservation and constraints

Historical values, existing cards, charts, forms, and source-specific details remain in their modules and encrypted records. Import mappings were not changed. The eight-view mobile navigation uses the existing horizontal scrolling treatment.

The consolidated view reuses several domain renderers; some are intentionally inside expandable detail sections to keep the overview compact. The cross-domain observation only appears when the existing analysis has produced a current, sufficiently fresh insight. Browser screenshot verification could not run in this build environment because `/usr/bin/chromium` points to a missing browser binary; navigation and rendering logic were covered by automated tests and production compilation.

No Cloudflare Worker files changed.
