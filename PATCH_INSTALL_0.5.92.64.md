# Patch .63 → .64

Extract ZIP and upload all included paths to repository root, preserving folders `client` and `tests`. Replace existing files at their actual paths, not in the repository root. GitHub Actions must complete successfully before refreshing the app on both devices. No worker deployment or database migration. For older versions use full source or apply missing patches first.
