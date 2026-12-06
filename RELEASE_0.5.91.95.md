# Compass-Life 0.5.91.95 — Healthspan Premium Visuals
Base: exact 0.5.91.94 Health Intelligence full source.

## Changes
- Navy/gold responsive recovery cockpit with a Daily Capacity semicircle (existing experimental score, no additional score or health percentile), Recovery Debt and latest Body Battery, nocturnal stress, sleep and HRV.
- Color-coded reference scales with markers: documented Garmin ranges, 7–9 h sleep orientation or personal baseline. Missing references are not invented. Recovery focus is highlighted instead of a green reassurance when other signs are flagged.
- Larger SVG trend plots with gradient areas, labelled axes, measurement dates, data-point tooltips and reference bands. Gaps remain unconnected; no interpolation.
- Body composition snapshot: paired first/last measurements in selected period, common signed kg scale for weight, muscle and fat; newest recorded water, fat-free mass, fat mass and Fitdays device-model age. Age difference only if date of birth is configured and measurement date known. No new biological-age model.
- If all five Fitdays muscle regions exist on the same measurement, display upper/lower shares of estimated muscle mass, not whole-body weight or a normative target.
- Existing laboratory archive, sleep parser, sauna analysis, recovery algorithms, clinical forms and encrypted-vault schema remain intact. No personal health data in source. No dependencies or network assets added.
- Actual markup rendered with synthetic records in Chromium at desktop/mobile viewport sizes; screenshots separate. No live vault or full application interaction tested.

No new clinical risk model, metabolic/biological aging algorithm or population comparison in this release. The numerical methods are unchanged. Production Vite build unavailable locally (missing Vite). See test report.
