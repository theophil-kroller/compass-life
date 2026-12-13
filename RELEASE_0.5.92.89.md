# Compass Life 0.5.92.89

## Deployment repair

- Updated the frozen full-source application's release constant to 0.5.92.89. This resolves the stale 0.5.92.87 version embedded in the `.88` source snapshot, which caused seven release consistency checks to fail in GitHub Actions.
- Added the exact warm-up set clarification expected by the hypertrophy chart test.
- No health, nutrition, user data, or Cloudflare Worker logic changed in this repair.

## Verification

- `npm run check:deploy` — passed; import checks, Worker syntax checks, and 400 release tests (399 passed, 1 skipped).
- `npm run build` — passed; production PWA bundle generated. Existing Vite chunking warnings remain.
- GitHub Actions `.88` failure was reproduced from its logs: 8 failed tests total, 7 tied to the stale release/consistency text and 1 to the missing chart clarification. The Pages publish job was skipped because validation failed.
