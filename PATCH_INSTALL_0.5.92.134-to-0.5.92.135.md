# Patch 0.5.92.134 → 0.5.92.135

Apply these files over the complete Compass 0.5.92.134 source tree, preserving folder paths and replacing existing files. The Smart Import Hub now recognizes Garmin per-activity strength CSV files such as `activity_<ID>.csv`, extracts individual set rows, and matches them to a Garmin activity by ID when possible. The new data appears in the V-Taper correction area.

`Weight` and `Volume` are read when numeric. `--` remains blank. The sample file's missing values are not used as defaults. The export has no date column, so the filename Activity ID must match an imported Garmin activity. If it does not, the preview reports that no date could be assigned.

This patch does not change the Worker or database schema.
