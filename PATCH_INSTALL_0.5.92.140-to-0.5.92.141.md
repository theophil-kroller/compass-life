# Patch 0.5.92.140 → 0.5.92.141

Apply to the Compass 0.5.92.140 full source. Replace the included files at matching paths, then run the normal build and deployment workflow.

This patch automatically links a complete, unambiguous batch of Garmin per-activity set CSVs to saved strength summaries whose Activity IDs were lost in older imports. It retains exported kg values and leaves ambiguous matches untouched.
