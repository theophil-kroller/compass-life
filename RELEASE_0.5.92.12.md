# Compass 0.5.92.12 — Healthspan Sync & Stability

Base: 0.5.92.11. The active frozen production entry previously omitted `healthspan191` from journal change detection, outgoing encrypted payload and incoming merge. This release adds all three. No worker/API/D1 changes and no additional polling timer. Existing journal GET/CAS POST/readback confirmation and encrypted transport are reused; health/finance source-receiver mirror remains separate. Local changes are persisted before they queue the existing journal scheduler. Existing resume/online/visibility synchronization paths continue to apply; newly paired devices queue one existing journal sync.

## Data handling
- Health profile, INTERHEART and FINDRISC/STOP-Bang responses, coach settings, manual BP/labs/fitness markers, archived lab records, experiment plans and independent daily check-ins.
- Field-level revision stamps, record IDs, deterministic tie break and durable deletion markers. Existing unversioned .11 records participate using their available timestamps; unknown-date legacy conflicts cannot reconstruct actual edit order. New edits get ISO timestamps, and equal timestamps use deterministic value ordering. Device clocks should be correct. Separate concurrent fields are merged, same-field newer values win; legacy empty answers have low precedence, explicit newly cleared answers are preserved.
- Existing data automatically enters journal on successful sync; no mandatory migration, no re-entry. Local metadata is added only when a Healthspan change occurs or a merge is performed. Metadata remains inside the encrypted vault/journal.
- Guard against continuing a journal operation after vault/account/sync-key change. Settings include journal status, last confirmation for the current app session and a manual sync button using existing transport.
- Derived health scores remain local computations using synchronized inputs. Imported Garmin/Fitdays raw data still use their existing mirror path. No new Today card, snapshot engine, Garmin or Omron feature in this hotfix.

## Important rollout
Update BOTH devices to .12 before syncing: an older client can omit unknown fields when publishing its journal. Backup both encrypted vaults first. With matching account and existing device pairing/passphrase, open PC first, confirm journal sync, then phone. Verify INTERHEART, screening answers, labs and experiment data; if stale use the Healthspan settings' manual sync. Do not delete the vault or re-enter answers to force synchronization. If conflicting old undated values exist, inspect the displayed answer and correct it once after both devices are updated.

## Verification
316 targeted tests (12 new), 33 deployment tests; 363 modules in import graph. Existing tests' source assertions adjusted for new journal scheduler condition, Healthspan options and version. Real encryption/decryption exercised locally with synthetic two-device payloads. No live Cloudflare or actual device tests, no browser E2E; full historical suite not run. Vite build attempted but Vite is not installed here (exit 127). Source and patch ZIP reconstruction checked. No GitHub changes.
