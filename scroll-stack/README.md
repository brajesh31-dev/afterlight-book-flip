# ScrollStack Gallery

A scroll-responsive editorial image stack. Cards settle over the previous photographs while a large text ribbon shifts behind them. The visual system is rendered in CSS without external libraries.

Import the ES module and keep the stylesheet adjacent. Place an `afterlight-scrollstack` element, choose its `ribbon` text and accessible `label`, then pass up to 24 records to its `.slides` property. Each slide accepts an HTTP(S) `image` URL, `alt`, and optional HTTP(S) `link`. The photographs in the full demo are not part of the runtime tarball.

Wheel over the stage, swipe, press an arrow key, or choose a progress marker. Set `trigger="sticky"` for a pinned scene, `trigger="past"` to derive progress from ordinary page scrolling, or `trigger="autoplay"` for timed playback. Add `pause-on-hover` to pause automatic playback under a mouse pointer. `interval` sets its delay in milliseconds. Reduced motion removes card movement and disables the automatic loop.

Use `.next()`, `.previous()`, or `.goTo(index)`; respond to the composed `stackchange` event for manual changes. Style tokens include `--stack-card`, `--stack-stage`, `--stack-bg`, `--stack-radius`, `--stack-ink` and `--stack-ribbon`.
