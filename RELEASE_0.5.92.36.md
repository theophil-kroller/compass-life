# Compass Life 0.5.92.36 · Next Actions area assignment

## Changes
- The task inspector now shows the `Bereich` field directly, rather than hiding it inside the collapsed `Titel, Projekt & GTD-Status` section.
- The five area chips remain filters when clicked and are also draggable. Dropping one on the visible `Bereich` field selects the corresponding existing task category:
  - Forschung → `Forschung`
  - Lehre → `Lehre`
  - Administration → `Verwaltung`
  - Privat → `Familie`
  - Allgemein → `Allgemein`
- The user still confirms the edit with the existing **Speichern** button. This avoids silently saving while other inspector fields may also contain unsaved edits.
- The category is saved through the existing task update path; the current area filters and counts are recalculated from the saved task state.
- On touch devices, where dragging is inconvenient, the visible selector works directly.

## Data compatibility
- No database or Worker schema change.
- No migration and no new task fields.
- Existing detailed categories such as `Meeting`, `Weiterbildung`, `Pruefungen` and `Beziehungsdynamiken` remain available in the selector and continue to map into their broad area.
- A task with category `Allgemein` still inherits its linked project's category, as in 0.5.92.35. This behavior is unchanged.

## Verification
- Targeted area mapping, UI visibility, duplicate form-field prevention and drag/drop wiring tests added to the deployment test set.
- Exact results to be filled after local and CI checks complete.

## Limitations
- Drag-and-drop is a desktop/mouse convenience; touch users should use the visible dropdown.
- Dropping a filter chip only selects the category. The user must click **Speichern** to persist it.
- The broad `Allgemein` value continues to inherit a linked project's category. An explicit task-level override of a project's area would require a separate data-model decision and is not introduced here.
