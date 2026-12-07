# Installation 0.5.92.10
1. Back up the encrypted vault and existing source. Apply the patch only over exact 0.5.92.09 (repository root; overwrite included files). No deletions. Full Source is cumulative.
2. In a dependency-enabled environment run `npm install`, `npm run check:deploy`, `npm run build`; targeted regression command in TESTRESULTS. Full suite recommended.
3. Open Erweitert → Gesundheit & Körper. Test all four tabs. Health-Einstellungen & Datenquellen now at bottom; open to adjust the Health Coach or Jackson PAR. Laborwerte contains nutrient review and historical labs. Existing data remain in the vault.
4. Chronic Illness → INTERHEART → Contributors & einmalige Angaben: confirm parent history, grandparents separately, vegetarian diet, standing desk. Only confirm diary completeness if it applies. Dietary evidence is recalculated from recent logs; manual fields are fallback when the diary cannot classify the criterion. No requirement to enter a fixed dietary score.
5. Re-import compatible Garmin daily summaries (`UDSFile` / dailyHeartRate JSON) if actual resting pulse remains missing. Do not treat minimum pulse as resting pulse.
6. Review vault inactivity behaviour on desktop and phone; timeout setting unchanged. If unexpected locking persists, note timestamp, device, whether app was visible, current timeout, and message displayed.
