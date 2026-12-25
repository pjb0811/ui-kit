---
'@repo/ui': minor
---

List: add `scroll.error` for failed infinite-scroll fetches. While it is set, `List` stops calling `next()` by itself and shows a message with a retry button (or the node you pass) instead of repeating the failed fetch in a loop. Set it when a fetch fails and clear it when the next one starts; without it, `List` behaves as before.
