# Verification

| Check | Evidence |
| --- | --- |
| Spread and gesture arithmetic | Unit tests for cover positions, odd/even editions, single-page mode, sheet continuity and drag commit thresholds. |
| Browser reader | Chromium test for automatic cover opening, manual full preview, a real pointer drag and in-progress curl, keyboard navigation, and reaching the final back cover. |
| Local PDF | The browser test constructs a two-page PDF fixture, imports it locally and turns between its rendered pages. |
| Mobile and reduced motion | A 390 px touch viewport opens in single-page mode and accepts taps without layout overflow. |
| Full showcase | A browser timing pass followed the 22-page edition to its final back cover and back to its original front cover. |
| Dependency and package checks | The pinned dependency audit, an offline standalone archive install, and the hosted archive checksum were checked. |

Run the Pages workflow to produce new evidence for a new main revision. For local end-to-end checks, set a Playwright module and Chromium executable if not available on PATH, start the server, then run the browser test. Never use a private PDF as a public test fixture.
