# Compass Life 0.5.92.87

## Garmin Sleep / SpO₂ import and interpretation

- Garmin Sleep Score CSV is classified from its content even when the file is named only `Sleep (n).csv`.
- Dated daily rows import sleep duration, Sleep Score, quality, Sleep Need, resting heart rate, Body Battery change, HRV status field, bedtime/wake time, respiration and explicit SpO₂ values. A night remains useful when Garmin has no SpO₂ sample.
- Detailed one-day reports add explicit nightly SpO₂ mean/minimum, duration and sleep-stage durations. Overlapping exports merge by night; the more precise daily SpO₂ mean is retained.
- Weekly rollups are shown as informational notices, not errors, and are never expanded into invented nights.
- The import preview shows recent sleep duration, score and SpO₂ coverage before confirmation.
- The Today/Health and Personal Early Warning views use Garmin's actual sleep duration and score. A positive night is shown separately from rolling recovery/debt trends; long-term indicators are not cleared by a single longer night.
- SpO₂ appears as a separate night-context trend in Personal Early Warning and the existing chronic-health screening views; it does not change the overall warning status or create a new health score.
- Source freshness separates last measurement day from import time. Backfilling older data no longer makes a newer stored measurement look stale.
- Garmin export shortcuts and possible missing recent FIT-day candidates are visible in local data-source views. Candidate dates are not treated as confirmed recording gaps.
- Cardiovascular and liver screening headings have compact organ icons. OMRON home measurement context is preselected and remains editable for the import.

## Architecture

- Reuses the existing local Health import, vault coverage, Healthspan and warning modules. No Cloudflare Worker change and no cloud request was added.
- No clinical diagnosis or validated risk interpretation is inferred from wearable SpO₂.

## Verification

- Targeted local tests cover the numbered Sleep CSV routing, daily and weekly formats, SpO₂ precision, nights without SpO₂, merge/deduplication, source freshness and recent FIT-day candidates.
- The supplied Sleep exports were parsed locally: 13 Dec 2026 = 9 h 31 min / Sleep Score 84 / SpO₂ mean 95.5%; 12 Dec 2026 = 9 h 09 min / Sleep Score 82 / SpO₂ mean 95.25%. The weekly file remains informational.
- `npm run build` completed and generated the production PWA assets.

## Limits

- Garmin's SpO₂ values are optical estimates; a missing night is unknown, not normal or abnormal. Candidate FIT dates can reflect absent recordings as well as an incomplete import.
- Weekly Sleep CSV has no night-level values and is intentionally not used for nightly plots.
