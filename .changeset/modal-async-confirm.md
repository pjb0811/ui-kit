---
'@repo/ui': minor
---

Modal: the imperative methods (`Modal.confirm`, `info`, `success`, `error`, `warning`) wait for a promise returned from `onOk`. While it is pending the modal stays open with a loading OK button; it closes when the promise resolves, and stays open with `errorMessage` when it rejects, so the user can retry. The new `onOkError` receives the rejection. An `onOk` that already returned a promise used to close the modal immediately; one that returns nothing still does.
