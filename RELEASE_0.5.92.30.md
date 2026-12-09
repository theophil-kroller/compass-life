# Compass Life 0.5.92.30 – Dialog Reliability Hotfix

Base: original 0.5.92.29 full source. No data migration. Today layout, HRV/health calculation, calendar, UKO, and bridge code unchanged.

## Changes
- Background UI refresh is deferred only for an unchanged unlocked view. Explicit dismissals and UI state changes take precedence. Existing draft protection remains in place. Lock transition clears transient feedback.
- Nutrition quick capture and inspector: explicit dismissal (X, Escape, backdrop), on successful local save/delete close after persistence, show visible status. Failed writes keep the dialog and report errors. A shared in-flight write gate prevents overlapping nutrition submissions and duplicate taps. The gate is local to this app instance, not a cross-device deduplicator.
- Nutrition search and sticky close button no longer overlap when scrolling. Dialog and inspector constrained to viewport; close buttons remain accessible. Search scrolls with the content inside quick capture.
- Task archive triggers an explicit final repaint after clearing the inspector selection. Inbox archive, time and touch deletion likewise explicitly repaint after persistence. Basic click handlers are bound independently of optional health island refresh.
- Nutrition history navigation explicitly switches out of focus mode when required.

## Verification and limitations
See TESTRESULTS_0.5.92.30.txt. Node branch tests use simulated persistence; Chromium tests are isolated component fixtures with production nutrition markup, CSS, and UI lifecycle helpers, not an end-to-end app test. The complete app could not be navigated in the available Chromium environment (ERR_BLOCKED_BY_ADMINISTRATOR), and Vite is not installed here. The exact initiating cause of the reported regression on the user's actual device has not been reproduced. The sticky search/close overlap was reproduced in a component test and addressed. Existing idle-lock timing is deliberately unchanged. Real browser/PWA, vault, remote sync and device behavior need validation. The 82 pre-existing failed test names are identical to .29.
