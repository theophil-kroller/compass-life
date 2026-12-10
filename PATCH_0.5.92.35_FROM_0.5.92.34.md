# Patch 0.5.92.35 from 0.5.92.34

Apply this patch over the root of the exact `Compass_Life_0.5.92.34_FULL_SOURCE.zip` tree.

1. Extract the patch ZIP into the existing .34 source directory.
2. Allow the listed files to be overwritten and the new files to be added.
3. Keep the existing `client/public/runtime-config.json`, private configuration and user vault data unchanged.
4. Rebuild/deploy through the repository's normal GitHub Actions workflow after installing dependencies.

The patch contains source, tests, release notes and version metadata only. It has no database migration and makes no changes to the Worker or encrypted user data.

## Files changed
- `CHANGELOG.md`
- `BUILD_BASE_0.5.92.35.json` (new)
- `RELEASE_0.5.92.35.md` (new)
- `client/src/next-action-organization-v059235.js` (new)
- `client/src/main-full-v57759402510.js`
- `client/src/mensa-journal-v57759402512.js`
- `client/src/mensa-catalog-v57759402512.css`
- `client/src/style.css`
- `client/src/compass-release-v57759402519.js`
- `package.json`
- `client/package.json`
- `tests/compass-059235-next-action-organization.test.mjs` (new)
- `tests/compass-40-25-12-mensa-menu.test.mjs`
- `tests/compass-059202-visual-nutrition-metabolic.test.mjs`
- `tests/compass-059214-today-early-warning.test.mjs`
- `tests/compass-059215-research-balance.test.mjs`
- `tests/compass-059230-ui-interaction.test.mjs`
