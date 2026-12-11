# Compass Life 0.5.92.51 — Context-aware Companion

Base: 0.5.92.50 Full Source. Client-only update; no data migration or worker change.

- Mobile Today opens the day calendar with planning closed on entry. Day/week switches and date navigation close planning panels; explicit planning remains available below the calendar. Desktop saved view preference is not overwritten by mobile navigation.
- Right-side mobile menu, compact quick capture for food, feelings and Inbox. Other utility actions remain accessible by horizontal scroll. The former extended direct navigation is replaced on mobile by the right-side menu.
- Actionable deadline notice names the first task and reason; native dialog contains all actionable risks, links to tasks, and a separate explicit planning action. The open dialog is restored across full UI renders; Escape/close clears it. Snapshot is labelled as the state when opened.
- Mensa Today appears during Vienna lunch hours (Mon–Thu 11:00–14:30, Fri 11:00–14:00), excluding holidays/weekends and after consumption. Foreground timer updates the existing island. Manual nutrition and catalog history unchanged.
- Compact mobile health projection hides stale or absent daily values, including Body Battery and Metabolic Capacity. Valid trend values are labelled; no-data is not interpreted as good health. Full health dashboard unchanged.
- Today's meeting preview displays up to three existing open points per meeting; full agenda accessible by tapping. All-day events remain separate from timed blocks; compact styling only, no calendar data changes.
- Mobile day grid 54 px/hour versus desktop 72 px/hour. No new planning logic or schema.

Verification: see TESTRESULTS_0.5.92.51.txt. Full Vite production build blocked by missing vite dependency. No live vault, Android hardware or production deployment tested.
