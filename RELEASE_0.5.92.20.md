# Compass Life 0.5.92.20 — Compact Calendar Preparation
Base: delivered 0.5.92.19 Full Source.

- Today: Google and Outlook calendar status, last-success timestamps and manual refresh controls are now inside the existing “Hinweise & Vorbereitung” folding region. When collapsed, the calendar card is not rendered; reopening generates current status from existing runtime state. No additional badge or warning is pinned above Today.
- Toolbar subtitle names Kalender so the controls are easy to discover. The existing saved fold preference and default remain unchanged. Tasks and appointments remain outside the fold, as does Proactive Intelligence.
- System & Synchronisation keeps its independent calendar overview and Outlook diagnostics. Existing calendar scheduler, authorization requirements, stored snapshots, local bridge, and Windows autostart are unchanged. Collapsing Today does not pause synchronization. No additional cloud requests or timers.
- No Outlook Bridge update, Worker/D1 migration, Garmin or nutrition changes required.

Verification: see TESTRESULTS_0.5.92.20.txt. Real device/browser layout not exercised.
