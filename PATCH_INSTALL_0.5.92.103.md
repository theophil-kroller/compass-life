# Compass Life 0.5.92.103 patch

Apply to the deployed Compass Life 0.5.92.102 source tree (successful base commit listed in `BUILD_BASE_0.5.92.103.json`). Extract the ZIP into the repository root, preserving paths and replacing matching files. Then commit and push to `main`; the existing GitHub Pages workflow will build and publish the app.

The patch refines sidebar and workday controls. It keeps the utility bar visible, avoids any data migration, and does not change the Cloudflare Worker or schema.
