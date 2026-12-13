# Compass Life 0.5.92.91 — Regression correction

## Scope

This build corrects regressions in the consolidated Health & Body navigation and rendering path. It preserves the existing detailed dashboards and their stored data.

## Existing view routing retained

| Navigation route | Rendered view |
|---|---|
| Körper & Stoffwechsel | Existing V-Taper overview, Fitdays interpretation, body transformation, tape measurements and body composition |
| Training & Performance | Existing V-Taper coach and strength/muscle progression atlas |
| Ernährung & Longevity | Existing Nutrition Coach and diary workspace |
| Erholung & Belastung | Existing recovery metrics, HRV charts, measured stress timeline and night SpO₂ |

The body, strength and nutrition views remain direct top-level Insights routes inside the shared Health group. Their previous data models and historical records remain unchanged.

## Rendering and missing data

Only the selected Health subview now renders its detailed HTML and charts. In particular, the 365-day physiological timeline is constructed only when Recovery is opened. Empty night-pulse, companion-measurement, recovery episode and generic freshness panels are omitted when there are no applicable measurements.

The recovery summary does not substitute resting heart rate or another metric for night pulse. Night SpO₂ mean and minimum remain separate charts when imported values exist. Blood-pressure category graphics precede the latest-measurement details. INTERHEART has a heart icon and a plain-language explanation that the points are not a probability or diagnosis.

## Boundaries

- This is a local rendering and navigation correction; no new analysis algorithm or cloud service was added.
- The Cloudflare Worker is unchanged.
- The build was compiled and checked in automated test suites. A live mobile-browser session was not available for visual device confirmation.
