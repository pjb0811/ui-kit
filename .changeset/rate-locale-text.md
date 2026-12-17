---
'@repo/ui': minor
---

Rate: read the default group label, star labels and status text from the `Config` locale. New `Rate.label`, `Rate.item`, `Rate.empty` and `Rate.value` locale keys (`{score}` and `{total}` placeholders); `koKR` includes them. `aria-label`, `getItemLabel` and `getValueText` still override them, and the English text is unchanged.
