---
'@repo/ui': minor
---

Add `CommandPalette`, a searchable dialog that finds and runs commands. Pass `items` with a `key`, a `label` and optional `keywords`, `group`, `icon`, `shortcut` and `disabled`, and run the command in `onSelect(key, item)`. The open state and the search query can be controlled or uncontrolled.

`filterItem={false}` shows the items as given, for a caller that filters and limits a large list itself. `loading`, `emptyText` and `notice` cover pending, empty and partial results. The palette registers no keyboard shortcut of its own.

`Config`'s `locale` has a new `CommandPalette` group for the default dialog title, search label and placeholder.
