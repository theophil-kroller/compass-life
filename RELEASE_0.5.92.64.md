# Compass Life 0.5.92.64 – Stability & Feature Freeze

- A single sort icon toggles manual ordering and Q1–Q4, followed by unclassified tasks. Stable manual order within each quadrant; sort before truncation. Compatible with area and priority filters, day and week views. No change to task hierarchy, deadlines or saved manual order.
- The view preference is device-local and survives reload when localStorage is available. The grip is disabled in priority view; switch to manual to reorder. Task cards remain draggable into the calendar. No vault write for sort changes.
- The existing workweek browser harness now loads the actual priority modules and hint renderer.
- Regression: check:deploy passes (329 pass, 1 optional benchmark skipped); 402 named JS imports linked, worker syntax checked. Release suite also passed under Europe/Vienna before final icon-only change. Chromium sort, nutrition and strategic-priority component tests pass at 320/390/600/1024/1440 px. Workweek harness printed successful assertions at all five widths, but the process did not return a confirmed successful exit before timeout; not counted as a fully passed run. Synthetic fixtures, simulated persistence, no live device sync or production build. Local Vite unavailable.
- No worker deployment or database migration. Feature freeze recommended after live deployment and acceptance checks.
