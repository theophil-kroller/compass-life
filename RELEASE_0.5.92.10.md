# Compass-Life 0.5.92.10 — Feedback Review & Consolidation

Base: 0.5.92.09. This release consolidates the Healthspan series rather than adding a new clinical prediction model.

## Healthspan UI
- Four tabs: Healthspan & Report, Chronic Illness, Laborwerte, Experiments. Experiments moved out of the main report. Topic groups (recovery/metabolic, strength, body composition, longevity, nutrition, social health, personal research) are collapsible. Settings, profile, data coverage and methodology grouped below the tabs. Report data coverage is a disclosure rather than a primary card.
- Weekly comparison arrows; selected-period sleep deficit graph plus 7/28/90-night totals. Missing nights are not zero and longer nights do not cancel other nights' observed deficits. This is not a physiological sleep-debt measurement.
- Longitudinal sleep, HRV and morning Body Battery use the existing chart reference-band logic. The personal HRV baseline is the current personal reference, not a reconstruction of past baselines.

## Fitness & Garmin
- Incomplete independent fitness-age scenarios no longer take a primary tile in the Longevity Cockpit; original Jackson PAR self-report (0–7) can be supplied under Health settings. Garmin and Compass estimates remain independent. Missing raw pulse/fitness data cannot be recovered from previous imports. Added explicit `currentDayRestingHeartRate` and `dailyHeartRate` / `userDailySummary` JSON aliases; ZIP path support for UDS and dailyHeartRate exports. Never substitute minimum heart rate for resting heart rate. Real Garmin files still need checking.

## Nutrient & laboratory recommendations
- 7/28/90-day selected review (28-day fallback for unsupported periods), eight nutrient rows; food vs supplement amounts, documented mean, age/model-sex dependent references where configured, and known/unknown logging coverage in details. Low-intake flags require ≥70% of days with quantified entries and no partial values for that nutrient; actual complete diet is not guaranteed. Vitamin D reference assumes no endogenous synthesis. No prediction of blood concentration. Historical lab rows (including Vit. D3 and Vit. B12 aliases) shown with units/date in nutrient details. Upper intake screening currently limited to vitamin D and zinc. Coach can prioritize documented iron/B12 low intake or upper-limit concerns. Vitamin D alone is not a routine testing indication. DGE/ÖGE reference values; discuss clinically appropriate tests rather than automated diagnosis.

## INTERHEART
- Original questionnaire asks whether a biological parent had a myocardial infarction (4 points if yes). Separate optional grandparent history does not change original score. Separate standing-desk context does not replace the leisure physical activity question. These details, plus vegetarian status and optional confirmation of completeness of typical diary entries, can be stored in the encrypted profile; no private answers seeded in source.
- Seven completed days: fruit/vegetable evidence from Daily Dozen, identifiable salty-food days, fried/fast-food entries, meat/poultry frequency via conservative product-title classification. Confirmed vegetarian status can answer the meat criterion when no contradictory recognized record exists. Dynamic diet evidence preferred to manual fallback when available. Quantified salt grams/day is a separate descriptive statistic, not the original salty-food frequency criterion. Missing/unclassifiable foods may require confirmation; automatic values are approximations, not a validated new risk model. Negative diary evidence only used with user confirmation and seven logged days, excluding recognized unclear entries. Generic dishes, unknown recipes and classification limits can still prevent accurate reconstruction. Current score and possible range use original points.
- Reference: https://rome.phri.ca/interheartriskscore ; https://doi.org/10.1136/heartjnl-2017-311609 .

## Vault session
- Refresh inactivity timestamp on unlock; count wheel/touchmove/input as activity; prevent overlapping idle lock handlers. Preserve configured idle duration and security policy. Plausible source-level fix, not reproduced on user's device. No required schema migration, no GitHub modification.

## Remaining review
- Actual Garmin source data and real device auto-lock reproduction, clinical model calibration, comprehensive food classification, full Vite build and full historical suite still pending. No new blood pressure estimation from HRV; no invented disease probabilities. See test report.
