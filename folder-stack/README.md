# Folder Stack Reveal

An original dependency-free folder disclosure. Items peek above the paper lip at rest and rise into a staggered spread on reveal. Text chips are packed into rows based on their measured widths; tile positions are deterministic.

Import the ES module and keep its stylesheet adjacent. Place an `afterlight-folder` element, giving it a `label` and `description`, then set `.items` to an array of up to eight item records. Pass `{label}` for a chip, `{label, kind:'tile', symbol}` for a glyph tile, or `{label, kind:'image', src}` for a tile image from an HTTP(S) URL. Optional hexadecimal `color` and `ink`, and numeric `x`, `y`, `tilt` and `peek` adjust a single item's layout. The folder's color is set with `--folder-paper` and text with `--folder-ink`.

Activate by hover, click, tap or keyboard. Set `trigger="click"` to disable hover. Click can pin a hover reveal; Escape restores the stack. Programmatic `.show()` and `.hide()` update the composed `folderchange` event with `{opened,source}`. `autoplay` opts in to a noninteractive in-view loop until the first manual action. The reduced-motion setting disables the loop and turns transitions into immediate state changes.
