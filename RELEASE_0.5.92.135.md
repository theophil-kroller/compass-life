# Compass 0.5.92.135

- Garmin's per-activity strength CSV export (`activity_<ID>.csv`) is recognized in the Smart Import Hub.
- The importer reads set number, exercise name, repetitions, timing, rest, weight, and volume. Missing values such as `--` remain missing, while Bodyweight is retained as a label.
- The filename Activity ID is matched against the imported Garmin activity. If the activity ID cannot be matched, the import preview reports the missing match instead of guessing a training date.
- Imported sets appear in the V-Taper correction area and can be mapped to the existing Compass exercise list.

Validation: full deployment checks and the Vite production build passed.
