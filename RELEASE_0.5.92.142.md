# Compass 0.5.92.142

- Garmin per-activity detail CSVs are now held together during Smart Import and matched after summary files have been saved. Legacy activity-ID recovery no longer fails because the detail files were split across the import queue's small batches.
- Existing FIT-derived sessions no longer block a complementary detailed CSV from enriching the same workout.
- Garmin detail sets retain their exported weights and map exact exercise names to Compass muscle-map exercise IDs.
- Matched detail files are marked imported only after successful matching. Unmatched files remain available for retry and are reported in the import result.

Validation: exact supplied activity files produce 32 sets with recognized muscle assignments when split across queue batches and when same-time FIT records already exist. Full deployment checks and production build passed.
