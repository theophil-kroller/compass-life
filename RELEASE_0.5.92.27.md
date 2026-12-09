# Compass Life 0.5.92.27 · Balanced Today

Base: actual 0.5.92.26 full-source archive. Presentation-only correction.

- Expanded top preparation: teaching/events on the left, family/birthdays in the middle, compact calendar sync on the right. Mobile stacks the columns. Original top-level preference stays in place. Family proactive hints and confirmation actions remain in the family column. Top hint counter counts family hints only.
- Calendar rows keep actual provider status, last successful date, Google authorization/refresh and Outlook refresh/setup actions. Full diagnostics in System remain unchanged. No change to network scheduling or tokens.
- Health & Regeneration returns to the existing right Today inspector rail, with the original Personal Early Warning card and health hints; independent native disclosure starts open, remembers state during the unlocked session including inspector refreshes. On mobile it follows the existing responsive rail layout.
- Rolling proposals and research pace hint move to existing optional Weitere Planung area, no automatic scheduling. Mensa remains an optional small disclosure in the teaching column.
- No changes to GTD, task ordering, calendar ownership filter, research compact card, mailbox or health calculations.

## Verification
99/99 targeted Node tests; 33/33 deployment release tests; full npm test 2920 passed, 82 failed (exact same failing test names as .26 log). Two net additional tests. Node syntax checks passed. Chromium isolated tests (actual top rendering branch + health fold helper, mocked data and outer toggle): 1600x900 and 390x844 passed. Does not verify complete app integration or user data. Production build attempted, fails because Vite is not installed here. Existing 82 failures not repaired. No actual Outlook or Garmin connection tested. No database or bridge changes.
