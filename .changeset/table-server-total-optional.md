---
'@repo/ui': patch
---

Let Table's server-mode pagination take `total: undefined` while the count is loading. The type required a number although the component already treats a missing total as an empty range that keeps the current page, so callers had to cast. The `total` key is still required in server mode.
