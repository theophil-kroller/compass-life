# Patch 0.5.92.141 → 0.5.92.142

Apply to Compass 0.5.92.141 full source and replace the included files at matching paths. Then run the normal build and deployment workflow.

This patch fixes Garmin detail CSVs being separated across Smart Import batches before matching. It waits until the related Garmin summaries have been imported, then matches the collected detail files together and reports the number of sets actually added. Files without a safe match remain open for retry.
