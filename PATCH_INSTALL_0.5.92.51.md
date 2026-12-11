# Patch .50 → .51
1. Secure backup of .50 source and vault.
2. Extract patch at repository root, overwrite matching files. No deletions.
3. Commit/upload changes to GitHub; verify GitHub Actions production build.
4. Reload PWA; visible version 0.5.92.51.
5. Mobile smoke test: Today → calendar directly, menu right, nutrition capture, deadline dialog (if actual risk exists), switch day/week, explicit planning.
No worker deployment or database migration required if .50 fully installed. Use Full Source for other base versions.
