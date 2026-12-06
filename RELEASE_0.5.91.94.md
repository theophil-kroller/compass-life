# Compass-Life 0.5.91.94 — Health Intelligence & Recovery UX

Base: exact .93 full source. No changes to the existing vault or laboratory archive schema; no personal records are included.

## Dashboard
- Condensed recovery overview, large high-contrast charts with shaded reference bands, signed changes and short interpretation. Details/assumptions moved into expandable panels. No repeated medical disclaimer banner. Historical dates and missing observations remain explicit. Trends use 7 vs previous 28 days or 30 vs previous 60 days for body/fitness. If a valid current comparison is unavailable, the difference between the last two observed measurements is labelled as such. Chart span independent of comparison windows; 730 most recent chart points maximum.
- Health Trajectory: 30/60-day directional changes for waist, body fat, muscle, VO2max and weight. Descriptive, not an aging score. Additional context and coverage collapsed by default.

## Fix for missing sleep
The actual Garmin import emits `garminNights[].totals.{deep,light,rem,awake,unknown}` in minutes. Previously Healthspan read `sleepMinutes` only. Now uses valid `sleepMinutes` when present, otherwise the sum of deep/light/REM (excludes awake and unknown). Health Connect fills missing dates only, with Garmin preferred. No duplicate daily values. Existing records can be read without reimporting. Recovery still requires ≥4 recent paired HRV/sleep observations, one today or yesterday and adequate personal baselines; if absent, individual measurements are still interpreted and coverage details identify the missing inputs. No assumptions about the actual user's vault or sync completeness.

## Body Battery and nocturnal stress
- Fenix 7 manufacturer energy ranges: 5–25 very low, 26–50 low, 51–75 medium, 76–100 high. Stress ranges: 0–25 resting, 26–50 low, 51–75 medium, 76–100 high (boundaries applied to continuous aggregated values as <=25/50/75). These are vendor-model categories, not population percentiles. Sleep 7–9 h is an adult orientation range; individual need varies.
- 28-day observed daily peak chart and count of qualifying observed days reaching 100 and ≥76. A qualifying day requires ≥12 distinct available battery sample timestamps; missing coverage means a peak may be missed. Last observed 100 across the entire archive includes partially observed days. No 100 is not by itself pathological. Seven-day median of last battery measurement within 30 min before recorded sleep end, and net difference from first sample within 30 min after sleep start. No filling gaps or claiming exact waking value when no timestamp available. Night stress = median valid stress in the recorded sleep window with ≥50% of expected distinct 5-minute buckets (at least six). Not a direct measure of sleeping-stage-specific stress. Dates and source preserved. Night stress and battery are contextual measures, not independent votes added to recovery index.
- Daily Capacity and Recovery Debt remain the .93 experimental two-input model, not clinical or exertion limits. Partial and historical observations are still displayed. Current-day vendor values get a classification even if a completed-day baseline is unavailable.

## Sauna and fertility
- Explicit sauna/dampfbad entries from imported Garmin activities and confirmed manual/watch activities (deduplicated via existing sports logic). Generic wellness, spa, scheduled calendar reservations and unlogged visits do not count as sauna. Shows recorded visits over 28/90 days, 90-day visit duration, last visit and 13 weekly counts. Duration may include breaks, travel or cooling; not heat dose. No temperature assumptions. Optional manual semen analysis fields: sperm concentration (million/ml), total count (million), progressive motility (%); values never inferred from sauna or wearable data.
- Garolla et al. (2013), 10 normozoospermic men, 15 min at 80–90°C twice weekly for three months; reduced sperm count/motility during exposure, reversible after cessation. No individual dose-response prediction. Consider reducing frequent intense heat exposure when actively trying to conceive.

## References
- Garmin fēnix 7 Body Battery: https://www8.garmin.com/manuals/webhelp/GUID-C001C335-A8EC-4A41-AB0E-BAC434259F92/DE-DE/GUID-87E1392B-2C55-40B7-A1FF-3AB9252DA0A0.html
- Garmin stress: https://www.garmin.com/en-US/garmin-technology/health-science/stress-tracking/
- Sleep: https://doi.org/10.5664/jcsm.4758
- Sauna and spermatogenesis: https://doi.org/10.1093/humrep/det020

Not included: aggregate Health Momentum, validated Fitness Age, PhenoAge, SCORE2, calculated Pace of Aging, physiological or fertility outcome prediction. These require additional model-specific work and/or measurements. No data migration or server changes. Production Vite build and device validation still outstanding.
