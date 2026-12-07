# Compass-Life 0.5.92.03 — Metabolic Intelligence & Independent Fitness Estimate
Base: 0.5.92.02. No schema migration. No private health records are included in source or patch.

## Metabolic Intelligence (wearable first)
- Metabolic Capacity, Compass model v1.0.0: 40% sleep duration (100 at 7 h, linear below), 35% morning Body Battery (0–100), 25% nocturnal HRV (ratio to prior 28-day median, capped at 100; at least 14 reference days). Same-day sleep plus at least one of the other components, today or yesterday; weights normalized to available components. Body Battery and HRV are correlated inputs, not independent evidence. These are experimental index weights, not Hume's proprietary calculation or a measured metabolic reserve.
- The 28-day baseline is the median of prior comparable daily scores (minimum 14). History and weekly comparisons use the same component set as the current score. Missing points are gaps. Current value, baseline marker, data date, component weights and baseline coverage displayed.
- Metabolic Momentum: difference of means of the same capacity index in two completed seven-day periods, minimum five observations per period. Six-week chart, sleep mean and variability change. Scorepoints, not Hume's −20…+20 algorithm or an aging-rate/lifespan estimate. Existing Health Momentum remains a separate lifestyle-target index.
- Sleep Debt: observed sum of nightly deficits below 7 h over seven nights, includes latest available current or previous date; longer nights do not cancel prior deficits. Coverage displayed; no missing-night imputation.
- Strain & Recovery: measured moderate-equivalent Garmin minutes where adequate; otherwise steps, explicitly labelled movement volume. Recent mean vs earlier median and paired next-morning capacity comparison for days above/below own earlier 28-day median. At least 3 pairs per group. No causal inference or physiologic strain score from steps.
- Four-card responsive section; laboratory data not required for these metrics. Body composition and clinical markers remain separate, not blockers to continuous monitoring.

## Fitness Age & Körperalter
- Original Garmin Fitness Age remains distinct, supports decimal value and measurement date via a form directly on the age card using existing external-marker vault storage. Existing explicit JSON import retained; no assumption Garmin always exports it. Original HUNT (VO2max, non-exercise) and Fitdays body-age remain.
- New independent estimate from published Jackson nonexercise models: 2012 sex-specific equations (prefer body-fat variant, BMI alternative), requiring age, sex, recent waist, at least 7 distinct recent resting pulse days, smoking and activity status; fallback 1990 model with age, sex, body-fat or BMI and activity rating, no resting HR or waist required. Body measurements must be within 30 days, waist within 90 days. Age/sex can use existing nutrition profile year/month if clinical profile incomplete.
- Activity proxy: only use 28 fully recorded completed Garmin intensity days; 2012 binary proxy uses 150 moderate-equivalent minutes per week (original questionnaire uses walking/jogging distance, so proxy is not equivalent); 1990 PAR approximation uses mean weekly moderate and vigorous minutes and regularity (at least 3 of 4 weeks). No unobserved days treated as zero. If activity category cannot be determined, show scenario bounds rather than a single estimate. These are not validated translations of wearable activity into original questionnaires. BIA body fat is not the original skinfold measurement method. Both limitations disclosed.
- eVO2max converted to rough HUNT group-mean age reference using existing interpolation; published standard error shown in VO2 units and corresponding age-reference sensitivity. Not an individual confidence interval, not Garmin's proprietary formula, not a measured biological age. Do not select or tune equations to match a single Garmin reading. No raw user data used in testing. No user-specific defaults in code.
- No direct age inference from strength training; previously implemented functional strength progress remains separately available.

## References
- Garmin fenix 7 fitness age: https://www8.garmin.com/manuals/webhelp/GUID-C001C335-A8EC-4A41-AB0E-BAC434259F92/EN-AU/GUID-A52C695F-A924-4421-B2F9-49C8BDEF65AE.html
- Jackson et al. 1990: https://pubmed.ncbi.nlm.nih.gov/2287267/ ; coefficients: https://doi.org/10.1161/CIR.0000000000000461
- Jackson et al. 2012: https://pmc.ncbi.nlm.nih.gov/articles/PMC3479664/ (original questionnaire, Table 3/4 coefficients, SEE)
- Physical activity rating categories: https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/1999/DataFiles/cvx.htm
- HUNT reference group means: https://www.ntnu.edu/cerg/fitness-numbers
- AASM/SRS sleep recommendation: https://doi.org/10.5664/jcsm.4758

## Scope and limitations
Chronic Illness screening, disease-specific models, coaching levels, blood pressure charts and extended health reports remain future releases. No risk prediction from nonspecific wearable values, no added lifespan/aging pace conversion, no laboratory requirement for daily monitoring. Complete historical suite not run; Vite production build attempted but unavailable (vite not installed). Isolated Chromium rendering with synthetic data passed at 1200 and 390 px, no horizontal overflow. Actual user's vault and device export not available to test. No GitHub changes.
