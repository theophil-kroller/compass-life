# Install 0.5.91.92

1. Back up your encrypted vault. Verify the base is 0.5.91.91. Apply the incremental patch from the repository root, replacing the included files, or use FULL_SOURCE.
2. **Do not copy the separate private lab JSON into the repository, public assets, CI or deployed website.** It contains personal health data in plaintext. Keep it outside the repository and store/delete the plaintext copy appropriately after import.
3. Run `node --test tests/compass-059191-healthspan.test.mjs tests/compass-059192-lab-archive.test.mjs`, `npm run check:deploy`, then `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open updated Compass, unlock the vault, go to Insights → Gesundheit & Körper → Healthspan → Laborarchiv. Choose the private JSON from your device, then select “Datei prüfen & importieren” and confirm. Check the counts and selected values against the source. Reopen after locking/unlocking to verify persistence; make a fresh encrypted backup.
5. Re-importing the same file skips unchanged IDs; different data with the same ID reject the entire batch. Old data are not current measurements. No automatic clinical sync or risk calculation.
