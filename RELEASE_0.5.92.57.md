# Compass Life 0.5.92.57 — Smooth Workday

- Today / Mein Arbeitstag: area filters and more/less update only the candidate pool using the model of the mounted screen. Rebind the existing click and drag handlers; preserve the calendar DOM, selection, and scroll. If the snapshot is invalid, fall back to the full render. Invalidate on render, mutation and persistence. The mobile task-pool toggle updates its existing class and button only.
- Weekly grid starts at 07:00 local wall time, expanding earlier only for timed events or existing work blocks. Clip visual availability/free zones to the displayed range; do not alter underlying capacity, real calendar events or validated native picker options. All-day events remain in the separate row.
- Ephemeral task hierarchy and planned-minute indexes eliminate repeated collection scans in nextActions, dayCandidates and workday models. Deadline child detection uses a Set. No persistent cache, new data fields, or external calendar writes.
- Existing .56 clock path, meeting agenda, nutrition and other UI retained. Meeting Agenda performance remains planned for .58; actual day/week switching and task placement still use the full render.
- No worker change, database migration, or new dependency.

## Verification
290 release tests passed, zero failed, one optional .56 benchmark skipped, in default timezone and Europe/Vienna. Chromium component harness at 320, 390, 600, 1024, 1440 px, using production markup and extracted handlers with synthetic state; filter tests preserve calendar node and full render count, drag/drop after filtering, touch picker, theme and rolling regressions passed. 397 module import graph and worker syntax checks passed. Benchmark .56 vs .57 on synthetic data compares identical model results (see TESTRESULTS). Production Vite build blocked by missing Vite dependency; no physical device, real vault, live sync or full historical suite tested. No deployment.
