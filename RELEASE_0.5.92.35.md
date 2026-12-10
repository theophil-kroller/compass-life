# Compass Life 0.5.92.35 · Next Actions & Mensa Today

## Next Actions
- Adds lightweight perspectives based on existing task/project categories: Forschung, Lehre, Administration, Privat and Allgemein. An `Allgemein` task inherits its project's category for filtering; no task records or categories are rewritten.
- Adds combined filters for area and planning state: Liegengeblieben, Heute geplant, Deadline überfällig and Weitere.
- Adds immediate search across task title, note, tags, context and project title. Search is client-side and does not send data to a service.
- Planned tasks from a previous day are highlighted in amber and labelled with their previous planned date / yesterday intention. Hard overdue deadlines retain their red warning.
- Existing manual ordering is preserved. Drag/reorder controls are temporarily hidden while any filter is active so filtered rows cannot accidentally reorder the unfiltered list.
- No automatic carry-forward, no deadline creation, no category migration and no task edits are performed.

## Mensa Today
- Restores a compact, always-visible Today menu strip on Austrian workdays, independent of the preparation area being expanded or collapsed.
- Shows the saved dish throughout the workday, not only between 11:00 and 14:00.
- A single explicit click logs the Study-Teller as eaten through the existing encrypted nutrition journal. Afterward the strip confirms the meal is already recorded and hides the logging button to prevent duplicates.
- If no dish is stored for today, the strip clearly says so and offers a link to the Mensa catalog. Weekends and Austrian public holidays remain quiet.
- Today still does not load the full Mensa catalog module, trigger a web lookup or invent a menu. The saved menu catalog remains managed under Insights → Ernährung → Mensa.

## Data and compatibility
- No database schema change and no data migration.
- No new task properties or new backend endpoints.
- Existing task categories, project categories, manual ordering, context tags, due dates and encrypted nutrition entries are reused.
- The Mensa strip only records consumption after an explicit click; viewing a menu never marks it as eaten.

## Verification
- Focused feature/regression set: **66/66 tests passed**, including area mapping, project-category fallback, planning-state flags, combined search/filter behavior, no task mutation, Mensa morning/midday/afternoon display, explicit consumption, duplicate prevention, no-menu CTA and weekend suppression.
- `npm run check:deploy`: **33/33 deployment tests passed**; worker syntax checks passed; import graph validated 383 modules with no missing relative imports.
- Full `npm test` did not complete within the 300-second execution limit (it reached test 1,656). Before timeout it surfaced failures in two older nutrition-recipe tests in unchanged files; this release does not claim the entire historical suite is green.
- `npm run build` could not run because Vite is not installed in the build environment (`vite: not found`). No compiled production bundle or live deployment is claimed.

## Known limitations
- Area classification uses existing task categories; `Allgemein` inherits the linked project's category. Tasks without a meaningful category or project remain in Allgemein and may need manual classification in the existing task editor.
- The search indexes local task titles, notes, tags, context tags and project titles only; it does not search Outlook email bodies or external documents.
- The Mensa Today strip can show only menu entries already saved in the encrypted catalog. It does not retrieve the live menu automatically.
- Reordering while filtered is disabled intentionally. Clear the filters to restore the existing manual drag / arrow controls.
