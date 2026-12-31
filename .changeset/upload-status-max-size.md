---
'@repo/ui': minor
---

Upload shows what happens to each file. An `UploadFile` can have a `status` (`'uploading'`, `'done'` or `'error'`), a `percent` and an `error` message, and `onRetry` adds a retry button to failed entries. Upload still sends nothing itself. Changes of status are announced to screen readers. Entries without a `status` look the same as before.

Add `maxSize` to Upload, in bytes. A larger file is rejected before it is read and does not count against `maxCount`. `onReject` reports it with the new reason `'max-size'`, so a `switch` that must cover every reason needs a case for it.

Adding or removing a file no longer drops a `value` update made at the same moment. A file that is still being read when Upload unmounts is no longer added.

Progress accepts `value={null}` for unknown progress. It shows a moving bar, which stands still with `prefers-reduced-motion`.

The `Upload` locale group has new keys, and there is a new `Progress` group.
