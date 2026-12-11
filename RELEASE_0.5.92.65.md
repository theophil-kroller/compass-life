# Compass Life 0.5.92.65 — Consistent Task Management

Base: 0.5.92.64. Client-only update; no worker deployment or database migration.

- Next Actions and project outlines use the existing Covey priority controls and shared encrypted priority metadata. Priority filters and the local sort preference work in both views. The standalone Next Actions list uses the six-dot pointer/keyboard grip and supports filtered reordering.
- Project priority sorting is view-only within sibling groups. Filtering retains ancestors; structural drag/drop is available in manual, unfiltered project view only. Sequential project availability is unchanged. Completed tasks and shopping templates do not expose priority editing.
- New tasks can optionally be classified in the create form. The task and its priority are saved in one encrypted GTD journal delta; rollback restores both. Inspector priority is an independent immediate save and does not change unsaved inspector fields.
- Project availability is indexed once per outline render. Hierarchical task traversal uses grouped children. Research Cockpit is opened explicitly in the project view instead of being built eagerly. Priority warnings use the existing radar, calculated during idle time when Q2 controls are visible. Priority changes and filters update the outline without rebuilding the project inspector.

## Verification

`npm run check:deploy`: 402 JS modules (path and named-import checks), worker syntax checks, 335 release tests passed, one optional test skipped. Europe/Vienna repeat: 335 passed, one skipped. Chromium component test passed at 320, 390, 600, 1024, 1440 px, using synthetic state and in-memory persistence. It exercises actual Next Actions/project markup, sort/filter handlers, six-dot pointer reorder, area assignment, priority editing, create radio, and preservation of draft nodes during scoped updates. Unit tests cover delta replay/rollback and sequential hierarchy.

Synthetic benchmark: 3,000 total tasks, 500 displayed tasks, median of nine runs, identical availability results: 185.677 ms unindexed versus 0.695 ms indexed (including index construction). This measures only the availability computation, not full UI latency.

Limitations: local Vite production build unavailable (`vite: not found`); GitHub Actions must build before deployment. No live personal vault or two-device sync test. Research cockpit now opens on demand. Project sorting does not flatten nested tasks or change execution dependencies; project manual hierarchy drag remains native HTML drag/drop, not a new touch sorter. Priority metadata sync requires the existing encrypted journal mirror. Existing Today workday controls retained. No actual device latency measurement.
