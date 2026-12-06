# Compass-Life 0.5.91.93 — Recovery & Early Warning

Base: 0.5.91.92 Healthspan Clinical Archive. No vault schema changes; existing personal laboratory import is preserved. No personal records in these packages.

## Dashboard
- Recovery Check above the physiological cards. Explicit insufficient-data status, observed paired HRV/sleep days, repeated concurrent deviations, and contextual recorded rest pulse, workload, logged nutrition/food gaps, Garmin stress, Body Battery and logged training durations. No causal inference or health clearance. No background alert/medical monitoring.
- Daily Capacity (experimental two-input model index, 0–100), Recovery Debt (count of observed paired days with HRV below band or sleep below 7 h or personal band). Missing days not counted as normal. These are not validated measures of capacity or physiological debt.
- Each of 17 metrics includes latest measurement, interpretation relative to individual reference, signed difference, data coverage, comparison band, and explanation. Weight, body fat, muscle, waist and VO₂max: 30 vs prior 60 days, ≥3 per window; other metrics: 7 vs prior 28 days, ≥4 and ≥14. Completed-day context metrics exclude today. Charts display observed points, connect consecutive calendar days only, and shade current comparison band only over the recent period where applicable. Chart span is independent of comparison windows.
- Laboratory groups: most recent observed date/value(s), difference to previous date only if one measurement on each and same nonempty unit. No clinical evaluation, automatic conversion or risk model.

## Model assumptions
Threshold half-width = max(metric-specific absolute floor, |baseline median| × relative floor, 2 × 1.4826 × MAD). All floors, minimum coverage, two-day repeated paired warning rule, freshness criteria and equal score weights are engineering choices, not validated clinical thresholds. Stable relative pattern does not imply health or safety. HRV 5 ms/10%; sleep 0.75 h; resting pulse 5 bpm; body weight 0.5 kg/1%; body fat 1 percentage point; muscle 0.5 kg/1%; waist 1 cm; stress 5; Body Battery 8; logged energy 150 kcal/10%; logged meal gap 1 h; steps 750/10%; recorded training 15 min/15%; work 1 h; VO₂max 2 ml/kg/min. Sleep reference: general adult guidance >=7 h regularly, not a medical cutoff. Recent matched observation today/yesterday and >=4 paired days required. HRV above personal band suppresses capacity calculation if on latest paired day. Context indicators not counted as independent warning votes. No predictions of heart attack, fainting or other conditions. Medical symptoms require medical assessment irrespective of app values.

Capacity component H = 100 × clamp(1 − max(0, lowerHRV − latestHRV)/(3 × HRVband),0,1); component S = 100 × clamp(1 − max(0,max(7,lowerSleep) − latestSleep)/3,0,1); capacity = round((H+S)/2). Debt is a count, not a physiological quantity. All code reads existing state without persisting derived scores. Current resting pulse and VO₂max remain manually entered; no fabricated data or conversion of average exercise HR to resting HR.

Scientific context: https://www.garmin.com/en-GB/garmin-technology/health-science/hrv-status/ ; https://doi.org/10.1016/j.jacc.2023.04.054 ; https://doi.org/10.5664/jcsm.4758 . These support underlying monitoring concepts and sleep guidance, not validation of Compass scores.

Not included: Health Momentum, clinical risk models, biological aging estimation, retrospective alert calibration with personal data, clinical sync, push alerts. Existing clinical archive remains unchanged.
