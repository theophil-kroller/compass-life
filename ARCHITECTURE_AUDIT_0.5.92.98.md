# Compass Life 0.5.92.98 — Architecture Audit

## Scope

Presentation cleanup of existing Insights modules. No rewrite, new analysis model, network request, Cloudflare Worker change, or persisted-data migration.

## Existing modules retained

- Health & body subviews and their period controls: `client/src/healthspan-v059191.js`
- Recovery capacity cards: `client/src/healthspan-capacity-v059203.js`
- Nutrient intake and laboratory comparisons: `client/src/healthspan-consolidation-v059210.js`
- Personal health experiments: `client/src/healthspan-experiments-v059207.js`
- Nutrition overview and coach: `client/src/nutrition-coach-v059152.js`
- Direct weekly muscle-volume charts: `client/src/strength-premium-v57738.js`
- Main Insights period selector and styling: `client/src/main-full-v57759402510.js`, `client/src/style.css`

## Changes

Removed redundant section introductions so cards start directly below the shared period control in Recovery & Load and Body & Metabolism. Removed the repeated nutrition coverage/count preamble and made the interpretation card the first overview content. The nutrient estimation period and food-versus-supplement basis remain available under a collapsed “Zeitraum, Referenzen & Methodik” detail. Experiments keep the shared period control for visual consistency, but disable it because experiment results are determined by each experiment’s own baseline and intervention dates.

The muscle-volume chart now states that MV/MEV/MRV are provisional reference bands and do not themselves trigger added sets. The coach continues to use its existing training plan, recovery freshness, performance, RIR, and safety rules; it does not treat the illustrative bands as individualized prescriptions.
