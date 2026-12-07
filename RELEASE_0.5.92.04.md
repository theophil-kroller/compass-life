# Compass-Life 0.5.92.04 — Chronic Illness Intelligence

Base: exact 0.5.92.03 full-source archive. Wearable-first: clinical records enhance, but do not block, descriptive monitoring. No vault migration; no personal health data in release.

## New functionality
- Chronic Illness Intelligence section before existing cardiovascular/clinical panels: cardiovascular, obstructive sleep apnea, oxygenation, kidney, liver, type 2 diabetes. Six completed seven-day periods with means from at least four recorded days; compare like metrics with the previous week, mark latest individual measurement if the weekly mean is unavailable. Do not equate missing days with zero. Waist/height and BMI use existing measurements/profile. BMI <35 context for NICE waist/height categories; body data older than 90 days not used in current screening.
- Cardiovascular: existing personal HRV/resting HR/SpO2 anomaly model and SCORE2 are distinct; missing and observed contributors displayed. No event prediction.
- STOP-Bang (0–8) and NoSAS (0–17): published item scores, including modified STOP-Bang high-risk rule. Incomplete questionnaires show attainable point ranges, not a screening classification. Age, model sex, BMI, neck automatically resolved when available. Model sex and birth year/month may fall back to explicitly stored nutrition profile; age is not inferred in ambiguous birth month. Separate ordinary and loud snoring questions. No diagnosis.
- Oxygenation: daytime SpO2 explicitly distinguished from nocturnal mean, nocturnal minimum and sleep respiration. Supported Garmin `dailySleepDTO` / sleep summary JSON fields `averageSpO2Value`, `lowestSpO2Value`, `averageRespirationValue` preserved across FIT/JSON imports. Reimport original sleep JSON if older importer discarded fields. Low optical values marked for verification (Compass descriptive triggers: <90% nocturnal minimum, <92% average); no duration or disease probability from summary values.
- Kidney: latest explicitly labeled eGFR and urine ACR categories (KDIGO); creatinine-derived retrospective CKD-EPI 2021 eGFR estimates use age at lab date and model sex. Estimates assume standardized serum creatinine and stable kidney function, which cannot be verified from archive. Ambiguously labeled historical GFR is not remapped. No CKD diagnosis, chronicity requires evidence for at least 3 months.
- Liver: FLI formula (TG mg/dl, GGT U/l on same day, BMI and waist from observations no more than 30 days before lab date); FIB-4 (age on lab date, same-day AST/ALT and platelet count). Historical estimates shown with date, not treated as contemporary disease status. FIB-4 interpretation is limited in younger ages and depends on eligibility/risk population. No clinical panel constructed from conflicting same-day or different-date labs. AST, ALT, GGT and platelets from existing archive are automatically projected with explicit unit mappings; UACR added to manual entry.
- FINDRISC (0–26): no new blood test required, existing age/BMI/waist, dated profile answers, positive daily activity criterion can be derived from 28/28 days with at least 30 documented minutes. Incomplete score range, not disease probability; known diabetes excludes FINDRISC. Past hypertension treatment yes can establish positive criteria, no does not exclude prior treatment.
- Questionnaire fields in existing encrypted health profile, date and clear unknown options. Valid for one year (Compass convention), no guessing from missing logs. No aggregate Chronic Illness Score / percentages across incomparable conditions; published model scores stay separate. Models are not independently validated as an implementation in Compass. No medical risk inference from health score or single wearable metrics.

## Sources
- STOP-Bang https://www.stopbang.ca/osa/screening.html
- NoSAS Marti-Soler et al. 2016 https://pubmed.ncbi.nlm.nih.gov/27321086/
- AASM sleep apnea diagnostic guideline https://pubmed.ncbi.nlm.nih.gov/28162150/
- KDIGO 2024 https://doi.org/10.1016/j.kint.2023.10.016
- NIDDK eGFR equations https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults
- FLI Bedogni et al. 2006 https://pmc.ncbi.nlm.nih.gov/articles/PMC1636651/
- FIB-4 AASLD https://doi.org/10.1097/hep.0000000000000323
- FINDRISC https://www.diabetesriskitesti.fi/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC5112858/
- NICE central adiposity https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity
- FDA pulse oximetry https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters

## Verification
197 targeted tests, 33 deployment tests; import graph 355. Isolated Chromium renderer with synthetic data at 1200/390 px; no horizontal overflow. Private lab archive import verified separately; no personal data copied into test fixtures or source. Production build attempted but Vite unavailable locally. Full historical suite not run. No GitHub mutation. Actual Garmin exports and running PWA not tested.
