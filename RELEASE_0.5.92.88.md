# Compass Life 0.5.92.88

## Training volume and visual health navigation

- The six-week hypertrophy chart is now discoverable immediately after the suggested exercises under **Wochenvolumen pro Muskelgruppe**. It remains collapsed and is calculated only when opened.
- The chart clarifies the user's V-Taper convention: regular training sets are work sets; warm-ups are used in Five-by-Five and are separated only when the source explicitly marks them. Unmarked Garmin sets are counted as work sets.
- Chronic Illness Intelligence now gives cardiovascular, sleep-apnea, oxygenation, kidney, liver, and diabetes cards matching, larger organ/system illustrations. The icon frame overrides the old tiny inherited icon size.

## Daily Dozen evidence repair

- The raw Golden Turtle peanuts food ID now contributes its recorded grams to nuts and seeds.
- The legacy Kurkuma-Latte entry contributes a documented beverage and an explicitly estimated turmeric serving; the estimate is identified as such because the old entry has no spice mass.
- Frozen peas and the user's mushroom latte are passed through the ingredient evidence ledger used by the Daily Dozen summary. Water and ginger from the mushroom latte can therefore appear in the beverage and spice categories.
- A manual category correction remains authoritative until newer food evidence is logged; an older saved zero can no longer hide later diary entries.
- Clearly named custom Matcha or turmeric-latte entries also reach the evidence ledger.

## Architecture and verification

- Local-first behavior and the Cloudflare Worker remain unchanged.
- `npm run build` was run to verify the production client bundle. Unit and browser tests were not run for this build.

## Limits

- The volume chart uses the existing exercise-to-muscle map and work-set records. Missing Garmin set types cannot distinguish an unmarked Five-by-Five warm-up from a work set.
- Turmeric for the legacy latte is a serving-level estimate, not a measured ingredient quantity.
