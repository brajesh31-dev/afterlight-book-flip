# Peelable Card

A dependency-free web component for pairing a printed illustration with a photo underneath. The curl tracks hover height or a held upward gesture; a click or keyboard activation opens the card. Use **Restore print** or Escape to put it back.

## Integrate

Install the versioned package archive, or import the supplied ES module and keep its stylesheet adjacent. Add an `afterlight-peel` element with `cover` and `photo` URLs, `photo-alt`, `title`, and optional `collection`, `plate`, `subtitle`, `caption`, `href` and `link-label`. URLs are resolved against the current page and accept HTTP(S). Original demo art is not bundled in the runtime tarball.

## State and input

`.opened` is the committed state. `.progress` reflects visible motion between 0 and 1. `.reveal()` and `.reset()` control the state; `peelchange` bubbles with `{opened,source}`. A short drag returns the print; longer upward gestures commit. The photo link becomes interactive only after commit. Automatic demonstrations opt in with `autoplay`: visible cards cycle without user input, stop on takeover, and never autoplay under reduced motion. The optional `delay` attribute offsets the first movement of each loop in milliseconds.

The clipped print, curled paper and photograph are separate layers. The runtime eases toward pointer position and draws shadow beneath the moving paper. Reduced motion skips the interpolation. Style tokens include `--peel-paper`, `--peel-ink` and `--peel-round`.
