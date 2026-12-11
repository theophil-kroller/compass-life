# Compass Life 0.5.92.52 — Fitness: Radical Simplicity

Base: 0.5.92.51. No new features or data migrations.

- Mobile Today quick actions for nutrition, feelings and Inbox are icon-only again; original order, actions and accessible names remain. Touch targets are at least 44 px in the tested component. Menu stays on the right.
- The strength coach opens with the proposed workout, start/copy/single-exercise actions, and the exercise list. Suggested loads are labelled as suggestions, previous loads as previous values. The existing safety checkbox and relevant recovery/volume warnings remain visible.
- Training settings (goal, duration, equipment, optional exercises) and training development (sleep/HRV/Fitdays, rhythm details, muscle balance, block review, history, volume, methodology) are collapsed by default. Expanded settings remain open on redraw. No automatic cycle changes or new load logic.
- The six-week review no longer demands a decision by default; actionable B/C recommendations can be shown briefly. An active deload is visible. Block controls remain under Training development. The existing plan calculation and preference/copy functions are unchanged byte-for-byte.

Verification: 269/269 release tests in default timezone and Europe/Vienna, 53/53 additional coach/cycle/equipment tests; real Coach component Chromium tests and companion component tests at 320, 390, 600, 1024, 1440 px; import graph 396 modules, worker and changed JS syntax checked. Guided workout opening tested, clipboard mocked. Full Vite production build blocked by missing vite dependency. No full historical suite, real device, production vault, sync, or performance profiling. Hidden diagnostics are still rendered/calculated; no claim of faster menu. No deployment performed.
