# Patch 0.5.92.139 → 0.5.92.140

Apply this patch to the Compass 0.5.92.139 full source. Replace the included files at their matching paths, then run the normal build and deployment workflow.

This patch fixes Fitdays CSV misclassification and prevents the Garmin set parser from rejecting unrelated CSV files. Garmin activity and per-activity set CSV files must be present in the same import preview, or their Activity IDs must already exist in Compass, for automatic matching.
