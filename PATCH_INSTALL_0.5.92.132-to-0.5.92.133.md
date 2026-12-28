# Patch 0.5.92.132 → 0.5.92.133

Apply these files over the complete Compass 0.5.92.132 source tree, preserving the folder paths in the archive. Replace existing files when prompted. Then upload the updated source to the repository and let GitHub Actions run the deployment workflow.

The completed workout now waits for an encrypted cloud confirmation when a device mirror is connected. The Coach save indicator distinguishes local persistence from cloud confirmation. Offline workouts remain locally encrypted and will be eligible for a later sync.

This patch does not change the Worker or database schema.
