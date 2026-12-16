# Drawing Canvas

A light drafting board with a compact toolbar, freehand pen, eraser, lines, rectangles and circles. Pointer capture supports mouse, pen, and touch without losing strokes when the pointer leaves the board. With the canvas focused, arrow keys move the drawing position, Space starts or commits a stroke, and Escape cancels; hold Shift to move faster. Ctrl/Command+Z undoes and Ctrl/Command+Shift+Z redoes.

Import the ES module and keep its stylesheet adjacent. Place an `afterlight-drawing` element on your page. The optional `grid="false"` hides the grid, `grid-size` sets its spacing (10–100 pixels), and `toolbar` puts it at the top, bottom, left or right. Colors are customizable with `--paper-color` and `--grid-color`. Drawing exports exclude the visual grid.

An optional `storage-key` enables local, per-origin backup; nothing is sent to a server. The canvas is single-user. A maximum of 300 strokes and 20 history snapshots keeps stored work bounded. The PNG export composites a neutral paper color unless transparent export is selected; SVG keeps strokes in vector form with masks for erasure. Both are generated locally.

Use `.undo()`, `.redo()`, `.clear()`, or `.download('png', true)`. Listen for `drawingchange` with `{count, kind}` to track committed edits. Opt into the non-persistent sketch demonstration with `autoplay`. Interacting takes over the board; reduced motion shows a still drawing.
