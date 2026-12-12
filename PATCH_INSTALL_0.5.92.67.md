# Patch .66 → .67
Extract ZIP and upload all changed files with their directory paths intact (client/src, tests, root package.json and release notes). Do not flatten folders. Wait for successful GitHub Actions build and reload both devices. No worker deployment. Keep existing encrypted vaults; do not reset. See RELEASE_0.5.92.67.md for sync upgrade and limitations.
