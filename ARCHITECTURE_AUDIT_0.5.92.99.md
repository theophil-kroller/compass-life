# Compass Life 0.5.92.99 — Focused Architecture Audit

## Scope

This is a focused presentation cleanup in the existing frozen full-source Insights screen. It does not introduce another analytics module or change persistence, scheduling, Health imports, the worker, or user data.

## Changes

- The existing shared date-range controls remain in the Insight header.
- The generic, duplicate “Gesundheit & Körper” page heading is suppressed on the Training & Performance and Körper & Stoffwechsel routes.
- The duplicate legacy Fitdays report (weight/fat charts, segment report, and repeated source preamble) is no longer appended to Körper & Stoffwechsel.
- Existing V-Taper, body transformation, tape/waist-to-hip, and training charts remain in the route.

## RIR / volume model boundary

The existing six-week muscle chart counts confirmed direct work sets and excludes warmups. Generic provisional MV/MEV/MRV values are not derived from the user's RIR observations. Existing RIR is captured per exercise set and is already used by the exercise progression and adaptive session logic. It cannot alone identify a muscle-specific weekly stimulus or recoverable volume: a set's RIR is an exercise-level effort estimate, especially ambiguous for compound movements, while weekly volume boundaries describe sustained response and recovery over repeated weeks. Keep the existing bands explicitly provisional until sufficient individual longitudinal observations are available. No threshold model was added in this build.

## Release integrity

- Base: 0.5.92.98 Full Source archive.
- Cloudflare Worker changed: no.
- Data migration: none.
- Release tests: see `TESTRESULTS_0.5.92.99.txt`.
