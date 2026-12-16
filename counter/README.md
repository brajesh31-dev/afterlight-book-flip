# Counter

Animate a real numeric value between two endpoints, without a framework or renderer dependency. The showcase centers a white counter on a blue gradient; the reusable custom element inherits its surrounding colors and does not bring a backdrop.

Import the ES module and place an `afterlight-counter` element. Attributes `from` and `to` default to 0 and 100. Set `duration` in milliseconds (default 1200; maximum 10000), `delay` (default 0; maximum 5000), `easing` (`out`, `linear`, `inout`), `decimals` (0–4), or `locale`. `grouping="false"` omits separators. Set `animate="false"` to update immediately. Font is inherited; color, size, weight and letter spacing can be set through `--counter-color`, `--counter-size`, `--counter-weight`, and `--counter-spacing`.

Use `.run()` to start from the current configured start, and `.reset()` to cancel and return to it. Change attributes before calling `.run()` to apply a new range. The read-only `.value` reports the unrounded value, and `countend` bubbles with `{value}` when the committed endpoint is reached. `autoplay` triggers on entry into view, and `loop` replays only while visible. Reduced motion skips the intermediate animation and disables auto-looping. The number is not a live region; announce only completion if the surrounding context needs it.
