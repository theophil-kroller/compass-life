# Patch 0.5.92.137 → 0.5.92.138

This patch fixes the GitHub Actions deployment failure. A release test previously tried to read a private CSV from a fixed local upload path. It now uses a small inline fixture, so the test runs in GitHub Actions and locally.

## Apply

1. Extract the patch into the Compass repository root and allow the included files to replace existing files.
2. Commit or upload the changed files to the `main` branch to trigger the Pages workflow.
3. The app features from 0.5.92.137 are unchanged.

Verified with `npm run check:deploy` and `VITE_BASE_PATH=/compass-life/ npm run build`.
