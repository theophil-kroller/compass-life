# Compass Life 0.5.92.66 — Instant Interaction

Base: 0.5.92.65. Feature freeze: performance and consistency only.

- Next Actions: selecting a task replaces only the inspector contents, preserving the list, filters, create form and existing encrypted drafts.
- Projects: selecting a task in the open project replaces or mounts only the task inspector. Move destination options are generated on first focus/pointer interaction instead of on every task selection.
- Next Actions and Projects: the pencil replaces only the title cell. Enter or checkmark saves via the existing encrypted GTD delta; Escape or cancel restores the original cell. The optimistic title is visible before local storage completes. A failed write restores the previous task and retains the typed title for retry. Explicit renders or unusual contexts may still use the full render fallback.
- Inspector project and parent option generation uses indexed groups rather than repeated full scans. Title changes also update unchanged inspector title drafts after durable storage; intentional independent title edits are retained.
- Background renders and automatic sync defer while the inline editor is present; priority analysis waits for a quiet interaction interval. GTD delta comparison skips identical shared entries. Existing sync protocol, vault encryption and task hierarchy are unchanged.
- Performance trace records scoped inspector and title editor operations. No new UI controls or API/database migration.

## Verification
`npm run check:deploy`: 339 pass, 0 fail, 1 skipped. `TZ=Europe/Vienna npm run test:release`: same. 402 JS modules linked and worker syntax checks passed. Chromium component test at 320, 390, 600, 1024, 1440 px with 80 synthetic tasks, real scoped handlers and draft guard, minimal inspector markup and simulated 150 ms storage/failure. Production Vite build unavailable locally (`vite: not found`); real device timing, full app rendering and live sync not validated. Existing full render fallback remains for cross-project selection, explicit navigation and other views.

Upload patch preserving directory structure. No worker deployment required.
