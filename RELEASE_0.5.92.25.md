# Compass Life 0.5.92.25 – Today KISS

Base: actual 0.5.92.24 full source. Only Today/Research presentation, Outlook calendar identity and Inbox flag presentation changed. No changes to Healthspan, GTD task eligibility, task order, deadlines, rolling planning, sync intervals, Outlook Bridge, backend or Garmin app.

## Calendar
- Default Meine Termine: all events from the Google primary calendar and explicitly selected personal Outlook calendars; events from all other or unassigned Outlook calendars only if the original title begins with the token KRO (case-insensitive, optional parentheses/brackets). No known colleague-code list required. Regression coverage includes all nine supplied colleague prefixes, including the two-letter prefix VO, in lower and upper case. A title containing KRO in the middle or a longer word such as KROller does not qualify. Alle Termine switches back to the existing complete visible event list (existing hidden/routine/source rules still apply); saved display preference remains.
- Outlook snapshots already provide calendar IDs and names. Retain the metadata in the existing encrypted calendar archive and propagate calendar IDs to the display projection. No Bridge upgrade. Older cached rows retain IDs but may not have display names until the next successful Outlook refresh.
- One-time selection: Today → Termine → Eigene Outlook-Kalender auswählen → check only personal calendar(s) → Speichern. Stored in the existing encrypted uiPreferences. Until selected, Outlook rows without KRO at the beginning are not considered personal; the summary explicitly indicates assignment is required. Google primary remains visible. No ownership inferred from arbitrary account display names. All remains accessible. Cross-device propagation of preference not verified.
- This is a Today display filter only. It does not remove calendar data, change Forecast filters, or assume shared calendars are free for rolling planning. Existing Google/Outlook cross-calendar dedup unchanged; copies already in the personal Google calendar are treated as personal. Actual calendar ownership and naming need confirmation by the user.

## Research
- Today now shows a compact Research First strip with exactly the next existing eligible research action, known estimate if any, Öffnen and Mehr. No fictional task or forced estimated time; explicit message if no project or no eligible action.
- Mehr opens the full existing research cockpit in a native modal dialog, with close button and Escape. Roadmap, weekly hours, checkpoints, dialogue, prompt, import and project selection remain in that dialog and in the existing project view. The existing model and task/action handlers are retained. The modal is reopened on ordinary Today rerender; switching to project or opening a task closes it. Full-app draft preservation across background rerenders has not been verified.

## Inbox
- Existing Outlook flagged-mail review card immediately below the Inbox heading, ahead of search and list. Red flag and count of not-yet-imported messages in the summary, collapsed unless explicitly opened. Today also uses a red flag. No automatic import/clearing of Outlook flags; existing confirmation and local read-only bridge unchanged. Real mailbox and automatic refresh not tested. No extra polling.

## QA
See TESTRESULTS_0.5.92.25.txt. Isolated Chromium tests used real component markup/CSS with mock records and simulated event binding, not a fully built app. No live personal vault, Windows Outlook, or cross-device test. Vite dependency unavailable, production bundle not created. 82 preexisting test failures unchanged by exact test name/multiplicity. User requested compactness; no additional features included.
