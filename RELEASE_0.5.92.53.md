# Compass Life 0.5.92.53 – Performance & Responsiveness

## Scope
- Mobile menu toggle updates the mounted sidebar and ARIA attributes directly, without rebuilding the workspace.
- Navigation group changes replace and rebind only the main navigation. Focus/Extended behavior, menu placement, icon-only capture, routes and visible markup are retained. The existing full-render path remains the fallback if the sidebar is missing.
- Unsubmitted inputs, open workspace details and the existing calendar DOM remain mounted during menu actions. Explicit navigation still uses the normal route handler.
- Existing opt-in local runtime measurement now distinguishes menu DOM work, group updates and event input waiting time (modern browser timestamps). Export uses the current release number. No content or task titles added to trace.
- Menu state resets on vault lock. No change to data schema, calculations, sync, worker or persisted preferences.

## Verification
272/272 release tests passed in default timezone and Europe/Vienna. Chromium navigation integration: five widths, both modes, no full workspace render for menu/group actions, draft and details retained, explicit route verified. Companion and fitness browser regression tests passed at five widths each. Import graph 396 modules; worker syntax passed. Browser tests use extracted production components with synthetic state; no full PWA, live vault, device or network performance measurement. Vite build blocked by missing dependency (vite not found). Full historical test suite not run. Not deployed. No measured claim of actual phone latency or improvement factor.

## If lag remains
Settings → Laufzeitmessung · Gerät → Messung starten. Return to Heute, open/close menu and groups several times, then return to Settings and export. Trace is opt-in and in memory; no upload. Stop measurement after exporting.
