# Compass Life 0.5.92.60 — Calendar Fluidity

- Stable delegated drag/drop on the day/week tracks, including overlays, with target-time preview and horizontal edge scrolling. Background same-view renders defer while a gesture is active. The original task/date/availability validation still applies; no external calendar writes.
- Resize unfinished current/future Compass blocks using their bottom edge (pointer/touch, or focused handle + arrow keys). Preview duration and end time; save on release. 15-minute delta, 5–240-minute bounds. Existing appointments, other blocks and protected themes remain protected. If necessary, explicitly confirm a revised task estimate; declining leaves both unchanged.
- Scoped workday repaint for normal day/week switching, selection and successful placement/resize; explicit planning panels still use the full render. Preserve week scroll and resize keyboard focus. Calendar changes retain existing encrypted full-vault persistence (not a new delta journal).
- Version 0.5.92.60 in active client, visible release and both package manifests. No worker changes or migration.
