# Compass 0.5.92.17 — Family Foresight & Health Clarity

Base: 0.5.92.16. No Worker or D1 changes. Existing nutrition and research widgets and encrypted snapshot restore remain in place.

## Family foresight
Today Proactive Intelligence reads the existing calendar cache and checks named school-free events through the next 30 days, including holidays already underway. Recognizes school-autonomous days, school-free days, no lessons and school holidays. Daniel is explicitly enabled as a calendar-name prefix/subject for this release; other children use existing enabled Family Radar profiles and aliases. Explicit opt-out is respected. Cancelled events, reminder entries, generic unnamed school holidays and duplicates for the same person/date range are excluded. All-day calendar end dates are exclusive. The current planning suggestion is to arrange childcare/location and, where needed, apply for time compensation or leave 14 days ahead. This is not a verified employer deadline. Events remain informational; no automatic application, leave booking, calendar write, or task creation. Hints repeat while relevant; actual childcare and approval are not inferred. Missing/stale calendar coverage is explicitly indicated. No new calendar polling or network calls.

## Today health clarity
- Morning Body Battery and latest completed daily median are shown separately with dated battery icons. Visual grouping: 0–25 red, 26–75 orange, 76–100 green (middle categories combined for compact display). Missing measurements remain neutral. Daily median requires the existing minimum of 12 distinct measurements per day; unfinished days are excluded.
- Health Score uses the same existing Compass 28-day target-achievement index (sleep, steps, night stress); colored semicircle uses existing 50/80 cutoffs. Not a comprehensive clinical health score. Different selected periods in the large dashboard can yield different values.
- HRV shows the last seven completed days' median relative to the preceding 28 days; empirical 10th–90th percentile interval requires 14 valid reference nights. This is a descriptive personal band, not a population norm, confidence interval or Garmin native HRV status.
- Sleep deficit uses red for observed positive deficits against 7 hours per recorded night. Coverage and incomplete data remain visible.
- Metabolic Capacity retains the existing relative recovery index, with a 0–100 bar, baseline marker, comparison in points and interpretation relative to personal level (±5 points, display heuristic). No metabolic diagnosis.
- Proactive recovery explanations now give units for recent and reference values and clarify that the reference is the preceding 28-day personal median, not a target.
- Old encrypted snapshots remain readable; a one-time signature revision triggers regeneration of added fields. The existing card keeps its stored values during this process. No new timer or server requests.

## Limits
No real device/calendar account validation in this environment; exact calendar title conventions and archive coverage need checking on the user's device. Vite production build unavailable (dependencies not installed). No Garmin watch/OMRON integration in this release.
