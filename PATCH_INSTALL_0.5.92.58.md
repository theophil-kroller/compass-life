# Patch .57 → .58
Back up repository and encrypted vault. Extract over 0.5.92.57, overwriting matching files. No deletions. Commit and push as usual. Check GitHub Actions production build. No new worker deployment or database migration. Do not downgrade to older client code before a successful full encrypted checkpoint has incorporated the new meetings58 journal entries and any clock56 entries.
