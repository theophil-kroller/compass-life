# Compass 0.5.92.138

## Deployment fix

- Replaced a CI test dependency on a local uploaded CSV path with a self-contained Garmin activity CSV fixture.
- GitHub Actions can now run the Garmin importer integration test without access to the developer workspace upload directory.
- No app behavior changed in this build. The prior 0.5.92.137 application changes are retained.

## Verification

- `npm run check:deploy` passed: 575 tests passed, 1 skipped.
- `VITE_BASE_PATH=/compass-life/ npm run build` passed.
