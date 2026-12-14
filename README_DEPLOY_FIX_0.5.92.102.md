# Deployment test fix for Compass Life 0.5.92.102

Extract this ZIP into the repository root and upload/commit the replacement test file at:
`tests/compass-059259-instant-nutrition.test.mjs`

The 0.5.92.102 implementation routes menu capture sync through `scheduleWorkFocusSync102(0)`. This test previously expected the older direct call `scheduleJournalSync(0,true)`, causing GitHub Actions validation to fail before the production build and Pages publish steps. The application implementation is unchanged by this test-only fix.

After committing the replacement file to `main`, verify that the `Deploy Compass Web` workflow completes successfully. This ZIP does not itself deploy the site.
