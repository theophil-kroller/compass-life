# Patch .64 → .65

Extract the ZIP and upload all included paths to the repository root, preserving `client/src/` and `tests/`. Replace files at their actual paths, not in the repository root. Wait for successful GitHub Actions deployment and refresh both devices. No worker deployment or database migration. If your deployed base is older than .64, use the full source or apply missing patches first.
