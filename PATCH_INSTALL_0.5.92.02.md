# Installation 0.5.92.02
1. Back up encrypted vault; check current source version 0.5.92.01.
2. Extract patch at repo root overwriting included files, or use Full Source. No file deletions, no schema migration. Do not publish private health exports.
3. Run targeted tests:
   `node --test tests/compass-05919[1-9]-*.test.mjs tests/compass-059200-physiology.test.mjs tests/compass-059201-visual-strength.test.mjs tests/compass-059202-visual-nutrition-metabolic.test.mjs tests/compass-059180-protein-quantity-training.test.mjs tests/compass-059180-protein-budget-solutions.test.mjs`
   `npm run check:deploy` and `npm run build` in dependency-enabled environment. Run full suite before deploying; inspect known historical failures and do not deploy on new regressions.
4. Open Healthspan; change range, verify training days vs sessions, e1RM graphs, signed bars, zoned focus curves, dated Recovery Debt tiles, regional changes, metabolic reference band and mobility/sexual frequency cards. Existing records reused.
5. In quick nutrition, search for banana, Rapunzel dried mango or Bluebonnet, select count and confirm. Verify one logged entry with proportional nutrients; cancel must not create an entry. Database/protein below product search. No reimport of previous lab data required.
