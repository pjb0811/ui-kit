---
'@repo/ui': minor
---

Upload: add a `preview` prop. `'data-url'` (default) keeps today's data URLs, `'object-url'` uses `blob:` URLs that are revoked on removal and unmount, and `false` skips reading the file. An entry with an empty `url` no longer renders an empty thumbnail.
