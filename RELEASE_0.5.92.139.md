# Compass 0.5.92.139

## Garmin Smart Import

- Garmin activity-detail CSVs now join to already imported sessions by Activity ID, including sessions committed earlier in the same multi-batch Smart Import run.
- Activity IDs are retained from Garmin FIT filenames and preferred over timestamp matching when complementary files are merged.
- Common generic Garmin set labels can contribute to broad muscle groups without being treated as an exact exercise identity for load progression.
- Removed the separate manual assignment card from the Muscle Map page. The existing actual-weight correction view remains available.
- Updated import guidance to describe automatic matching through Smart Import Hub.

## Verification

- `npm run check:deploy` passed: 579 tests passed, 1 skipped.
- `VITE_BASE_PATH=/compass-life/ npm run build` passed.
