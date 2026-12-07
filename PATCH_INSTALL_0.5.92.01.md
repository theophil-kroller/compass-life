# Installation 0.5.92.01
1. Back up encrypted vault; check current source version 0.5.92.00.
2. Extract patch at repo root overwriting included files, or use Full Source. No file deletions, no schema migration. Do not upload personal health exports to GitHub.
3. Run `node --test tests/compass-05919[1-9]-*.test.mjs tests/compass-059200-physiology.test.mjs tests/compass-059201-visual-strength.test.mjs`, `npm run check:deploy`, `npm run build` in the environment with dependencies. Do not deploy on failure.
4. Open Healthspan; compare selected periods; check focus battery fill, sleep colors, paired recharge, HRV reference bounds, body silhouette, strength card, cardiovascular flags and social comparison. No reimport required for already stored records.
5. Fitdays segment measurements and valid strength sets must exist for their respective cards. Functional performance is not converted into age in years. Existing Garmin and laboratory input requirements remain unchanged.
