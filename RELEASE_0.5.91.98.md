# Compass-Life 0.5.91.98 — Personal Health Research & actionable insights
Base: 0.5.91.97. No vault migration. Existing lab archive retained; private records are not bundled.

## Dashboard
- Healthspan is the default Health & Body view, including the initial Insights state (explicit import/places links retain their targets).
- Health Score and Momentum now use selected 7/28/90/365-day or all-history filter. All three index components end yesterday to avoid incomplete steps. Each finite period requires at least half the days (minimum four); all-history requires up to 14 observations per dimension, reports coverage, and has no invented preceding period. Garmin/Health Connect steps use one consistent source per comparison. Scores can coincide when the observations are identical.
- Red/amber/yellow/green score scale and focus borders; prioritize Body Battery low reserves. Sleep insight quantifies minutes to 7-hour target. HRV linear trend separate from personal baseline. Night stress close to category boundary is highlighted. Positive overnight recharge and low absolute morning reserves can coexist; display both.
- Health Trajectory uses first and last observed value, including sparse waist measurements; V-Taper uses paired shoulder/waist measurements. BIA changes are estimates.
- Cardiovascular monitoring summarizes currently available HRV, resting HR, night stress, VO2max and BP; not an acute-event prediction. Existing import limitations for resting HR, VO2max and SpO2 remain. SCORE2 still needs eligible profile, current blood pressure and cholesterol.
- Personal Health Research: five preselected descriptive Spearman associations over 90 completed days (>=14 matched days; selected 0/1-day lag), sauna comparison with nights without a logged exposure (not confirmed absence), and four completed ISO-week summaries. Correlation is exploratory, not causal.

## Movement
- Steps already automatically feed Health Score. LE8 uses Garmin daily summary moderate + twice vigorous minutes when seven completed days contain explicitly named intensity totals. JSON daily summaries accepted standalone or matching UDS/daily-summary names in ZIP. Merge preserves FIT counters and intensity totals on repeat imports; absent fields remain absent. Existing activeMinutes measures walking/running duration, not intensity. Display it and steps as context; optional manual fallback is collapsed. Reimport a Garmin daily-summary export if older data lacks intensity fields; actual user export format not available for verification.
- AHA definition: https://doi.org/10.1161/CIR.0000000000001078 . Garmin intensity-minute definition: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor/ActiveMinutes.html .

## Lab archive
- Parameter guide, per-measurement colored reference scales, historical date and value, larger dated scatter plots, source-specific reference limits. One-sided limits supported, unknown/ambiguous references remain unclassified. Historical Excel reference ranges are not silently replaced by generic modern norms; lab intervals are not equivalent to individual treatment targets. Different units remain separate; no interpolation between sparse dates. General explanation links to https://medlineplus.gov/lab-tests/ and https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/ .
- Verified locally against private archive: guide coverage 169/169, parseable reference interval + unit 168/169. No personal data in release.

## Testing
See TESTRESULTS. Full production Vite build blocked by missing dependency; real app and actual vault not browser-tested. Existing baseline has 80 failing tests, no new failures by test name. No repository write/deploy performed.
