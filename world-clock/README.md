# Real Time Clock

A lightweight browser-native clock for any IANA time zone supported by the browser. It uses the operating system clock and the browser's time-zone rules; it makes no network request.

Import the ES module, then place one or more `afterlight-clock` elements where you need a clock. The defaults are UTC, US English, 12-hour time and visible seconds.

| Attribute | Example | Effect |
| --- | --- | --- |
| `zone` | `Asia/Dubai` | IANA time zone; invalid values fall back to UTC |
| `label` | `Dubai` | Optional caption underneath the time |
| `hour-format` | `24` | Uses 00–23; omit for 12-hour display |
| `seconds` | `false` | Hide seconds |
| `locale` | `en-GB` | Browser-supported locale (defaults to US English) |

All options are reactive. Use regular font-family inheritance and the `--clock-size`, `--clock-weight`, and `--clock-color` CSS properties. Use `.zone` to read the resolved zone and `.value` to read the display. A formatter without browser dependencies is available at the package's `/format` export.

All instances share one scheduler aligned to seconds. Hidden tabs stop scheduling and refresh from the actual time when shown. The displayed time is a semantic `time` element, not a live region that would announce every tick. Demo artwork is not part of the runtime archive.
