# Afterlight • 3D Book Flip

An original 22-page editorial book you can turn, drag, read by keyboard, or replace with your own local PDF. Built as a native Web Component without a framework.

[Live showcase](https://brajesh31-dev.github.io/afterlight-book-flip/) · [Full manual reader](https://brajesh31-dev.github.io/afterlight-book-flip/full.html) · [Component API](book-flip/README.md)

## Reading sequence

A right-hand cover opens into two-page spreads and ends on a left-hand back cover. The showcase moves through the edition while visible. Hover pauses the idle sequence; manual control takes over. The full preview starts at the cover and never autoplays. Phones select single-page view automatically. Reduced motion removes the curl from navigation.

Each moving page is made of double-sided strips with varying angles accumulated from a fixed spine. The destination page is already underneath the moving surface. A deliberate drag commits the turn; a small drag settles back without changing the page counter.

## Open a document

Select a PDF up to 24 MB and 30 pages, or up to 30 ordered JPG, PNG, WebP, AVIF, or GIF pages under 8 MB each. Files remain in the browser. The demo's locally served PDF.js worker renders PDF pages without adding a runtime dependency to the separately installable image component.

## Build and verify

1. Run `npm ci --ignore-scripts` and `npm run prepare:demo`.
2. Run `npm run serve` and open `http://localhost:8080`.
3. Run `npm test` for spread geometry and drag rules. Chromium CI covers cover opening, drag and keyboard, the back cover, a local PDF, and narrow/reduced-motion behavior.
4. Run `python3 scripts/bind-art.py` with Pillow and Liberation fonts to regenerate the art from the original photo crops and editorial copy.

The editable module is in `book-flip/`. The public Pages artifact serves a versioned package archive. The showcase is deployed via GitHub Actions, not directly from a branch.

## License and support

Original code and artwork use MIT. PDF.js is distributed under Apache-2.0. See [notices](THIRD_PARTY_NOTICES.md), [accessibility](docs/ACCESSIBILITY.md), and [security](SECURITY.md).
