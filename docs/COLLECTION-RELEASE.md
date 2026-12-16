# Afterlight Collection v1.0.0

Nine independently usable browser components, one combined package, and a source starter. The light [component gallery](https://brajesh31-dev.github.io/afterlight-book-flip/) contains live showcases and independent preview pages.

## Install one component or everything

The named release targets **GitHub Packages**, not the public npm registry. Configure the registry once in your project or user npm configuration, using a GitHub token with package read access. Do not commit your token.

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then use a short, named command:

| Component | Install |
| --- | --- |
| 3D Book Flip | `npm i @brajesh31-dev/book-flip` |
| Hover Portfolio Hero | `npm i @brajesh31-dev/hover-hero` |
| Peelable Card | `npm i @brajesh31-dev/peelable-card` |
| Radar Pulse Ping | `npm i @brajesh31-dev/radar-ping` |
| Real Time Clock | `npm i @brajesh31-dev/world-clock` |
| Counter | `npm i @brajesh31-dev/counter` |
| Drawing Canvas | `npm i @brajesh31-dev/drawing-canvas` |
| Folder Stack Reveal | `npm i @brajesh31-dev/folder-stack` |
| ScrollStack Gallery | `npm i @brajesh31-dev/scroll-stack` |
| All nine components | `npm i @brajesh31-dev/afterlight` |

The umbrella package includes the nine runtimes and exposes them as subpaths. Import `@brajesh31-dev/afterlight` to register all elements or import a subpath such as `@brajesh31-dev/afterlight/counter` for just one. Book Flip's optional local PDF handling belongs to the demo adapter, not the runtime tarball.

## Downloads without a registry login

The [live gallery](https://brajesh31-dev.github.io/afterlight-book-flip/) offers separate copy-install commands from static archives. The GitHub Release includes all ten install archives, a template source ZIP and SHA-256 checksums. The starter is reproducible from this repository and contains the source, artwork and tests. Browser modules are available in the corresponding component folders at the version tag.

## What is inside

The collection covers a curled book reader, portfolio background reveal, physical paper-peel interaction, animated radar indicator, live time zones, configurable number animation, local sketching, folder disclosure, and an editorial photo stack. Preview effects respect reduced motion, and each component documents its inputs, interactions and package boundary.
