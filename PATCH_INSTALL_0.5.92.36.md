# Compass Life 0.5.92.36 patch

This patch is based on the actual repository source at 0.5.92.35 / commit `c0e5a1c0f8014c1021a4d58c0d30d561e58f6abe`.

## Apply
1. Unzip this archive into the root of the Compass Life repository and allow the listed files to be replaced.
2. Install dependencies in the repository root: `npm install --no-audit --no-fund`.
3. Run `npm run check:deploy`.
4. Run `npm run build` with `VITE_BASE_PATH=/compass-life/` in the build environment.
5. Commit and push the changed files to `main` to trigger the existing GitHub Pages workflow.

No database migration or Worker deployment is required.

## User interaction after deployment
- Open **Next Actions** and select a task to show its inspector.
- The **Bereich** field is now visible without opening the metadata accordion.
- Click a category in the dropdown, or drag a Bereich chip (Forschung, Lehre, Administration, Privat, Allgemein) into that field.
- Click **Speichern**. The saved task then contributes to the corresponding filter count.
- On mobile, use the dropdown; drag-and-drop is only a desktop convenience.
