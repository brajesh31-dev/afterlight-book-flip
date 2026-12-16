# Hover Portfolio Hero

A dependency-free custom element for image-led portfolios. On desktop the project list stays in place while its background crossfades. On touch-size layouts a vertical scroller snaps to the opening and each project.

## Setup

Import the package from the hosted archive or copy its JavaScript and CSS as sibling files. Import the module once and place an `afterlight-hero` element where you want the stage. Set its `.opening` URL and its `.projects` array with `title`, `image`, `year`, `category` and optional `href` fields. You supply your own imagery; the four showcase projects are demonstration assets, not package dependencies.

## Interaction and timing

Hover or focus a title to reveal its picture; leaving the list restores the opening image. Up, Down, Home, End and Escape work from within the desktop list. Narrow screens use native vertical snapping instead of emulating a drag. A 620 ms crossfade and 240 ms title dim are Afterlight's chosen timings. The demo's compact showcase automatically cycles only when visible until you interact; the full-size view is manual. Both respect reduced motion.

`herochange` bubbles with `{index, source, project}`. Index `-1` represents the opening image. Listen for this event to synchronize a separate caption or counter. Set `--hero-height` to size the component and `--hero-fade` to tune the reveal duration.
