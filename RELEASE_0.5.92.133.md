# Compass 0.5.92.133

- A completed guided workout now starts and awaits the encrypted journal cloud round-trip when an authenticated device mirror is available.
- The workout save indicator distinguishes local persistence from confirmed cloud synchronization.
- Intermediate workout checkpoints retain their existing debounced background sync behavior.
- Local storage remains durable when offline or when no E2EE mirror is configured.

Validation: `npm run check:deploy` passed (553 passed, 1 skipped) and the Vite production build completed.
