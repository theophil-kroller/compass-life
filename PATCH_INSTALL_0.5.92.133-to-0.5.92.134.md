# Patch 0.5.92.133 → 0.5.92.134

Apply the files in this archive over the complete Compass 0.5.92.133 source tree, preserving folder paths and replacing existing files. The patch adds Garmin strength sessions and recorded sets to the actual-weight correction area under the V-Taper muscle map. Use the edit button to open the existing set editor. Garmin source data remains unchanged.

A Garmin Activities summary may contain only a workout date and total set count. Compass marks those as summary-only because it cannot recover individual exercise, repetition, or weight records from that summary.

This patch does not change the Worker or database schema. After applying it, upload the source to the repository and let GitHub Actions run deployment.
