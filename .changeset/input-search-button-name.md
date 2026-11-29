---
'@repo/ui': patch
---

Give Input.Search's search button an accessible name. It rendered only an icon, so screen readers announced it as an unnamed button. It is now named by the locale's `search` text ("Search" by default, "검색" with `koKR`), and a new `searchLabel` prop overrides it.
