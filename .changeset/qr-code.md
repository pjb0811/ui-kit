---
'@repo/ui': minor
---

Add QRCode, which shows a link or other text as an SVG QR code. `size` and `errorCorrection` set how it is drawn, and it is black on white with the margin scanners need in every theme. `fallback` shows the same information for people who cannot scan it. `status` shows a loading or expired state in place of the code, with a refresh button through `onRefresh`. An empty or too long value shows a message and does not throw.

This adds [uqr](https://github.com/unjs/uqr) (MIT, no dependencies of its own) as a dependency. There is a new `QRCode` locale group.
