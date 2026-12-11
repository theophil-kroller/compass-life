# Patch .52 → .53

Back up your current repository. Extract the patch into the root of your 0.5.92.52 source tree, overwriting matching files. No deletions. Commit and push as usual. Check GitHub Actions production build before deploying/using. No new worker deployment or database migration required. If the installed source is not .52, use the full source or apply intermediate patches first.
