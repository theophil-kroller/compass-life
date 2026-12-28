# Compass 0.5.92.141

- Imported Garmin set CSVs are matched automatically to already-saved strength summaries that lack an Activity ID when the complete unmatched batch is unambiguous: every detail file has a unique numeric Garmin ID and the remaining strength sessions form the same one-to-one chronological set.
- Ambiguous or incomplete matches remain unassigned rather than being attached to the wrong workout.
- Garmin CSV weights and volume values with a `kg` suffix are now retained as numeric kilograms.
- The Smart Import preview and sequential batch importer both use the already-saved Garmin strength sessions when matching details.
- Fitdays CSV classification remains separate from Garmin set CSV parsing.

Validation: exact user-provided four Garmin activity CSVs parsed and joined to the four saved summary-session dates in an integration check; full deployment checks and production build passed.
