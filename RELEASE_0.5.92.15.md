# Compass Life 0.5.92.15 — Research & Dissertation Balance + stable Early Warning

Base: delivered Compass Life 0.5.92.14 Full Source (no files deleted).

## Research & Dissertation Balance
- Today inspector (current day, outside task editor), Weekly Review and Insights → Zeitjournal. Calendar week Monday–Sunday, actual completed recorded research time, configurable weekly goal, remaining hours, research share of recorded professional/research time, per-day breakdown and four-week history.
- Goal has no preset, accepts 0.5–80 hours in half-hour increments, and can be cleared. Existing encrypted journal sync includes the goal with timestamp-based deterministic merging. Both devices should use .15 to retain the new goal field reliably.
- Reads existing explicit research entries (professional/project journal entries with research/dissertation-related labels, and work activities classified as Forschung). Overlapping intervals are counted once. Unclassified work, planned calendar blocks and running timers are excluded. Incomplete Garmin coverage is labelled; no inference of unrecorded hours or research quality.
- Existing nutrition, health thresholds, cloud endpoints and worker unchanged. No extra polling.

## Early Warning stability
- Same four-metric layout during preparation and refresh, with reserved chart slots. A same-day prior snapshot remains visible as a clearly labelled last calculation, with neutral warning tone, not an active current warning. Other-day snapshots are not shown.
- Details remain open or closed as chosen through refreshes; the same DOM island is reused during same-day full screen/inspector renders. Identical canonical markup avoids unnecessary re-paint even when browser SVG serialization differs.
- The first real dataset or a genuinely changed description can still change card height. Actual scroll behavior in the deployed PWA requires device validation.

## Verification
27 focused research/early warning tests passed. 33 release/deployment tests passed; Worker syntax and import graph (366 modules) passed. Full historical suite .14: 2796 passed/82 failed (2878 total); .15: 2812 passed/82 failed (2894 total). Failing test names unchanged. Vite build attempted, missing Vite dependency (exit 127). Isolated Chromium smoke test attempted but timed out; browser/device E2E not verified. See TESTRESULTS_0.5.92.15.txt.
