# Compass Life 0.5.92.50 – Mobile First

Base: 0.5.92.49. UI refinement only; no worker, database or journal schema changes.

- Mobile Today (<=760 CSS px): compact cards and date navigation, month calendar hidden until requested via calendar icon, separate transient hints disclosure (does not overwrite desktop preference). Collapsed toolbar includes counts for unassigned teaching preparations and birthdays; family and planning warnings retain existing behavior.
- Workday at <=500 px container width: single-column calendar, compact controls, larger task and filter targets, on-demand task pool. Selecting a task closes the pool and reveals native duration and start-time selection. Day options are read-only previews through the existing placement validator, including complete duration and theme exceptions. Week picker also offers duration selection. Moves retain block duration and identity. Existing desktop drag/drop remains available.
- Quick utility row on phones prioritizes feeling and food recording, other controls remain horizontally scrollable. Research First and inspector inputs are sized for touch. No new main navigation or data fields.
- Date changes from month calendar clear stale placement selection. The month and hint disclosure reset on lock. Mobile hint expansion is session-local.

Limitations: calendar grid remains scrollable; the native picker avoids tiny quarter-hour targets for scheduling, but short existing calendar blocks still use their original inline controls. Mobile month and hints use viewport width at render; rotation may need a subsequent render. Full production Vite build unavailable in this environment (vite not installed). Live vault, sync, physical phone and complete historical suite not tested. No deployment performed.
