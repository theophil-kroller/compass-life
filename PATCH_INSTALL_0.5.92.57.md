# Patch .56 → .57
Back up repository and encrypted vault. Extract over 0.5.92.56, overwriting matching files. No deletions. Commit and push as usual. Check GitHub Actions production build. No new worker deployment or database migration. Retain the .56 clock journal downgrade precaution: do not downgrade to older client code before the full encrypted checkpoint has incorporated the clock delta.
