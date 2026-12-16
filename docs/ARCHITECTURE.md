# Architecture

Afterlight separates page arithmetic, the browser renderer, and the demo's local file adapter. The installable component depends only on browser APIs.

## Data flow

1. Provide an ordered array of images. An image record has a URL and an alternative-text label.
2. The pure engine calculates the visible pages for the current spread and the front and back faces required for the next turn. The initial spread has only a right cover; the ending spread for an even-length edition has only a left back cover.
3. The renderer exposes the stationary pages and transforms the moving strip faces. It updates the counter on commit and restores the old surfaces on cancel.
4. The compact showcase runs a timed sequence against the same renderer. The full preview mounts the same component with autoplay disabled.
5. The optional PDF adapter uses a pinned local worker to render pages into temporary image URLs. The UI revokes previous uploads when leaving that edition. It sends no document contents to a server.

The spread and curl calculations live in the engine module; gesture management and styling live beside the custom element. Keep demo input controls out of the installable module so integrations can supply their own document preparation.

## Distribution

GitHub Actions verifies the application, constructs the Pages artifact, and copies its package and revision marker into the matching site output. Main source, public preview, and the archive are separate entry points. A direct archive install does not contact a package registry for this dependency-free component.
