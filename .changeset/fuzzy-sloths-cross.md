---
'@repo/ui': patch
---

Move Button's `aria-disabled` styles into the shared core button base. A loading Button looks the same as before. Calendar's previous and next month buttons, which use the same base, now also ignore pointer hover when they are disabled at the edge of the allowed range.
