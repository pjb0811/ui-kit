---
'@repo/ui': minor
---

Table sorts by column. `sortable` on a column puts a button in its header that moves through ascending, descending and the original order; pass a compare function for an order of your own. The sort covers all of `data` before pagination, and empty values go last. Use `sort`, `defaultSort` and `onSortChange` to set or follow it. With server pagination Table only reports the change.

Table selects rows with `selection`. The header checkbox covers the current page, and selected keys are kept when the page or the sort changes. It needs `rowKey`.

Table keeps its header in place while the rows scroll with `maxHeight`.

A Table that uses none of these renders as before. There is a new `Table` locale group.

An indeterminate Checkbox is filled in dark mode too. Before, its dash was hardly visible there.
