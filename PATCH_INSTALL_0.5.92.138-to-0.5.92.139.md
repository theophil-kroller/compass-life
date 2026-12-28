# Patch 0.5.92.138 → 0.5.92.139

This update removes the manual Garmin assignment card from the Muscle Map and fixes automatic joining of detailed Garmin activity CSVs with their matching workouts. Smart Import now uses the current Vault state across batches, retains FIT activity IDs from Garmin filenames, and prefers matching Activity IDs when combining summary and set details.

## Apply

1. Extract the patch into the Compass repository root and allow the included files to replace existing files.
2. Commit or upload the changed files to `main` to start the Pages workflow.
3. Import the Garmin Activities export and matching per-activity detail CSVs through Smart Import Hub. Matching Activity IDs are combined automatically.

Verified with `npm run check:deploy` and `VITE_BASE_PATH=/compass-life/ npm run build`.
