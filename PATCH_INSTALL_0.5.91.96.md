# Install 0.5.91.96
1. Back up your encrypted vault. Verify the base version is 0.5.91.95. Extract the patch at repository root and overwrite included files, or use the full source. No files need deletion.
2. Do not copy private health/lab JSON to public GitHub. Previously imported records remain available; no migration or new import required.
3. Run `node --test tests/compass-05919[1-6]-*.test.mjs`, then `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Insights → Gesundheit & Körper → Healthspan. Review Health Score, Health Momentum, Fitness Age and previous recovery/body cards. Check actual recorded data and coverage. For Fitness Age, set birth date and model sex in the health profile, then enter a dated VO₂max via Laborwert / externer Marker hinzufügen (e.g. Garmin Connect measurement, source Garmin). No reimport of the private laboratory archive.
5. The supplied previews use synthetic records. Chromium testing rendered actual dashboard markup/CSS but not the full application or live vault.
