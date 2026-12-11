# 0.5.92.58 – Instant Meeting Agenda
- Same-day open/close and saved agenda edits update scoped hosts; calendar DOM remains intact.
- Meeting point, carry, follow-up and UKO changes are staged and written to the existing encrypted core journal before confirmation. Meeting changes use the new optional meetings58 field. Task changes remain pending for normal sync. No calendar writes.
- Draft guard supports scoped rendering; other forms and expanded details are retained. The rest of Today may refresh after an idle period for changed tasks; cross-day navigation, teaching profiles and calendar overlays retain the existing full path.
- No new UI controls, worker change or database migration. Full checkpoint remains queued in idle time. Never downgrade before a successful full checkpoint; older clients do not replay meetings58.
- 295 release tests passed (1 optional benchmark skipped), default and Vienna timezone. Synthetic Chromium integration at 5 widths; AES-GCM replay with simulated IndexedDB. Production Vite build unavailable, no live sync or physical device test.
