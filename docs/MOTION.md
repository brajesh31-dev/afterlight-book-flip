# Motion and timing

| Phase | Implementation |
| --- | --- |
| Initial load | Decode the first four page images before enabling navigation and prefetch the remainder. The original edition begins with one right-hand cover. |
| Tap, button or keyboard turn | A complete turn uses a nominal 790 ms cubic ease-out. The counter commits only after the moving sheet settles. |
| Drag | Begin after 6 px of horizontal movement in the page-turn direction. Pointer travel maps continuously to progress using 1.12 times the page width. |
| Drag release | Commit at 44% normalized progress, or from 14% with sufficient recent velocity; otherwise return to the original spread. Release motion scales by remaining distance, with a 180 ms minimum. |
| Curl | Eighteen double-sided strips articulate around the spine. Each strip changes angle as progress advances, with a continuous shadow across the moving paper. |
| Showcase | Begin after roughly 1.55 seconds when ready and visible, advance through the back cover, hold, then turn back toward the cover. Hover temporarily pauses scheduling; manual input takes over. |
| Full preview and reduced motion | The full reader is manual. Reduced motion skips scheduled autoplay and snaps committed turns. |

These are the timing values implemented here. They are not measurements of any external reader. To test the intended choreography, inspect a paused mid-drag frame and confirm that the stationary book remains in place. A canceled drag must not advance the counter.
