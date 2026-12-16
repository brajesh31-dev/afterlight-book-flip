# Radar Pulse Ping

An illuminated blue center with two independently timed, filled disks that expand and fade. The component has no runtime dependencies or image assets.

Import the ES module and place a `radar-pulse-ping` element on the page. Add `autoplay` for the continuous signal or leave it off for one pulse per activation. Set `duration` in milliseconds (600–12,000, default 1,600), `label` for the accessible button name, and `--ping-core`, `--ping-halo` and `--ping-size` for appearance. The containing preview supplies the black background; the custom element itself does not apply a page background.

`.play()` and `.pause()` control the loop; `.ping()` replays the ring pair and emits the composed, bubbling `radarping` event with `{duration}`. Keyboard and pointer activation use the native button. Motion stops offscreen, in hidden tabs and when reduced motion is enabled. The dot remains visible while stopped.
