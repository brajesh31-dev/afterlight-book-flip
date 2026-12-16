<p align="center"><img src="docs/afterlight-banner.webp" alt="Afterlight Book Flip: an original 22-page print edition on a dark reading stage" width="1200"></p>

# Afterlight Book Flip

> A browser-native 3D book reader with an articulated paper curl, a real spine, and an original 22-page editorial edition.

[Live showcase](https://brajesh31-dev.github.io/afterlight-book-flip/) · [Full reader](https://brajesh31-dev.github.io/afterlight-book-flip/full.html) · [Installation](docs/INSTALL.md) · [Discussions](https://github.com/brajesh31-dev/afterlight-book-flip/discussions)

[![Pages](https://github.com/brajesh31-dev/afterlight-book-flip/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/afterlight-book-flip/actions/workflows/pages.yml) [![MIT](https://img.shields.io/badge/license-MIT-8f3c47)](LICENSE)

## Contents

- [Component gallery](#component-gallery)
- [Try the reader](#try-the-reader)
- [What the reader does](#what-the-reader-does)
- [Install the component](#install-the-component)
- [Architecture](#architecture)
- [Local development](#local-development)
- [Quality and project policies](#quality-and-project-policies)

## Component gallery

| Component | Full preview | Source |
|---|---|---|
| 3D Book Flip | [Read the field edition](https://brajesh31-dev.github.io/afterlight-book-flip/full.html) | [Book Flip](./book-flip/) |
| Hover Portfolio Hero | [Explore Field Studies](https://brajesh31-dev.github.io/afterlight-book-flip/hover-hero/full.html) | [Hover Hero](./hover-hero/) |
| Peelable Card | [Peel the field prints](https://brajesh31-dev.github.io/afterlight-book-flip/peelable-card/full.html) | [Peelable Card](./peelable-card/) |
| Radar Pulse Ping | [Play the signal](https://brajesh31-dev.github.io/afterlight-book-flip/radar-ping/full.html) | [Radar Ping](./radar-ping/) |
| Real Time Clock | [Compare time zones](https://brajesh31-dev.github.io/afterlight-book-flip/world-clock/full.html) | [World Clock](./world-clock/) |
| Counter | [Play the counter](https://brajesh31-dev.github.io/afterlight-book-flip/counter/full.html) | [Counter](./counter/) |
| Drawing Canvas | [Open the sketch pad](https://brajesh31-dev.github.io/afterlight-book-flip/drawing-canvas/full.html) | [Drawing Canvas](./drawing-canvas/) |
| Folder Stack Reveal | [Open the folders](https://brajesh31-dev.github.io/afterlight-book-flip/folder-stack/full.html) | [Folder Stack](./folder-stack/) |
| ScrollStack Gallery | [Explore the photo stack](https://brajesh31-dev.github.io/afterlight-book-flip/scroll-stack/full.html) | [ScrollStack](./scroll-stack/) |

Hover Portfolio Hero adds an editorial project list, four photographic reveals, keyboard navigation and native vertical snap on small screens. It has a dependency-free [versioned archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-hover-hero-1.0.0.tgz) separate from the reader.

Peelable Card adds physical corner curl, drag, an accessible photo reveal, and a [separate install archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-peelable-card-1.0.1.tgz).

Radar Pulse Ping is a blue marker with layered expanding halos, an adjustable pace, and a [standalone archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-radar-ping-1.0.0.tgz).

Real Time Clock shows two real-time zones over an original orbital scene and supplies a [standalone clock archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-world-clock-1.0.0.tgz).

Counter supplies a configurable numeric animation and a [standalone archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-counter-1.0.0.tgz).

Drawing Canvas adds pen, eraser, shapes, local history and export, available as a [standalone archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-drawing-canvas-1.0.0.tgz).

Folder Stack Reveal supplies two interactive folder variants and a [standalone archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-folder-stack-1.0.0.tgz).

ScrollStack Gallery provides scroll-driven photo stacking with a moving ribbon and a [standalone archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-scroll-stack-1.0.0.tgz).

The [collection and package guide](docs/COLLECTION-RELEASE.md) lists standalone names, the umbrella install, and the source starter.

## Try the reader

| Surface | What you can do |
| --- | --- |
| [Compact showcase](https://brajesh31-dev.github.io/afterlight-book-flip/) | Watch the cover-to-cover sequence, take over with visible controls, or replay the edition. |
| [Full reader](https://brajesh31-dev.github.io/afterlight-book-flip/full.html) | Start on the cover and turn pages manually. Use click, drag, touch or keyboard. |
| Open PDF or images | Read one local PDF or an ordered image set. File contents stay in the browser. |

## What the reader does

- **Physical reading order.** The sample opens on a right-hand front cover, forms paired spreads, and finishes on a left-hand back cover. A phone defaults to one page at a time.
- **A page turn, not an image swap.** Eighteen double-sided strips form a moving sheet. Their angles change along a fixed spine while the destination paper is visible underneath.
- **Drag with commit or return.** Deliberate gestures turn a page. Short gestures settle back without advancing the counter. Visible arrows, keyboard and touch offer equivalent navigation.
- **Automatic versus manual.** The compact stage advances while in view and pauses on hover. Reader interaction takes over. The full preview never autoplays, and reduced motion avoids the curl and automatic sequence.
- **Local document handling.** The demo accepts one PDF up to 24 MB and 30 pages, or up to 30 supported images under 8 MB each. PDF rendering is a separate adapter; the image component has no runtime dependencies.

See [motion and timing](docs/MOTION.md) and [accessibility](docs/ACCESSIBILITY.md) for the interaction contract.

## Install the component

Use the [versioned package archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-book-flip-1.0.0.tgz), or copy the dependency-free [`book-flip/`](book-flip/) folder into a module-capable site. The [install guide](docs/INSTALL.md) separates the local package, browser module and optional PDF renderer. Named registry installs are reserved for the collection release.

## Architecture

```mermaid
flowchart LR
  A[Original edition or local file] --> B[Ordered page images]
  A --> P[Local PDF rendering worker]
  P --> B
  B --> C[Spread and page-state engine]
  D[Drag, arrows, keyboard or autoplay] --> C
  C --> E[Articulated sheet rendering]
  C --> F[Counter, page events and boundaries]
```

| Path | Responsibility |
| --- | --- |
| [`book-flip/`](book-flip/) | Installable renderer, element styles and pure spread/gesture engine. |
| [`artwork/`](artwork/) | Original photo crops, editorial copy and 22 rendered sample pages. |
| [`app.mjs`](app.mjs), [`pdf-reader.mjs`](pdf-reader.mjs) | Preview controls and local file conversion. |
| [`test/`](test/) | Geometry checks and Chromium input, layout and PDF tests. |
| [Pages workflow](.github/workflows/pages.yml) | Builds, verifies and deploys the public artifact from GitHub Actions. |

## Local development

1. Use Node.js 24 and run `npm ci --ignore-scripts`.
2. Run `npm run prepare:demo` to stage the pinned local PDF worker.
3. Run `npm run serve`, then open `http://localhost:8080/`.
4. Run `npm test`; see [verification](docs/VERIFICATION.md) for browser checks and release evidence.

To regenerate the sample art, use `python3 scripts/bind-art.py` with Pillow and the Liberation fonts installed. Original crops are included; no remote imagery is required to rebuild the edition.

## Quality and project policies

- [Architecture and integration](docs/ARCHITECTURE.md)
- [Accessibility](docs/ACCESSIBILITY.md) and [verification](docs/VERIFICATION.md)
- [Contributing](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), and [support](SUPPORT.md)
- [Security reporting](SECURITY.md) and [third-party notices](THIRD_PARTY_NOTICES.md)

Maintained by Brajesh Kumar. Original Afterlight code and artwork are available under the [MIT license](LICENSE). The demo uses separately licensed PDF.js resources.
