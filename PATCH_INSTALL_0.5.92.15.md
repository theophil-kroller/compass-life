# Install 0.5.92.15

1. Export encrypted vault backups on both devices. Do not clear browser storage. Patch applies to the exact .14 source; extract at repo root and overwrite included files. Full Source is cumulative. No deletions.
2. In your dependency-enabled environment run `npm install`, `npm run check:deploy`, `npm run build`, then deploy as usual. Worker/D1 unchanged. Update both PWA installations and check .15 version.
3. Open and unlock normally; existing automatic sync remains active. In Today scroll to Personal Early Warning. Toggle its details, scroll, switch focus back to the app and trigger an ordinary sync. During same-day refresh verify that four tiles stay present, the last calculation is labelled until refreshed, and the details choice remains unchanged. Check desktop and phone.
4. Open Research & Dissertation in Today, Weekly Review or Zeitjournal. Set a weekly goal (e.g. 10 h if appropriate); verify saved value on both .15 devices after their normal sync. Check existing completed research entries against totals. Overlapping recorded intervals should count only once. No test health measurements are needed.
5. Browser smoke-test fixture: `tests/compass-059215-early-warning-browser.html` can be served from repo root via a local HTTP server. This isolated fixture is not a full app E2E. Automated browser execution timed out here.
