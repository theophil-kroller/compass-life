# Compass Life 0.5.92.98

## Included

- Removed repeated introductory headings in Recovery & Load, Body & Metabolism, Clinical History, and Experiments.
- Nutrition overview begins with “Was sagen mir die Daten?”; the period-count preamble is removed.
- Nutrient intake period and estimation basis are available below the cards in the collapsed methodology detail.
- Shared period buttons remain visible but disabled in Experiments, whose timeline is defined by each experiment.
- Muscle-volume charts explain that provisional MV/MEV/MRV zones are not automatic set recommendations.
- Existing labels, chart data, historic values, saved experiments, and training rules remain intact.

## Training-volume interpretation

The chart counts documented direct work sets for each muscle by calendar week. Its current default reference bands are generic estimates (MV 4, MEV 8, MRV 16) unless individually configured. Gray means fewer documented direct sets than the estimated MV band. These bands are display guidance only; the coach does not currently use them to recommend adding sets. Coach decisions continue to use existing training-plan, recovery, performance, RIR, and safety logic. This avoids turning uncalibrated estimates into personalized prescriptions.

## Validation

- `npm run build`: passed.
- `npm run check:deploy`: passed; 466 passed, 1 skipped, 0 failed.
- Focused Healthspan, hypertrophy, and new presentation tests: 32 passed, 0 failed.
- No manual browser or phone visual review was performed for this build.
