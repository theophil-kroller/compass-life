# Compass-Life 0.5.91.96 — Longevity Intelligence
Base: exact 0.5.91.95 Healthspan Premium Full Source.

## New
- Health Score: transparent Compass target-attainment index from sleep, steps and nocturnal Garmin stress, equal weights. Sleep: share of observed nights with 7–9 h. Steps: mean of daily capped progress toward 7,000 steps. Nocturnal rest: share of observed nights with Garmin stress median ≤25. At least 14 of 28 days per component; all three components required for overall score. Windows end yesterday; missing values not counted as zero. Garmin or Health Connect steps used consistently across all periods. This is not a validated clinical score; diet, body composition, clinical biomarkers and other domains remain separately displayed.
- Health Momentum: change in the same index between two nonoverlapping 28-day periods. Six-period historical bar chart with gaps for unavailable periods and changes per component. No conversion to years or pace of aging.
- Fitness Age: interpolated comparison with NTNU HUNT3 age/sex group mean VO₂max (rounded published table, anchors 25–75, 75 representing open 70+ group). No extrapolation, no exact age difference at boundaries, comparison age at measurement date. Actual Garmin VO₂max must currently be entered manually through existing external-marker form; current Garmin import does not extract it. A dated VO₂max older than 90 days is marked. Fitness Age is not biological age.
- Responsive premium cards, numerical bars, historical plot, age position scale, focus hint and expandable methods. Existing .95 premium dashboard, recovery and private lab archive remain unchanged; no schema migration, no external dependencies, no personal data in release.

## References
- NTNU HUNT3 group means: https://www.ntnu.edu/cerg/fitness-numbers ; Loe et al. (2013) https://doi.org/10.1371/journal.pone.0064319
- AHA sleep reference: https://doi.org/10.1161/CIR.0000000000001078
- Ding et al. (2025), steps meta-analysis: https://doi.org/10.1016/S2468-2667(25)00164-1
- Garmin stress categories: https://www.garmin.com/en-US/garmin-technology/health-science/stress-tracking/

Threshold mappings, weights, data coverage and interpolation are explicit Compass design choices rather than independently validated models. Clinical risk models and biological age remain planned for .97.
