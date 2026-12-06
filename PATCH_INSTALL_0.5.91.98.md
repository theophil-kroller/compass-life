# Install 0.5.91.98
1. Back up encrypted vault. Verify base 0.5.91.97. Extract patch at repository root and overwrite included files, or use full source. No deletions.
2. Do not copy private laboratory JSON to public GitHub. Previously imported records remain available. No reimport or vault migration required.
3. Run `node --test tests/compass-05919[1-8]-*.test.mjs`, then `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Insights → Gesundheit & Körper → Healthspan. Switch 7 days / 4 weeks / 90 days / 1 year / all and compare index coverage, dates, scores. Completed-day indices end yesterday. All has no previous period.
5. Open Laborarchiv and expand an individual marker: check historical reference range, value, source and explanation.
6. Existing Garmin steps and active duration are read automatically. To use LE8's activity score automatically, import a Garmin daily-summary JSON or supported ZIP containing explicit moderateIntensityMinutes and vigorousIntensityMinutes. Seven completed days are required; existing FIT-only records may not contain them. Optional manual fallback remains in profile.
