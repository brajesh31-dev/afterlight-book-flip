# Afterlight Book Flip

A dependency-free Web Component that renders right-hand covers, paired spreads, and a lone left-hand back cover. It animates double-sided page strips around a fixed spine.

Import the package to register `<afterlight-book>`. Assign `.pages` to an array of image URLs or objects with `src` and `alt`. Call `.next()`, `.previous()`, or `.replay()`. The read-only `.page` and `.spread` properties expose the committed position. The bubbling `bookchange` event reports manual navigation. Set `layout="single"` or `layout="spread"` to override automatic layout. Use `autoplay` only for a showcase.

The component handles page images and gestures; the repository includes a separate local PDF-to-image adapter. Use consistent page dimensions for an even binding. Navigation supports tap, drag, click, visible arrows, and Left/Right, Page Up/Down, Home and End. Reduced motion snaps directly between complete spreads.
