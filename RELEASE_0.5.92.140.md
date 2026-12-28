# Compass 0.5.92.140

- Fitdays CSV files are routed to the Fitdays health importer by their vendor filename before Garmin set-export detection.
- Garmin per-activity set parsing is restricted to `activity_<id>.csv` files, preventing unrelated CSV headers from becoming Garmin quote errors.
- The Garmin set-export header classifier now safely returns false for malformed or truncated non-Garmin headers.
- Existing Garmin FIT/Activity ID matching remains automatic during a combined Smart Import preview. Matching set details are merged into Coach history without manual assignment.

Validation: focused Garmin strength import tests and deployment checks.
