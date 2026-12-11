---
'@repo/ui': major
---

Dropdown: rebuild on Base UI's Menu. The child element is now the trigger itself (no wrapper and no second tab stop), the popup renders in a portal and repositions near viewport edges, and submenus, typeahead and Escape are handled by Base UI.

Breaking changes:

- `menu` accepts only `items` (`{ key, label, disabled?, children? }`) and `onClick`. The other `Menu` props it forwarded (`mode`, `selectedKeys`, `defaultSelectedKeys`, `onSelect`, `offset`, `inlineOffset`, `classNames`, `styles`, `ul` attributes) are removed.
- The container `div` is gone, and with it the `div` props (`className`, `onMouseEnter`, ...). Put them on the trigger element.
- `trigger="hover"` opens after a short hover delay and no longer opens on focus.

New: `defaultOpen`, `disabled`, `classNames` (`popup`, `item`), and the `DropdownItem`, `DropdownClickInfo` and `DropdownMenuOptions` types.
