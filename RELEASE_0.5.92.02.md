# Compass-Life 0.5.92.02 — Visual Progress & Quick Nutrition
Base: 0.5.92.01. No vault schema migration; read-only Healthspan calculations and existing nutrition logging flow.

## Healthspan
- Strength Intelligence: selected dates and period explicitly labelled; distinct training days, sessions and days with detailed sets. Per exercise: first and last estimated 1RM, latest observed load/repetitions, actual-date e1RM curve and signed percentage changes on a shared zero-centered scale. Existing merged Garmin/Coach sources. Relative load/body weight stays an optional same-exercise comparison, not a normative target or functional age.
- Visual Focus: Body Battery and sleep sparklines split their SVG segments at the same zone boundaries used for the corresponding values; gaps are not interpolated. Sleep <5, 5–<6, 6–<7, 7–9, >9 hours are Compass display categories, not disease risk categories.
- Recovery: seven dated tiles for modeled HRV/sleep deficits, with red deficits, green observed days without modeled deficit, gray unknown. Main count is deficits / jointly observed days, with missing days explicitly indicated. Four or more detected days marked high-priority (own display rule). Former 100/100 acute score moved to disclosure; not a physical capacity score. Existing seven-day model retained.
- Muscular Balance: prior segment silhouette retained; new signed regional change bars use first/last comparable five-region BIA readings inside the selected period. No population-based maximum or V-Taper target mass inferred.
- Sexual wellbeing: actual comparison bars for recorded frequency vs Natsal-3 median, and recorded weekly frequency vs the Muise observational comparison. These are descriptive, not prescribed goals; no score added to clinical health. Existing documented-day calendar retained.
- Mobility: Makko-Ho logged active hold minutes and practice days, with actual dated bars; absent if no valid sessions. Duration does not measure flexibility or joint range of motion.
- Metabolic comparison inside the central Fitness Age & Körperalter card: Mifflin et al. (1990) REE = 413 + 19.7 × fat-free kg, computed from existing BIA/derived FFM; imported Fitdays BMR separately. Comparison with Schofield (1985) weight-/sex-specific adult age-band BMR predictions, showing nearest reference band and overlap of model standard error ranges. Age at measurement and model sex read from existing Healthspan profile or nutrition birth year/month and formula sex for this comparison only. FFM-based REE takes precedence for the own estimate; imported BMR fallback if FFM missing. REE and BMR differ; nearest band is experimental and not a validated metabolic age, not precise years, not Hume's proprietary model. Do not rank health by this number. No age conversion from gym exercises.

## Nutrition
- Existing product search/filters and recommended tiles now precede database creation and protein budget. Quick energy and meal composer remain available. No database or protein features removed.
- Existing confirmation-based quantity picker extended to Rapunzel dried mango (6.2 g per measured mean strip), banana, apple, fresh mango, mandarin, kiwi, passion fruit, dragon fruit, pomelo, pomegranate, avocado and Bluebonnet capsules. Existing fig and FürstenMED handling preserved. Fruit masses use existing database reference portions, estimated except user-weighed average. SPAR dried-mango package has no verified individual strip mass and is not converted into pieces. Capsules are log quantities, not intake advice. Existing entry structure retained. No actual user health or intimacy data added.

## Sources
- Mifflin et al. 1990: https://pubmed.ncbi.nlm.nih.gov/2305711/
- Schofield 1985: https://pubmed.ncbi.nlm.nih.gov/4044297/ ; equation coefficients and standard errors: https://modelling.cds-platform.com/ckm/view/cambio-community/BMR_Calculation/1?language=en
- Hume's public calculator describes resting burn estimates and body composition context; no verified proprietary age algorithm: https://buy.humehealth.com/metabolic-age-calculator
- Existing study sources and Garmin references retained in app.
