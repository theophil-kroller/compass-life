# Install 0.5.91.95
1. Back up your encrypted vault. Verify the base version is 0.5.91.94. Extract the patch at repository root and overwrite included files, or use the full source. No files need deletion.
2. Do not copy private health/lab JSON to public GitHub. Previously imported records remain available; no migration or new import required.
3. Run `node --test tests/compass-059191-healthspan.test.mjs tests/compass-059192-lab-archive.test.mjs tests/compass-059193-recovery.test.mjs tests/compass-059194-health-intelligence.test.mjs tests/compass-059195-premium.test.mjs`, then `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Insights → Gesundheit & Körper → Healthspan. Check current measurements, periods, recovery and body comparison; verify previously imported laboratory history. Set birth date in profile if you want Fitdays device-age comparison. Segmental visualization requires all five muscle regions from one scale record.
5. The supplied previews use synthetic data, not your personal values. The test only rendered the dashboard markup/CSS in Chromium, not the live encrypted application.
