# Patch installation — Compass 0.5.92.99

Base required: Compass Life 0.5.92.98 Full Source.

1. Extract the patch ZIP into the root of the 0.5.92.98 source tree, preserving folders and allowing included files to replace matching files.
2. The patch contains only files changed or added for 0.5.92.99.
3. Run `npm install` if dependencies are not already installed, then `npm run build`.
4. Deploy the generated client using the existing GitHub Pages workflow. The Cloudflare Worker is unchanged.

The full-source ZIP is standalone and can be used instead of applying this patch.
