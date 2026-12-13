# Recovery patch — Compass 0.5.92.100

Apply to the Compass 0.5.92.99 source tree:

1. Extract this ZIP into the repository root and allow the included files to replace matching files.
2. Commit and push the replaced source files to `main`; the existing GitHub Pages workflow will build and publish the recovery version.
3. The patch restores the last known working Insights screen code and updates the app version to 0.5.92.100.

This is a small recovery patch; it is not a standalone full-source archive. The Cloudflare Worker is unchanged.
