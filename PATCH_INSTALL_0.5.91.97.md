# Install 0.5.91.97
1. Back up encrypted vault. Verify base 0.5.91.96. Extract patch at repository root and overwrite included files, or use full source. No file deletion.
2. Do not copy private laboratory JSON to public GitHub. Previously imported records remain available. No reimport or vault migration required.
3. Run `node --test tests/compass-05919[1-7]-*.test.mjs`, then `npm run check:deploy` and `npm run build` in the environment with dependencies. Do not deploy on build failure.
4. Open Insights → Gesundheit & Körper → Healthspan, choose 28 days; compare mean vs latest and previous period. Health Score remains a fixed 28-day index; Recovery Debt remains 7-day count.
5. In Gesundheitsprofil ergänzen: birth date, sex, smoker status, height, eligibility and treatment/diabetes fields, assessment date. Add current BP and recent total/HDL, VO2max or Garmin Fitness Age from Connect, and other lab inputs using stated units. AHA diet/nicotine component scores require external standardized assessment; movement requires moderate-equivalent minutes. No fabrication if data missing.
6. Previews use synthetic records. Chromium tested generated markup and CSS, not full deployed app or live vault.
