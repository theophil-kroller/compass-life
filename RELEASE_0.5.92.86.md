# Compass Life 0.5.92.86

## Garmin Sleep CSV Import

- Garmin Connect Sleep Score CSV files are now automatically classified as health imports, including daily Sleep Score tables, one-day reports and weekly aggregates.
- Dated daily Pulse Ox values and one-day report SpO₂ mean/minimum values are handled by the existing local sleep importer.
- Weekly rollups are recognized but not expanded into fabricated daily measurements.
- No cloud service or Worker changes.

## Verification

- Regression tests cover the three Garmin Sleep Score CSV header variants found in the provided exports.
- Existing parser remains responsible for validating dates and SpO₂ values and merging overlapping reports.
