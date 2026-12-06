# Install 0.5.91.99
1. Back up encrypted vault. Verify 0.5.91.98. Extract patch at repo root and overwrite included files, or use Full Source. No deletions/migration.
2. Do not upload personal lab archive or private health exports to GitHub. Previously imported lab values remain intact.
3. Run `node --test tests/compass-05919[1-9]-*.test.mjs`, `npm run check:deploy`, `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Healthspan; verify score arc and selected time period, red/green borders, HRV trend and V-Taper chart. Confidence band requires sufficient daily observations.
5. Reimport original Garmin wellness FIT/ZIP and/or Garmin daily summary JSON through existing Health import, not a new account connection. The old parser discarded daily RHR/intensity fields. Check RHR and intensity against Garmin Connect. VO2max/Fitness Age/SpO2 only appear if explicit supported fields exist; otherwise manually add dated values or leave absent.
6. Healthspan > Gesundheitsprofil: confirm existing smoking status and once-only secondhand smoke / inhaled nicotine fields for LE8. Automatic food index appears separately from standardized MEPA score. No new personal values assumed by code.
