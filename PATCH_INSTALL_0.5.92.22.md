# Update .21 to .22
1. Back up encrypted Compass vault; do not clear browser data.
2. Extract patch at repository root ONLY over exact .21 source, overwrite matching files. No deletions. Full source cumulative.
3. In deployment environment with dependencies installed: `npm run check:deploy`, `npm run build`; deploy as usual. Confirm version .22. This environment could not run Vite (missing dependency).
4. Insights > Healthspan > Healthspan & Report > Regeneration & Metabolic Intelligence > HRV Intelligence. Use top period selector. Check reference dates and counts. Optionally select a fixed historical start date, leave blank for automatic. No import required if Garmin HRV history already present.
5. Insights > Healthspan > Chronic Illness > Cardiovascular & Blood Pressure Intelligence. Expand Measurement / Messung hinzufügen or file import. Use measured values only. Generic CSV/JSON metadata supported; verify real OMRON export before direct import. See release notes for header and conventions. No new device installation.
6. Existing Garmin and Outlook Bridge do not need reinstalling. Existing Research Cockpit and calendar/nutrition views unchanged. No actual browser, device or remote sync test performed.
