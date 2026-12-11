# Patch 0.5.92.60 → 0.5.92.61
Extract into the repository root, preserving paths. Replace files in place. Upload the folders `client` and `tests` as folders plus root files. Do not flatten. No Worker deployment or migration required. Wait for successful GitHub Actions compile and publish before testing. Do not roll back past journal-format updates without full vault compaction/backup.
