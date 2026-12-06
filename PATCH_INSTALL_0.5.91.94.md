# Install 0.5.91.94

1. Back up your encrypted vault. Verify the current version is 0.5.91.93. Unzip the patch at the repository root and overwrite included files, or use the full source. No deletion of existing files or re-import of your personal laboratory archive is necessary.
2. Do not copy any personal health/lab JSON to the public repository. Existing stored measurements are read as before.
3. Run `node --test tests/compass-05919{1,2,3,4}*.test.mjs` (Bash; on Windows specify all four file names), `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Insights → Gesundheit & Körper → Healthspan. Compare the Schlafdauer card to the native Garmin sleep view; check Recovery coverage details if a score is missing. Confirm last dates and Body Battery peak/wake charts, nocturnal stress, sauna visit counts, and the existing clinical archive. The new sleep reader works with previously imported Garmin phase totals. Actual sleep-window stress and recharge depend on imported timestamped wellness points.
5. The 28-day battery counts are counts of sufficiently sampled observed days, not complete-day guarantees. The new semen analysis fields are optional and need actual lab results.
