# Install 0.5.91.93

1. Back up the encrypted vault (including the imported clinical archive). Verify current repository version 0.5.91.92. Apply the incremental ZIP from the repository root, replacing its included files, or use the full source. No deletion/migration of existing vault data is intended.
2. Do not copy any personal laboratory JSON into the repository. No re-import required if your archive already exists in the same vault.
3. Run `node --test tests/compass-059191-healthspan.test.mjs tests/compass-059192-lab-archive.test.mjs tests/compass-059193-recovery.test.mjs`, then `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on production build failure.
4. Open Insights → Gesundheit & Körper → Healthspan. Check the recovery summary, recent dates, coverage, card trends and laboratory history. Switch graph period between 7, 28, 90 days and all; the reference comparison windows stay fixed. Verify personal records are still present after unlock. Sync Garmin normally.
5. Scores are experimental trend aids, not diagnosis or safety clearance. Old or insufficient data must not be interpreted as normal. No background notifications.
