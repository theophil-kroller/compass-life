# Installation 0.5.92.00
1. Back up encrypted vault. Verify source version 0.5.91.99. Extract patch at repo root, overwriting included files; alternatively use Full Source. No file deletions or vault migration.
2. Do not upload private lab archive or health exports to GitHub. Existing imported values and touch records remain in the vault.
3. Run `node --test tests/compass-05919[1-9]-*.test.mjs tests/compass-059200-physiology.test.mjs`, `npm run check:deploy`, `npm run build` in the environment with dependencies. Do not deploy on failure.
4. Open Healthspan, test LE8 right-hand observed values and date labels; body composition reference bands; HRV and Body Battery color zones; social activity dates and source deduplication. No need to reimport already stored clinical or touch values. Garmin intensity and resting HR still depend on compatible data imported via .99 parser.
5. For full official LE8, provide missing standardized MEPA and nicotine-exposure details and fresh compatible clinical measurements. The Compass nutrition index remains distinct.
