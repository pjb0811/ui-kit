# @repo/ui

## 11.4.0

### Minor Changes

- 15a9da2: DatePicker accepts `minDate`, `maxDate` and `disabledDate`, with the same meaning as on Calendar. They compare local calendar days. A value outside the limits is still shown, and the popup opens on the nearest month that has a day to choose. With `showTime` the limits apply to the day and not to the time.

  Add `DatePicker.Range`, which picks a start and an end date. Its value is `{ start, end }`, and `onChange` is called only with a complete range. The same limits apply, and a range never contains a day ruled out by `disabledDate`. In a form it submits two `YYYY-MM-DD` entries under its `name`.

  DatePicker's calendar now follows `Config`: its month names, weekday names, labels and first day of the week come from the `locale`, and it follows `direction`. Before, they were always English. The `DatePicker` locale group has new keys for this text.

- 630c458: Table sorts by column. `sortable` on a column puts a button in its header that moves through ascending, descending and the original order; pass a compare function for an order of your own. The sort covers all of `data` before pagination, and empty values go last. Use `sort`, `defaultSort` and `onSortChange` to set or follow it. With server pagination Table only reports the change.

  Table selects rows with `selection`. The header checkbox covers the current page, and selected keys are kept when the page or the sort changes. It needs `rowKey`.

  Table keeps its header in place while the rows scroll with `maxHeight`.

  A Table that uses none of these renders as before. There is a new `Table` locale group.

  An indeterminate Checkbox is filled in dark mode too. Before, its dash was hardly visible there.

- 3f78c4d: Upload shows what happens to each file. An `UploadFile` can have a `status` (`'uploading'`, `'done'` or `'error'`), a `percent` and an `error` message, and `onRetry` adds a retry button to failed entries. Upload still sends nothing itself. Changes of status are announced to screen readers. Entries without a `status` look the same as before.

  Add `maxSize` to Upload, in bytes. A larger file is rejected before it is read and does not count against `maxCount`. `onReject` reports it with the new reason `'max-size'`, so a `switch` that must cover every reason needs a case for it.

  Adding or removing a file no longer drops a `value` update made at the same moment. A file that is still being read when Upload unmounts is no longer added.

  Progress accepts `value={null}` for unknown progress. It shows a moving bar, which stands still with `prefers-reduced-motion`.

  The `Upload` locale group has new keys, and there is a new `Progress` group.

## 11.3.0

### Minor Changes

- ef5409b: Add `CommandPalette`, a searchable dialog that finds and runs commands. Pass `items` with a `key`, a `label` and optional `keywords`, `group`, `icon`, `shortcut` and `disabled`, and run the command in `onSelect(key, item)`. The open state and the search query can be controlled or uncontrolled.

  `filterItem={false}` shows the items as given, for a caller that filters and limits a large list itself. `loading`, `emptyText` and `notice` cover pending, empty and partial results. The palette registers no keyboard shortcut of its own.

  `Config`'s `locale` has a new `CommandPalette` group for the default dialog title, search label and placeholder.

- 7afa021: `Form.Field` now works with every form control below, placed directly inside it: Input.Number, Input.OTP, AutoComplete, Mentions, Select with `searchable` or `multiple`, TreeSelect, Cascader, DatePicker, TimePicker, ColorPicker, Checkbox.Group, Radio.Group, Switch, Segmented, Slider and Rate. Input.Search works through `Form.Control`. The Field's label, description, error, `invalid`, `disabled` and `name` reach the control, and a failed submission focuses the first invalid one.

  **`required` on a `Form.Field` now applies to every supported control.** Before, a Select or Checkbox inside a required Field showed the marker but still submitted while empty, unless it had its own `required`. Set `required={false}` on the control to keep that.

  Checkbox, Checkbox.Group, Radio.Group, Switch, Rate, DatePicker, Cascader and TreeSelect accept `required`, and the types of Switch and Slider now include `name`.

- 5838070: Single-line form controls now share one height scale with Button: 24px for `small`, 32px for `middle` and 40px for `large`. **This changes how existing apps look.** At the default size, Input, Input.Search, Input.Number, Input.OTP, Select, TreeSelect, AutoComplete and TimePicker shrink from 36px to 32px, Segmented shrinks from 40px to 32px, and ColorPicker grows from 30px to 32px. DatePicker, Cascader and TreeSelect use the same 14px text as Select. Button does not change.

  Input, Input.Search, Select, TreeSelect, AutoComplete, DatePicker, Cascader and ColorPicker accept `size` and follow `Config`'s `componentSize`, which they ignored or could not override before. A number passed as `size` to Input or Input.Search is still the native attribute. To keep the old height in one place, pass a class such as `className="h-9"`.

## 11.2.0

### Minor Changes

- 96a13a6: DatePicker, ColorPicker, Cascader and Segmented accept `name` and `form`, so their values are submitted with a form instead of being left out of its `FormData`. DatePicker submits local `YYYY-MM-DD` (`YYYY-MM-DDTHH:mm` with `showTime`), Cascader one entry per level, ColorPicker the color string and Segmented the selected value. Disabled controls, an empty DatePicker or Cascader, and a Segmented value that matches no option are left out.

## 11.1.0

### Minor Changes

- 8d754f1: Add `Locale.Toast.region` so the imperative toast region follows the root Config locale, including when a later toast reuses an existing region.
- 752d440: List: add `scroll.error` for failed infinite-scroll fetches. While it is set, `List` stops calling `next()` by itself and shows a message with a retry button (or the node you pass) instead of repeating the failed fetch in a loop. Set it when a fetch fails and clear it when the next one starts; without it, `List` behaves as before.
- 8ff9587: Modal: the imperative methods (`Modal.confirm`, `info`, `success`, `error`, `warning`) wait for a promise returned from `onOk`. While it is pending the modal stays open with a loading OK button; it closes when the promise resolves, and stays open with `errorMessage` when it rejects, so the user can retry. The new `onOkError` receives the rejection. An `onOk` that already returned a promise used to close the modal immediately; one that returns nothing still does.

## 11.0.0

### Major Changes

- 6baa903: Dropdown: rebuild on Base UI's Menu. The child element is now the trigger itself (no wrapper and no second tab stop), the popup renders in a portal and repositions near viewport edges, and submenus, typeahead and Escape are handled by Base UI.

  Breaking changes:

  - `menu` accepts only `items` (`{ key, label, disabled?, children? }`) and `onClick`. The other `Menu` props it forwarded (`mode`, `selectedKeys`, `defaultSelectedKeys`, `onSelect`, `offset`, `inlineOffset`, `classNames`, `styles`, `ul` attributes) are removed.
  - The container `div` is gone, and with it the `div` props (`className`, `onMouseEnter`, ...). Put them on the trigger element.
  - `trigger="hover"` opens after a short hover delay and no longer opens on focus.

  New: `defaultOpen`, `disabled`, `classNames` (`popup`, `item`), and the `DropdownItem`, `DropdownClickInfo` and `DropdownMenuOptions` types.

- 9766851: Remove default exports. Every component is now a named export, including from its deep-import subpath.

  The root entry is unchanged (`import { Button } from '@jbpark/ui-kit'` keeps working). Only default imports from a subpath break. To migrate, wrap the name in braces:

  ```diff
  - import Button from '@jbpark/ui-kit/Button';
  + import { Button } from '@jbpark/ui-kit/Button';
  - import CodeEditor from '@jbpark/ui-kit/CodeEditor';
  + import { CodeEditor } from '@jbpark/ui-kit/CodeEditor';
  ```

  The same applies to every component subpath (`@jbpark/ui-kit/<ComponentName>`). `typeof import('@jbpark/ui-kit/X').default` becomes `typeof import('@jbpark/ui-kit/X').X`.

### Minor Changes

- bc1146b: Rate: read the default group label, star labels and status text from the `Config` locale. New `Rate.label`, `Rate.item`, `Rate.empty` and `Rate.value` locale keys (`{score}` and `{total}` placeholders); `koKR` includes them. `aria-label`, `getItemLabel` and `getValueText` still override them, and the English text is unchanged.
- b5d3d02: Steps: read the screen-reader status of each step (`Completed`, `Current step`, `Upcoming`, `Error`) from the `Config` locale. New `Steps.complete`, `Steps.current`, `Steps.upcoming` and `Steps.error` locale keys; `koKR` reads `완료`, `현재 단계`, `예정`, `오류`. The English text is unchanged.

## 10.8.0

### Minor Changes

- 6f60f0e: Pause Marquees while keyboard focus is inside a row, whatever `pauseOnHover` is set to. With `pauseOnHover={false}`, a focused link or button used to keep scrolling out of view. `pauseOnHover` now only controls whether the pointer pauses the row.
- 50da1c3: Popover: add a `disabled` prop that keeps the popover closed (even with a controlled `open`), closes it if it is open, and passes `disabled` to the trigger. ColorPicker now uses it.
- 1c42fcc: Upload: add a `preview` prop. `'data-url'` (default) keeps today's data URLs, `'object-url'` uses `blob:` URLs that are revoked on removal and unmount, and `false` skips reading the file. An entry with an empty `url` no longer renders an empty thumbnail.

### Patch Changes

- 044a34a: Move Button's `aria-disabled` styles into the shared core button base. A loading Button looks the same as before. Calendar's previous and next month buttons, which use the same base, now also ignore pointer hover when they are disabled at the edge of the allowed range.
- 1005baa: Give Input.Search's search button an accessible name. It rendered only an icon, so screen readers announced it as an unnamed button. It is now named by the locale's `search` text ("Search" by default, "검색" with `koKR`), and a new `searchLabel` prop overrides it.
- fd16ee4: Let Table's server-mode pagination take `total: undefined` while the count is loading. The type required a number although the component already treats a missing total as an empty range that keeps the current page, so callers had to cast. The `total` key is still required in server mode.

## 10.7.0

### Minor Changes

- d990954: Make English the default language and let `Config`'s `locale` set every built-in string.

  - **Default text is now English.** The labels that used to default to Korean without a `Config` (close, clear, back to top, loading, expand, collapse, back, retry, load failed, preview) are English. To keep Korean, wrap the app in `<Config locale={koKR}>`.
  - **New exports.** `enUS` (the default) and `koKR` locale objects. `koKR` includes the date-fns `ko` locale for DatePicker's formatted date.
  - **More keys.** `Locale` gains shared keys (`search`, `searchPlaceholder`, `noData`, `noResults`) and per-component groups for Anchor, AutoComplete, Breadcrumb, Cascader, DatePicker, InputNumber, Mentions, Pagination, Popconfirm, RichTextEditor, Select, Steps, Tabs, TimePicker, Tour, Transfer, Tree, TreeSelect and Upload. Text that was hardcoded with no prop (DatePicker's time footer, InputNumber's step buttons, the RichTextEditor toolbar, Upload's hint and remove buttons, Pagination's page-size options) can now be changed through the locale.
  - **Group merging.** A nested `Config` merges each locale group key by key, so overriding one key keeps the others.
  - Component props (`nextLabel`, `labels`, `placeholder`, `emptyText`, ...) still take precedence over the locale.

- 9be1278: Make Marquees respect reduced motion and expose its content once. With `prefers-reduced-motion: reduce`, rows no longer animate; they stay at the start and can be scrolled sideways. The copies the loop renders to stay seamless are now `aria-hidden` and `inert`, so screen readers read each row once and links or buttons inside it are reached by Tab once.
- 8847269: Expose the original `File` on Upload entries. `UploadFile` gains an optional `file` field, set on every entry created by picking or dropping a file, so `onChange` handlers can upload it (for example with `FormData`) without turning the data URL back into a `Blob`. Entries passed in through `value` or `defaultValue` can leave it out.

### Patch Changes

- 2d6b884: Fix Anchor losing the clicked link. The scroll-position recalculation ran right after a click and replaced the link, so a short last section could never become current and a smooth scroll briefly highlighted the old section. A clicked link now stays current until its scroll ends (or the user scrolls by hand), at the end of the scroll range the last section in view is current, and `onChange` reports each change once.
- 0f316e9: Keep keyboard focus on a Button while it is loading. A loading button now stays focusable with `aria-disabled="true"` instead of the native `disabled` attribute, so focus no longer drops to the page body when `loading` turns on. Clicks and key presses are still ignored while loading, and the button looks the same. `disabled` without `loading` still renders a natively disabled button.
- 7f2abd4: Keep a disabled ColorPicker closed. Clicking it used to open the popover (the colour could not be changed, but the picker appeared and the trigger reported `aria-expanded="true"`). A disabled picker now stays closed even with a controlled `open`, and setting `disabled` closes a picker that is open.
- e3cb18a: Fix a click-triggered Dropdown staying open. Selecting an item without children now closes the menu after `onClick` and `onSelect` run, and Escape closes the menu from inside it as well as from the trigger. Focus returns to the trigger in both cases. Hover-triggered dropdowns still close when the pointer leaves, as before.
- 04c1097: Fix Input.Search running a search when Enter confirms an IME composition (Korean, Japanese, Chinese input). A search now also skips when the caller's `onKeyDown` calls `preventDefault()`.
- 9b6b437: Apply List's `classNames.title` to the rendered title. It used to reach only the loading skeleton's wrapper, so the real heading could not be styled through `classNames`. It is applied last, so it overrides the default size and weight. Also remove the undefined `text-black-90` class from the title, which had no effect.
- b647f21: Stop Menu from selecting a parent item. Clicking or pressing Enter on an item with `children` (expanding a group in `inline` mode, for example) used to call `onSelect` and replace the current selection with the group. It now only toggles or opens the submenu and calls `onClick`; `onSelect` fires for leaf items only. A parent is still shown as selected when one of its descendants is.
- 2d41090: Improve keyboard focus in Menu. Each menu level keeps one Tab stop that follows the last focused item, so Tabbing out and back returns to where you left off. Arrow keys wrap at the ends, Home and End move to the first and last item, and Left/Right are mirrored in right-to-left layouts. Submenus move with Up/Down, including under a horizontal menu.
- d6bcb71: Wrap Modal body text between words. The body used `word-break: break-all`, which split ordinary words wherever a line filled up (for example "ope" / "n" at a phone width). It now uses `overflow-wrap: anywhere`, which breaks inside a word only when that word is wider than the body on its own, such as a long URL.
- c32ac9c: Keep the current page when Pagination's `total`, or Table's rows or server `total`, is briefly empty, for example while data is refetched. An uncontrolled page used to reset to 1 without calling `onChange`, and stayed there when the total came back; in Table's server mode the bar then showed page 1 while the rows were still page 5. A total that really shrinks still clamps the page as before.
- fee862a: Fix the Steps error indicator's icon colour. It used `text-destructive-foreground`, which the theme does not define, so the icon fell back to the inherited colour on the red fill. It is now white, as on a danger Button. Also remove the undefined `text-black-70` class from Modal's imperative body, which had no effect.
- a593f3c: Restart an uncontrolled Tour from `defaultCurrent` each time it opens. Reopening used to resume at the step the tour was closed on, so after Finish it showed only the last step. The reset calls `onChange` with `defaultCurrent`. A controlled `current` is unchanged; control it to resume where the user left off.
- c1361d8: Fix Upload losing files. A batch added while an earlier one is still being read no longer overwrites it, files stay in the order they were added, overlapping additions respect `maxCount`, and removing a file during a read sticks. The dropzone can now be reached with Tab and opened with Enter or Space, and the remove buttons are disabled when `disabled` is set.

## 10.6.0

### Minor Changes

- e00af69: Fix a hydration mismatch in Calendar when the server and the browser are in different time zones. Calendar now marks today from the browser's clock after hydration, so the server-rendered HTML carries no today marker. A new `today` prop sets the date to mark from the first render; pass the same value on the server and in the browser. When no month, value or default is given, Calendar also opens on `today`'s month.
- 3f64b92: Add `Image`, a content image with a placeholder while it loads, a fallback when it fails, and an optional preview that opens the image in a dialog fitted to the viewport. Native image props such as `srcSet`, `sizes` and `loading` reach the `<img>`. The preview can use a larger source, a title and an accessible label, and can be controlled with `open` and `onOpenChange`. A decorative image (`alt=""`) gets a preview control only with an explicit label. Config's `locale` gains a `preview` string for the default control name.

### Patch Changes

- 95e5925: Keep a long Modal title clear of the close button. When `closable` is set, the header reserves space on its end side for the button, and the button now sits on the end side in right-to-left layouts too. The header text aligns to the start side on wider screens.

## 10.5.0

### Minor Changes

- bb13e3b: Let DatePicker, Checkbox, Select and RichTextEditor take `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-invalid` on the element that receives focus, so an external label or error message can be linked to them. DatePicker also accepts `id` for its trigger. Checkbox now puts `id` and these `aria-*` props on the checkbox control instead of the wrapper `div`. With `icons`, the focusable icon is named by its visible label.
- ffd8fec: Add `handleProps` to `Splitter` so you can set your own attributes and handlers (`aria-label`, `id`, `data-*`, `onKeyDown` and so on) on the separators between panels. Pass an object for every separator, or a function that receives the separator's index. `handleProps.className` is merged with `handleClassName`. The `SplitterHandleProps` type is exported.

### Patch Changes

- 654aada: Keep Calendar's dates readable under a dark `Config` when the surrounding page sets no text color. Calendar paints its own background, so it now sets the matching text color as well. Inside a popover or card, where its background is transparent, it keeps inheriting the surrounding text color.

## 10.4.0

### Minor Changes

- b508943: Add ToggleGroup for independently pressed action buttons, such as text formatting or filter chips. Any number of options can be pressed, including none; `onChange` reports pressed values in option order. Options support icons, icon-only display with the label as the accessible name, and disabled states, and the group supports sizes, vertical orientation, and right-to-left keyboard navigation.
- 1dacd91: Export the props types of 18 atoms from the root entry: `ButtonProps`, `CheckboxProps`, `ColorPickerProps`, `DatePickerProps`, `FloatButtonProps`, `InputProps`, `PopoverProps`, `ProgressProps`, `RadioProps`, `RichTextEditorProps`, `SelectProps`, `SkeletonProps`, `SliderProps`, `SpinProps`, `SwitchProps`, `TagProps`, `TooltipProps` and `TypographyProps`. Type-only; no runtime change.
- 06dc9c7: Add `language` to CodeEditor. An `Extension` replaces the built-in JS/TS/JSX mode, and `null` renders plain text. Omitted, the editor behaves as before.
- 38849d6: Add deep-import subpaths for the 30 components that did not have one, so every component can be imported without the root entry: `Checkbox`, `ColorPicker`, `DatePicker`, `FloatButton`, `Input`, `Popover`, `Progress`, `Radio`, `RichTextEditor`, `Select`, `Skeleton`, `Slider`, `Spin`, `Switch`, `Tooltip`, `Collapse`, `Dropdown`, `Marquees`, `Splitter`, `Tabs`, `Upload`, `Drawer`, `List`, `Modal`, `Swiper`, `Toast`, `Container`, `Empty`, `Result` and `PageHeader` (for example `import Modal from '@jbpark/ui-kit/Modal'`). Each subpath has only a default export, like the existing ones.
- 2a5d580: Add `justify` to Space for main-axis placement (`start`, `end`, `center`, `space-between`, `space-around`, `space-evenly`) in horizontal and vertical layouts, and `stretch` to `align`. Defaults are unchanged.
- 72c857c: Add placement, update by ID, a loading status, and a visible-toast limit to Toast. Pass `placement` (`top-start`, `top`, `top-end`, `bottom-start`, `bottom`, `bottom-end`) to show toasts in separate stacks; the default stays `bottom-end`. Calling a trigger with the `id` of a shown toast updates it in place and restarts its duration, and `Toast.loading` stays until it is updated or closed. `Toast.config({ maxCount, placement, duration })` sets defaults, with toasts beyond `maxCount` queued rather than dropped. `onClose` now runs at most once per toast, and toasts fit narrow screens.

### Patch Changes

- a342993: Update `@jbpark/use-hooks` to 4.6.0. Tour now tracks its step target with `useElementPosition`, attaching no listeners or observers while closed, and Mentions and Layout.Sider read their latest callbacks through `useLatest`. Behavior is unchanged.

## 10.3.0

### Minor Changes

- a22ee53: Add Anchor with fragment links, nested items, current-section tracking, custom scroll containers, offsets, and reduced-motion-aware navigation.
- d85f8f9: Add AutoComplete for free-form text with optional suggestions, controlled and uncontrolled values, keyboard navigation, clearing, custom filtering, and native form support.
- a22ee53: Add an inline Calendar with independent date selection and month navigation, date bounds, locale options, and additive date markers.
- 49d0074: Add Cascader for single leaf-path selection through nested options, with controlled values, clearing, disabled branches, and progressive keyboard-accessible levels.
- 4fb2f9f: Add Descriptions for semantic label/value pairs with responsive columns, horizontal and vertical label placement, optional titles, and typed styling slots.
- a22ee53: Add Divider with horizontal and vertical orientation, labeled separators, line variants, and accessible decorative or semantic behavior.
- 7d2d08a: Add Form with accessible Field composition, styled input Control, constraint validation, external errors, native submission, and responsive layouts.
- 304a023: Add Mentions for completing prefixed plain-text tokens in multiline messages, with controlled values, local or caller filtering, accessible suggestions, and native textarea form/ref support.
- a3f7551: Add Popconfirm for trigger-bound confirmation with asynchronous pending and error handling.
- 04beb35: Add Rate for whole-step ratings with controlled and uncontrolled values, optional clearing, disabled and read-only modes, accessible score labels, and custom icons.
- 607ca78: Add ScrollArea with themed scrollbars, vertical, horizontal, and both-axis modes, viewport props and refs, and styling slots. Preserve native scrolling with Base UI primitives.
- a22ee53: Add Statistic for formatted metrics with titles, affixes, explicit locale, custom formatting, and loading placeholders.
- fe40567: Add a time-only picker with native keyboard and popup input, controlled and uncontrolled HH:mm values, minute steps, and clear support. DatePicker can now combine calendar and time selection with a confirmable `showTime` mode.
- deed5e7: Add Timeline for ordered events with semantic timestamps, descriptions, decorative markers, and typed styling slots.
- ded9523: Add Tour with ordered target steps, controlled or uncontrolled progression, modal focus management, target scrolling/highlighting, centered missing-target fallback, and localized navigation.
- 8ecae5f: Add Transfer with controlled target keys, two-panel item selection, visible-only search and bulk actions, disabled items, accessible counts, and responsive layouts.
- 9f5c26e: Add TreeSelect for single hierarchy selection with controlled values and expansion, clearing, native form values, and accessible popup navigation.
- 7be0a75: Add Tree with hierarchical expansion, single or multiple selection, checkbox propagation with disabled boundaries, roving keyboard focus, and RTL support. Expose indeterminate Checkbox state.
- 019993e: Add ContextMenu with pointer and keyboard activation, flat actions and separators, controlled open state, disabled items, accessible explicit triggers, and Base UI popup positioning and dismissal.
- 019993e: Add Input.OTP with configurable segmented string entry, paste and editing support, accessible labels, native form values, masking, and completion callbacks without automatic submission.
- d129987: Add opt-in virtual rendering, lazy branch loading, and click-to-expand to Tree. Nodes accept `leaf` to mark unloaded or forced-leaf branches; `loadData` loads children with per-node pending, failure, and retry states and an abort signal; `virtual` with `height`, `itemHeight`, and `overscan` renders a bounded window; `actionRef.scrollTo` scrolls to a visible key; and `onExpand` also receives the requested node and state. Config `locale` gains `loadFailed` and `retry`.

### Patch Changes

- 858c5fd: Refresh supported runtime dependencies, including Base UI 1.9 and Motion 14, while retaining React 19 peer compatibility.
- 3fce945: Remove browser and documentation-site list markers from Breadcrumb trails so numbered list styles cannot overlap breadcrumb labels.
- 9188de5: Keep imperative modals mounted until their closing animations finish, prevent repeated dismissal callbacks, and expose `onOpenChangeComplete`. Document that `destroy` and `destroyAll` remove modals immediately.
- f1b4df4: Animate the dialog popup's scale alongside opacity so modals resize smoothly when opening and closing instead of jumping to the ending size.
- 0356f72: Remove the extra default `x` text from searchable Select clear buttons in single and multiple selection modes, leaving only the configured icon.
- 1ac0bc0: Remove the blank space above searchable Select options when results are available, while keeping the empty-state live region mounted and preserving the no-results message spacing.
- 40fe6ac: Keep Marquees and its rows paused while either the pointer or keyboard focus remains inside, including focus movement between interactive children.
- cf80167: Place Cancel before OK in the default Modal and Modal.confirm footers, matching their visual and keyboard navigation order.

## 10.2.0

### Minor Changes

- 186ec05: Add an Avatar atom with Base UI image loading and fallback behavior, accessible naming, three sizes, and styling slots.
- 0ad5e32: Add a Badge atom for counts and status dots on avatars, buttons, and other content.
- fa0cf07: Add an inline Alert molecule with semantic statuses, outlined and filled styles, optional action and dismissal, and configurable accessible announcement role.
- c48f74b: Add an accessible Input.Number with Base UI numeric parsing, step controls, and form support.
- b50fb40: Add a Segmented atom for accessible single-choice view and filter controls, with keyboard selection, optional icons, disabled options, orientation, RTL, and sizes.
- 6106132: Add a Steps molecule to show progress through ordered workflows, with completed, current, upcoming, and error states, descriptions, and horizontal or vertical layouts.
- e88c848: Align public component callbacks and prop names: add Tabs `onChange`, RichTextEditor `onUpdate`/`onCommit`, and orientation and Drawer size aliases; preserve numeric Collapse keys and standard React change events when clearing Input.Search; prevent Select and Menu internal props from leaking into their public APIs.

## 10.1.0

### Minor Changes

- 638d0d2: Add an items-driven Breadcrumb molecule with accessible hierarchy navigation, optional icons and separators, custom item rendering, RTL support, and collapsible long paths.
- fa133a2: Add a reusable Pagination molecule with controlled and uncontrolled page and page-size navigation, compact ranges, accessible labels, total and item-range display, a quick page jumper, size and RTL support, first/last controls, single-page hiding and page links.
- e38cd18: Add an opt-in searchable mode to Select with filtering, grouped and disabled choices, an empty state, and controlled or uncontrolled selection.
- a48ec49: Add a searchable multi-select mode to Select with removable chips, grouped options, controlled or uncontrolled arrays of values, and keyboard support.
- f19fda3: Add a typed Table organism with custom cells, loading and empty states, responsive overflow, native table semantics, and optional built-in pagination for client or server data.
- 91b598a: Add an items-driven Tabs component with horizontal and vertical layouts, controlled and uncontrolled selection, optional panel preservation, focus activation, scrolling, fitted tabs, extra actions, and consistently spaced tab icons.
- b7a4b20: Add a Tooltip component for supplementary hover and keyboard-focus hints, with configurable positioning, delay, disabled state, and controlled visibility.

### Patch Changes

- d885357: Document how `data-ui-root` and the shared overlay z-index interact

  The README now explains the other half of the `data-ui-root` recommendation.
  Overlays and in-flow chrome (sticky/fixed `Layout.Header`, `FloatButton`,
  Dropdown menus) share `z-index: 1000`, so without an isolated root that chrome
  paints over a host dialog with a lower z-index, such as shadcn's `z-50`.
  Marking the root lets any overlay the host portals to `body` cover the whole
  app. No runtime change.

- 97aa7fa: Drop `FieldLabel`'s dead Radix-era `has-data-[state=checked]` classes

  `core/field.tsx`'s `FieldLabel` still carried shadcn's choice-card checked
  highlight keyed off Radix's `data-state="checked"`. Since the Base UI migration
  nothing emits that attribute (Base UI marks checked controls with a bare
  `data-checked`), and the only consumer, `Radio`, renders the label beside its
  item rather than around it, so the three classes could never match. They are
  removed, which also drops three unused rules from `dist/style.css`. No visual
  change.

- 7bcd44a: Keep side drawer widths usable and tell the modal's footer buttons apart

  `organisms/drawer` turns a preset `size` into a viewport percentage in an
  inline style, so a left/right drawer collapsed on phones: `small` is 30%,
  about 112px on a 375px screen. The same seam had the opposite problem above
  `sm` — `core/drawer` puts `sm:max-w-sm` on side drawers and an inline `width`
  does not beat a `max-width`, so every side drawer was held at 24rem from the
  `sm` breakpoint up and `size` had no effect on anything wider than a phone.
  Preset widths are now floored at `20rem` and `max-width: 100%` is set inline;
  a custom `size` is still used exactly as given.

  `Button` defaults to the `outlined` variant, so the modal's unstyled OK button
  rendered with the same classes as the explicitly outlined Cancel beside it, in
  the controlled footer and in `Modal.confirm`'s alike. The confirming action is
  now solid primary and the dismissing one stays outlined, including the single
  acknowledge button on the other statics. `Modal.confirm` also ran cancel-then-ok
  while the controlled footer ran ok-then-cancel; both now put the confirming
  action first.

- 28749ee: Cover the rest of the library with the non-Tailwind-host preflight reset

  The library ships no global preflight on purpose, so `globals.css` carries a
  self-scoped normalize instead — the one thing standing between a bare
  `<button>`/`<input>` and the host's UA defaults on a host that runs no Tailwind
  of its own (the docs site, plain Vite, any consumer that only imports our
  stylesheet). Two independent gaps let controls out from under it.

  **The selector never self-matched anything but `button`.** It read
  `button[data-slot], [data-slot] button, [data-slot] input, …`, so a control
  that _is_ the slot root with no slotted ancestor above it matched nothing:
  `core/input.tsx`'s `<input data-slot="input">` and `core/textarea.tsx`'s
  `<textarea data-slot="textarea">` both fell through. Measured on the docs site,
  `Input` rendered in Arial and `Input.TextArea` in monospace instead of the page
  font. The prefix is now the same `:where([data-slot], [data-slot] *)` the
  box-sizing rule beside it already used.

  **Several components emitted no `data-slot` at all.** The whole `Layout` family
  was bare, so `Layout.Sider`'s collapse trigger rendered as a UA button —
  `appearance: auto`, a 2px outset border, `#efefef`, Arial 13.3px — inside an
  otherwise correctly styled demo. `Input.Search`'s clear button was in the same
  position. `Layout`, `Layout.Header`, `Layout.Sider` (and its trigger),
  `Layout.Content`, `Layout.Footer`, `Input.Search` (and its clear button),
  `Checkbox`, `Radio` and `Upload` now all carry one.

  The regression net grew a matching contract. `check-ssr-smoke` used to ask only
  "does this registered component still emit its `data-slot`?", which a family
  that never had one passes vacuously; it now walks the rendered markup and
  fails on any visible `<button>`/`<input>`/`<select>`/`<textarea>` with no
  `data-slot` on itself or an ancestor. Compound parts (`Input.Search`,
  `Layout.Sider`, …) are rendered individually rather than only when some
  parent's fixture happens to include them — which is why neither button was
  covered before.

- 6b05eff: Reset UA block margins inside the library's `[data-slot]` subtree

  The self-scoped preflight reset restored `box-sizing`, borders and form-control
  fonts, but not `margin`, so on a host with no preflight of its own every bare
  `<p>` kept the UA `margin-block: 1em`. In a flex column that margin adds to the
  declared `gap-*` instead of collapsing into it: `Empty`'s 12px gaps rendered as
  26px and 40px, `Result`'s 8px title→subtitle gap as 42px, `PageHeader`'s 2px
  title→subtitle gap as 34px, and a title-only `Toast` sat 12px below its status
  icon in a box 22px taller than designed.

  `globals.css` now zeroes the margin of `p`, `h1`–`h6`, `ul`, `ol`, `dl`, `dd`,
  `blockquote`, `figure` and `pre` under the same zero-specificity
  `:where([data-slot], [data-slot] *)` prefix, so margin utilities still win.
  `Empty`, `Result`, `PageHeader` and `Toast` had no `data-slot` at all and now
  carry one, as do `Menu`, `Checkbox.Group`, `Typography.Title` and
  `Typography.Paragraph`, which the extended rendered-markup contract in
  `check-ssr-smoke` caught next (those four already set `m-0` themselves).

  This is a visual change for consumers without a preflight: the affected
  components now render at their declared spacing.

- c7507b7: Delegate the system dark-mode subscription to `@jbpark/use-hooks`' `useMediaQuery`

  `Config`'s `theme.dark: 'system'` resolution used a hand-rolled
  `matchMedia` + `useSyncExternalStore` subscription that `useMediaQuery` was
  extracted from. It now calls `useMediaQuery('(prefers-color-scheme: dark)')`
  instead, and the `@jbpark/use-hooks` dependency moves to `^4.1.0`, the first
  release that ships the hook. Behaviour is unchanged: the server snapshot is
  still `false` (light), and the client value follows the OS setting live.

## 10.0.2

### Patch Changes

- 6694e68: Sync the package docs with the current dependency and export surface

  `README.md` and `README.ko.md` ship inside the published tarball and render on
  the npm package page, so their drift was user-facing. The worst case: the
  "Import Utilities and Enums" section told consumers to write
  `import { TEXT_LEVELS } from '@jbpark/ui-kit/enums'`, but that subpath exists in
  neither `package.json` nor `package.publish.json` — it was removed once as dead
  weight and again when the published manifest was realigned — so following the
  documented snippet always failed to resolve. The section now documents
  `renderConditional()` and the `providers` subpath instead, and the exports list
  gains the `Button`, `Tag`, `Card`, `Space`, `CodeEditor` and `Layout` entries it
  had never picked up.

  The dependency tables were equally stale. `Vaul` was still listed as the drawer
  implementation although the drawer was rebuilt on Base UI and the dependency
  dropped; `react-use`, `@uidotdev/usehooks`, `uuid` and `tw-animate-css` were all
  listed but no longer installed, while `@jbpark/use-hooks`, `date-fns`,
  `react-colorful`, TipTap, `react-day-picker` and `react-resizable-panels` — all
  installed — were absent. Remaining versions are corrected against the installed
  tree, and the React peer range narrows from `^18.0.0 || ^19.0.0` to the `^19.0.0`
  the published package actually declares.

  Finally the `src` tree diagram drew a `lib/enums/` directory that does not exist
  while omitting `lib/colors.ts`, `lib/z-layers.ts` and `providers/`.

## 10.0.1

### Patch Changes

- 3f4301b: Let `Reveals` and `Skeleton` shrink inside narrow containers

  All three components pinned a width that ignored the container, so any
  consumer narrower than that width was overflowed outright rather than
  reflowed. Measured on the docs pages at a 390px viewport (358px content
  column): the `Reveals` demo overflowed by 146px and `Skeleton` by 15px.

  `Reveals`' root row was `flex gap-5` with no wrap and no overflow
  handling, so it always laid its children out on one line — the demo's
  three 160px cards needed 520px. It now wraps.

  `Skeleton.Node` carried `min-w-80` over from d2e227d, when those classes
  still sat on the `role="status"` wrapper. On the placeholder item it
  pins the bar at 320px regardless of the container — it was even
  protruding from its own 256px wrapper on desktop. Dropped; the `w-full`
  alongside it already does the sizing.

  `Skeleton`'s `SIZES` are fixed widths too, so the item now carries
  `max-w-full` and the grow wrapper `min-w-0`, letting the bars narrow
  instead of overflowing below ~280px.

  Verified by re-rendering all 39 docs pages at 390 / 360 / 320 / 280px:
  zero horizontal overflow, and no visual change at 1280px.

## 10.0.0

### Major Changes

- 88a839a: Update Progress and Separator components to use Base UI primitives with repo‑owned styling.
- 57f98b1: Finish the Base UI migration by replacing the remaining Radix Label and Slot
  usage, removing all direct `@radix-ui/*` dependencies, and retiring the shadcn
  core drift infrastructure.

  `Button`, `Container`, and `Layout.Content` now use Base UI's `render` prop for
  composition. Replace `asChild` plus a child element with `render={<Element />}`
  and keep the content as children. For `Button`, set `nativeButton={false}` when
  the rendered element is not a native button.

- 266e7d9: Update Accordion component to use Base UI primitives with repo-owned styling.

  Base UI reshapes the accordion API: Radix's `Accordion.Content` becomes
  `Accordion.Panel`, and the root drops `type="single" | "multiple"` in favour of
  a `multiple` boolean while modelling the open set as an array for both modes.
  `molecules/collapse` is updated accordingly (its public `activeKey`/`onChange`
  array contract is unchanged). Single-open mode is now collapsible — clicking the
  open panel closes it. The `@radix-ui/react-accordion` dependency is dropped.

- e29aca7: Update Checkbox component to use Base UI primitives with repo-owned styling.
- 11957a9: Update Dialog component to use Base UI primitives with repo-owned styling.

  Radix's `Dialog.Overlay`/`Dialog.Content` become Base UI's `Dialog.Backdrop`/
  `Dialog.Popup`, and open/close styling moves to Base UI's `data-starting-style`/
  `data-ending-style` transition hooks (the old Radix `data-[state]:animate-*`
  classes were inert here). Pointer-outside dismissal (antd's `maskClosable`) is
  now a root-level `disablePointerDismissal` concern rather than a
  `Content`-level `onPointerDownOutside` handler; `organisms/modal` is updated to
  match. The themed portal container, `OVERLAY_LAYER`, and the
  `closable`/`closeIcon`/`classNames.mask` custom props are preserved. The direct
  `@radix-ui/react-dialog` dependency is dropped (it remains transitively via
  `vaul`, which the drawer still uses).

- 65772e7: Update RadioGroup component to use Base UI primitives with repo-owned styling.

  Base UI splits Radix's `RadioGroup.Item` into a standalone `Radio.Root` +
  `Radio.Indicator`, and its radio renders a `<span>` (plus a hidden `<input>`)
  rather than Radix's `<button>`. The button-style `Radio.Group` option now wires
  its `Button` through Base UI's `render` prop instead of `asChild`, and the
  `Radio` atom forwards div-based host props. The `@radix-ui/react-radio-group`
  dependency is dropped.

- ed5fba5: Migrate Select and Config's direction provider to Base UI while preserving grouped options, themed portals, item-aligned positioning, keyboard interaction, and RTL behavior.
- e931c77: Update Slider component to use Base UI primitives with repo-owned styling.
- 6e02fb3: Update Switch component to use Base UI primitives with repo-owned styling.

  The underlying element changes from Radix's `<button>` to Base UI's `<span>`
  (plus a hidden `<input>`), so `atoms/switch` now forwards span-based host props
  instead of button-based ones, and its native `value` attribute is no longer
  accepted.

- f6d759b: Rebuild Drawer on Base UI's Dialog primitives and drop the `vaul` dependency
  (#375, Decision #2). The side-sheet is now a Dialog whose popup is anchored to
  an edge and slides in/out via `data-starting-style`/`data-ending-style`.

  Breaking:

  - `vaul`'s drag-to-dismiss and snap points are gone. The `handlebar` remains as
    a visual affordance on bottom drawers but is no longer draggable, and the
    `Drawer` organism's `draggable` prop is removed.
  - The core `Drawer` speaks Base UI's Dialog API (`Backdrop`/`Popup`); `direction`
    is a `DrawerContent` prop surfaced as `data-direction` (replacing vaul's
    `data-vaul-drawer-direction`). Outside-press dismissal is a root concern
    (`disablePointerDismissal`), and `mask` maps to Base UI's `modal`.

  Removing `vaul` also drops the last transitive `@radix-ui/react-dialog`, so the
  package no longer depends on any Radix primitive.

### Patch Changes

- 57e69ca: Remove the doubled padding inside `DatePicker`'s popover

  `PopoverContent` carries `p-4` and `Calendar` carries its own `p-3`, so a
  `DatePicker` popup stacked both and sat on 28px of inset. Measured in the docs
  app: the popup was 336×406 with a 28px gap between its edge and the first
  calendar cell; it is now 312×382 with an even 16px inset.

  `Calendar` now zeroes its own padding when it renders inside a popover, using
  the same `[[data-slot=popover-content]_&]` hook it already used to drop its
  background there. Keeping the override scoped this way — rather than removing
  `p-3` outright — means a standalone `Calendar` is unaffected.

  The popover's `p-4` is left alone on purpose: it is the only padding the other
  two consumers get. `ColorPicker` wraps `react-colorful`, which renders with no
  padding of its own (verified: still 234×234 with a 16px inset after this
  change), and the rich-text-editor link popover holds a bare input row.

- ddae7ba: Add a `check-data-theme-dark` regression check that asserts the built stylesheet still keys dark mode off `[data-theme='dark']`, the marker every Docusaurus host depends on. No runtime change.
- baf2bc3: Migrate Popover to Base UI while preserving its public props and themed portal container. Delegate arrow positioning to Base UI so it follows collision-adjusted placement, including in DatePicker.

  For custom trigger components that render a non-button element, pass `nativeButton={false}`. Intrinsic non-button elements are detected automatically.

- 8b4cd6f: Fix `Popover`'s trigger losing its button styling and its arrow rendering inside the popup

  Two regressions from the Base UI migration, both visible on the docs site's
  Popover page.

  **Trigger.** `atoms/popover.tsx` passed `data-slot="popover-trigger"` to
  `Popover.Trigger`. Base UI merges the trigger's own props _over_ the element
  given to `render`, so that attribute replaced the child's `data-slot="button"`
  — and every `[data-slot='button']…` rule in `globals.css` stopped matching.
  `--btn-bg`, `--btn-fg` and `--btn-border` were then all undefined, so
  `border-[color-mix(in_oklch,var(--btn-border),transparent_50%)]` became invalid
  at computed-value time and fell back to `currentColor`: measured on the docs
  site, an outlined trigger rendered `rgb(10, 10, 10)` where the same button on
  the Button page renders `oklch(0.5555 0 none / 0.5)`. A colored trigger
  (`bg-(--btn-bg)`, `text-(--btn-fg)`) lost its fill entirely. The attribute was
  referenced nowhere in the repo, so it is simply dropped; Base UI still marks
  the element with `data-base-ui-click-trigger` and the `aria-*` pair.

  **Arrow.** The arrow's `<svg>` was inline, so it sat on a text baseline and the
  wrapper took the popup's line-height rather than the SVG's height — measured
  18×26 instead of 18×9. That broke both offsets and rotation: the
  `data-[side=…]:-top-2` / `-bottom-2` offsets are sized for a 9px box, and
  `rotate-90`/`rotate-180` spin about the box centre. On all four placements the
  triangle landed _inside_ the popup (11px past the top edge on `bottom`) instead
  of protruding from it. Marking the SVG `block` collapses the line box; the
  existing offsets — including the `13px` on the horizontal sides, which is half
  of 18 plus 4 — then resolve as originally intended, an ~8px protrusion with a
  1px overlap that hides the popup border.

- ae31de5: Center the checked dot inside `Radio`

  The selected dot sat 7px above the middle of its control, hard against the top
  edge. Measured on the docs page: the 8px dot's centre was 7px off the 16px
  control's centre.

  Base UI's `Radio.Root` renders a `<span role="radio">` where Radix rendered a
  `<button>`, and the markup carried over from the Radix version unchanged in
  #381. That markup centered the dot by absolutely positioning it at `top-1/2`
  inside the indicator — which collapses to zero height, since its only child is
  out of flow. A `<button>` centers its content through the UA's own anonymous
  box, so a zero-height indicator still landed on the centre line; a span gets no
  such treatment, and as a flex item of the surrounding `Field` its display is
  blockified to `block`, so the indicator stacked at the top and took the dot
  with it.

  `RadioGroupItem` now centers explicitly with `inline-flex items-center
justify-center` — matching `core/checkbox`, which was adapted this way during
  the same migration — and the dot stays in flow instead of being positioned
  against a zero-height parent. Verified in the docs app: the dot is now exactly
  centred on both axes, and the indicator measures 8px tall rather than 0.

- 90f6f78: Replace the stale Radix references left over from the Base UI migration

  The package has carried no Radix code since the migration finished — zero
  `@radix-ui/*` entries in `pnpm-lock.yaml`, zero imports in `src` — but the
  published metadata and the docs still advertised it. `package.json` described
  the library as "built with TypeScript, Tailwind CSS, and Radix UI" and listed
  `radix-ui` as an npm keyword; both now say Base UI.

  The same sweep corrects the `core/` READMEs, which credited Radix for
  `accordion`, `dialog`, `progress` and `switch`, and still described `drawer` as
  "Vaul based" — `vaul` was dropped along with the last transitive
  `@radix-ui/react-dialog`. The root READMEs' UI-library list had the same two
  stale entries.

  Two code comments described current behaviour as Radix's rather than Base UI's:
  the rich-text-editor colour-picker note about outside-interaction dismissal, and
  `option-group`'s explanation of how `Radio.Group` matches items by `value`.
  Comments that deliberately contrast the two libraries — the `Radix → Base UI`
  shape-change notes in `core/accordion`, `core/dialog` and `core/radio-group`,
  `core/select`'s note that `dir` is retained from the old API, and `core/badge`'s
  reason for using `useRender` instead of Radix Slot — are accurate and left
  alone, as is the release history in `CHANGELOG.md` and the pending changesets.

- 46c1a1b: Make `RichTextEditor` follow the active theme

  The editor stayed a white card with dark text in dark mode. Its shell and
  content styles were written against fixed palette steps — `bg-white`,
  `text-gray-800`, `border-gray-200`, `bg-gray-100`, `text-blue-600` — which
  render identically in both schemes, so nothing about it responded to the theme.
  Measured on the docs page: with `data-theme="dark"` the page background went to
  `oklch(0.145 0 0)` while the editor stayed `rgb(255, 255, 255)`.

  Every colour now resolves from the same tokens the rest of the library uses, so
  the editor inherits any theme a `Config` supplies rather than only the default
  light one:

  - shell: `bg-background text-foreground border-input`, toolbar divider
    `border-input`
  - content: `border-border` / `text-muted-foreground` on blockquote, `bg-muted`
    on inline code, `border-border` on `hr`, `text-muted-foreground` on the
    placeholder
  - code blocks invert deliberately (`bg-foreground` / `text-background`) — that
    block wants to contrast with the surface, and inverting the tokens keeps it
    legible in either scheme without a `dark:` override
  - links drop their colour and keep the underline, matching `Typography.Link`.
    This theme's `--primary` is achromatic, so colouring them would have rendered
    the link at almost the body colour and bought nothing

  `RichTextEditor` was the only component in `src/components` still using a fixed
  palette this way.

## 9.1.1

### Patch Changes

- bb7cb6d: Bump lucide-react to ^1.45.0

  The only shadcn-related dependency behind latest — the `@radix-ui/react-*`
  family, `class-variance-authority`, `clsx`, `tailwind-merge` and `vaul` were
  already current. Icons-only update, no API change.

- 390cf0d: Make `core/checkbox` and `core/radio-group` upstream-verbatim (#361)

  Moves the presentational local patches out of two vendored primitives so they
  match their shadcn `new-york-v4` registry entries and can be re-synced with
  `shadcn add --overwrite`. Public API and rendered output are unchanged.

  - `core/checkbox`: restore upstream's `rounded-[4px]`; the atom
    (`atoms/checkbox`) now contributes `rounded-sm` through its own `cn()` stack
    (same radius — Tailwind `rounded-sm` == 4px — and tailwind-merge lets it win).
  - `core/radio-group`: drop the `asChild` branch; the button-style radio in
    `atoms/radio/group` renders `RadioGroupPrimitive.Item` directly (same
    `data-slot`), so the primitive is the plain dot item again.

  The drift check (#362) now reports both as `in sync`.

## 9.1.0

### Minor Changes

- 3fe67b5: Align `Switch.size` with the shared `ComponentSize` contract (#350)

  `Switch` now uses the library-wide `small | middle | large` vocabulary and reads
  `Config`'s `componentSize` as its fallback, like `Button` and `Space`.

  - Adds a `large` step and honours `<Config componentSize="large">` (previously
    ignored — `Switch` stayed at its own default).
  - `middle` is the canonical spelling; `medium` keeps working as a deprecated
    alias of it (to be removed in the next major). `size="medium"` and
    `size="small"` render exactly as before.

## 9.0.0

### Major Changes

- ba7d678: Remove the deprecated `type` aliases and the pre-8.0 preset colour spellings

  The aliases added non-breaking by #318 (semantic-state axis) and #342 (Tailwind
  palette names) are removed now that 9.0.0 is the first major since they shipped.

  **Breaking — semantic state.** `Modal` and `Toast` no longer accept `type`; use
  `status` (`'info' | 'success' | 'error' | 'warning'`). `Modal.confirm()` is
  unchanged — the two-button confirm is now an internal `mode` axis rather than
  `type='confirm'`, so the imperative call keeps working.

  - `<Modal type="info" />` / `Modal.info({ type: 'info' })` → `status="info"`
  - `<Toast type="error" />` → `status="error"`

  **Breaking — preset colour spellings** on `Button` and `Tag`:

  | removed    | use instead |
  | ---------- | ----------- |
  | `magenta`  | `fuchsia`   |
  | `geekblue` | `indigo`    |
  | `gold`     | `amber`     |
  | `volcano`  | _(none)_    |

  `volcano` has no successor — it rendered `orange-600`, the same hue as `orange`
  one lightness step darker, not a distinct hue. Callers who want that exact
  shade set the custom property directly, e.g. `style={{ '--btn-bg':
'var(--color-orange-600)' }}` (`--tag-bg` on `Tag`).

  These spellings were never exported values (`lib/colors.ts` is internal), so the
  change is to prop types and stylesheet rules only — the public API surface
  snapshot is unchanged.

- 4544429: Rebuild `Tag` on the shadcn `badge` primitive and free the `badge` slot

  **Breaking:** `Tag`'s root `data-slot` changed from `badge` to `tag`. CSS that
  themed a Tag through `[data-slot='badge']` — the hook documented on the Tag
  page — must be updated to `[data-slot='tag']`. Nothing else about the rendered
  output changed: same element, same classes, same `--tag-bg` / `--tag-fg` /
  `--tag-tint` custom properties, verified identical across a 68-case matrix of
  every `variant` × `color` combination plus `asChild` and a custom `className`.

  `Tag` keeps its name and its props. The two ecosystems cross here: what shadcn
  calls a Badge is what antd — and this library — calls a Tag, and antd's own
  `Badge` (a count/dot decorator attached to another element) has no shadcn
  counterpart. Renaming `Tag` would have left that component with no name, so the
  slot moved instead and `badge` is now free for it.

  - `core/badge.tsx` is re-synced with the upstream `new-york-v4` registry entry,
    which it was three changes behind: `rounded-full` and `border-transparent` in
    the base, the added `ghost` and `link` variants, and the emitted
    `data-variant`. Two local adaptations are documented in the file — `Slot`
    comes from `@radix-ui/react-slot` (this repo installs the individual Radix
    packages and has no unified `radix-ui` dependency) and `cn` from
    `@repo/ui/utils`.
  - `Tag` wraps that primitive again instead of carrying an absorbed copy of its
    base classes, so it no longer needs `INTERACTIVE_CHASSIS`; `Button` is that
    helper's only remaining consumer.
  - The core membership rule in `CLAUDE.md` gains a third criterion for exactly
    this case: a single-element primitive belongs in `core` when keeping the
    upstream file verbatim is what makes shadcn version syncs diffable. The
    absorbed arrangement it replaces is why `core/badge` sat orphaned and stale.
  - The SSR smoke test's reset-slot registry is now empty: `[data-slot='tag']` is
    keyed by name in `globals.css`, so the data-slot contract already covers it.

### Minor Changes

- 4544429: Accept shadcn's `variant` / `size` words on `Button`, and rewire it onto
  `core/button`

  `Button` keeps its own vocabulary and its orthogonal `color` × `variant` axes.
  shadcn's words are accepted _in addition_, as sugar in exactly the sense `type`
  already is: each expands to a `(color, variant)` pair, and an explicit `color`
  still wins over the one the word implies. Nothing existing changes — verified
  identical across a 94-case matrix covering every `variant`, `type`, `size`,
  `color` and `shape` combination plus `block` / `danger` / `disabled` /
  `loading` / icon-only / `htmlType` / custom `className`: zero class differences
  and zero attribute differences.

  - `variant` also takes `default`, `destructive`, `outline`, `secondary` and
    `ghost`. `link` is deliberately not remapped — it is already one of this
    component's own variants and already renders what shadcn's `link` renders, so
    aliasing it would have changed `variant="link"`'s resolved colour from
    `default` to `primary` for existing callers.
  - `size` also takes `xs`, `sm`, `default`, `lg` and the four `icon*` words,
    mapped onto the `small` / `middle` / `large` scale. The `icon*` sizes force
    the icon-only treatment, so the shadcn idiom of passing the icon as
    _children_ (`<Button size="icon"><Trash /></Button>`) renders square — it
    previously needed the `icon` prop with no children.
  - `Button` now emits `data-variant` and `data-size` alongside the existing
    `data-color`, matching the core primitive and `Tag`.

  **Fixes:** `asChild` threw `Slot failed to slot onto its children` on _every_
  call, with or without an icon. A Button renders two children (the icon slot and
  the caller's content) and Radix's `Slot` accepts multiple children only when
  one is marked `Slottable`; that marker was missing, so `<Button asChild>` was
  unusable. Confirmed against 8.1.0 before the fix.

  `Button` wraps `core/button` again rather than carrying an absorbed copy of its
  cva base. It pins no core variant: passing `variant={null} size={null}` makes
  cva skip those axes entirely, so the primitive contributes only its base string
  and the atom keeps every colour and size class. `lib/chassis.ts` had no
  consumers left after this and is removed — the focus/aria/disabled classes it
  held now come from the primitive, and the SSR smoke test still asserts they
  survive in the rendered markup.

## 8.1.0

### Minor Changes

- 85a90a4: Add `gap` to `Marquees`, the space between the repeated copies of a row.

  `autoFill` duplicates each row until it covers the container, and those copies
  were laid out flush against one another. Any row that spaces its own children —
  the common case, a flex row of pills — therefore rendered a visibly tighter seam
  than the rest of the track: 12px between pills inside a copy, 0px between the
  last pill of one copy and the first pill of the next, repeating at every
  boundary.

  ```tsx
  <Marquees speed={40} gap={12} items={[{ key: 0, children: row }]} />
  ```

  `gap` is a px number, defaults to `0` (the previous layout), and is available
  per-row through `ItemProps` like `speed` and `autoFill`. It is applied as
  trailing padding on every copy rather than a flex `gap` on the track, so the
  spacing is uniform at both the copy seam and the boundary between the two loop
  halves, with no special case at either end. Because `offsetWidth` is the
  border-box width, the measured copy width already includes that padding and the
  loop distance stays exact — the scroll remains seamless. Changing `gap` rewinds
  the measurement to the container width so the repeat count is recomputed instead
  of reusing a count derived from the old copy width.

- 073d189: Every floating/overlay primitive moves from `z-50` to `z-1000`, declared once as
  `OVERLAY_LAYER` in `src/lib/z-layers.ts`.

  `z-50` is shadcn's default, and it assumes you own the whole app and keep its
  chrome below 50. A published package doesn't get that assumption. Infima
  (Docusaurus) puts its navbar at `--ifm-z-index-fixed: 200` and its own overlay at
  400, so on this repo's own docs site a right-anchored `Drawer` had its top 60px —
  the entire header, meaning the title _and_ the close button — painted under the
  navbar, and the mask couldn't dim that strip. It still hit-tested fine, because
  vaul/Radix mark outside content `pointer-events: none` while a modal is open, so
  the close button was clickable but invisible. `Modal` escaped only by accident:
  it's vertically centred, so it lands below the navbar's 60px.

  Measured on the docs Drawer demo (1280×900):

  |                                 | Before                   | After                  |
  | ------------------------------- | ------------------------ | ---------------------- |
  | Overlay / content `z-index`     | `50`                     | `1000`                 |
  | Topmost element over the navbar | the navbar's own link    | `[data-slot=drawer-…]` |
  | Drawer header (y 0–78) visible  | no — navbar painted over | yes                    |
  | Navbar strip dimmed by the mask | no (`rgb(255,255,255)`)  | yes                    |

  Affected: `Modal`/`Dialog` (mask + content), `Drawer` (mask + content),
  `Popover`, `Select`'s popup, `Dropdown`'s menu, `FloatButton`, and
  `Layout.Header` when `position` is `sticky` or `fixed`.

  **They all moved together, to the same value, on purpose.** Nothing in that list
  ranks against anything else in it by z-index; relative order falls out of DOM
  order, which is what puts a `Select` popup above the `Drawer` it was opened from
  (Radix appends each portal to `body` as it opens) and a `Drawer` above
  `Layout.Header`. Giving one of them a different value would silently invert those
  pairs. Verified after the change: `Select` popup `1000`, `Popover` `1000`,
  `Dropdown` menu `1000`, all above the navbar's `200`.

  `Modal.confirm` and the imperative `Toast`/`Modal` stack roots are unchanged at
  `10000`, so an imperative confirm opened from inside a declarative `Modal` still
  lands on top — verified at `z=10000`. `Layout.Sider` stays at `z-10`: it only has
  to stay under this layer, and raising it in step would undo the fix that stopped
  it covering a sticky `Header`.

  Graded `minor` rather than `patch` because 1000 is a contract, not an
  implementation detail: the library now claims the band every major UI library
  reserves for modals (antd 1000, Bootstrap 1055, MUI 1300). A host that
  deliberately parks its own chrome between 50 and 1000 to sit above these
  components will see that inverted. Retune per call site with `className` /
  `classNames.mask` — both land after `OVERLAY_LAYER` in `cn()`, so
  `tailwind-merge` lets them win.

### Patch Changes

- eca097d: `Drawer`'s `footer` is wrapped in the footer bar again, and `classNames.footer` /
  `classNames.extra` do something again.

  `Drawer` rendered its `footer` and `extra` slots through
  `renderConditional(value, wrapper)`, which returns the value **unwrapped** when
  it is already a React element and only calls `wrapper` for strings, numbers and
  arrays. A footer is practically always an element, so the wrapper was skipped in
  the common case: `DrawerFooter` never mounted, and `classNames.footer` — a
  documented prop — silently did nothing. `extra` lost its `shrink-0` wrapper and
  `classNames.extra` the same way.

  Measured on the docs Drawer demo (`direction="right"`, `size="small"`, 1280px
  viewport, so a 384px panel):

  |                               | Before                           | After           |
  | ----------------------------- | -------------------------------- | --------------- |
  | `[data-slot="drawer-footer"]` | absent                           | present         |
  | Footer button width           | `384px` (full panel)             | `352px`         |
  | Inset from the panel edges    | `0px` / `0px`                    | `16px` / `16px` |
  | Pinned to the panel bottom    | no — sat directly under the body | yes (`mt-auto`) |

  Without the wrapper the button became a direct child of `drawer-content`, which
  is `flex flex-col`; `align-items: stretch` blew it out to the full panel width
  with no padding.

  `PageHeader`'s `extra` had the identical bug and is fixed the same way — note its
  sibling `title`/`subTitle` were already written as plain conditionals.

  Both now render as `{value != null && <Wrapper>{value}</Wrapper>}`.
  `renderConditional` itself is unchanged: the element opt-out is deliberate for
  content slots like `Card`/`Popover`/`List`'s `title`, where forcing the wrapper
  would nest a caller-supplied heading inside `<h6>`. It now carries a doc comment
  saying so, so a layout wrapper doesn't get routed through it again.

  The footer keeps its stacked full-width layout (`flex flex-col`), so a footer
  with two buttons still stacks them rather than switching to `Modal`'s
  right-aligned row. Override with `classNames.footer` — which now works.

- a4c433a: Fix `Marquees` briefly painting its track at the viewport width before the
  measurement lands.

  `width` was seeded with `'100vw'`. `useResponsiveSize` measures in a layout
  effect, so the real container width is known before the first paint, but
  `Marquees` copies it into state in a passive effect and then passes it through
  `useThrottledValue(width, 200)` — whose leading edge is spent on mount by the
  seed itself, pushing the first real value onto the trailing timer. So the seed
  is what paints for roughly the first 200ms.

  On the docs page that drew the track 1280px wide inside a 703px column: the
  whole track was visible for ~190ms, the page grew a transient horizontal
  scrollbar (`scrollWidth` 1596 vs `clientWidth` 1280), and then it snapped to the
  column width and clipped. Measured from first paint:

  |                           | Before                       | After   |
  | ------------------------- | ---------------------------- | ------- |
  | Track width, first ~190ms | `1280px` (column is `703px`) | `703px` |
  | Page horizontal overflow  | `+316px`                     | `0px`   |

  The seed is now `'100%'`, which resolves against the container to the same value
  the measurement produces (`size.width` minus the container's horizontal
  padding), so there is nothing left to snap. Verified at 420 / 768 / 1280 /
  1920px viewports: no page overflow on any frame, and the track renders at its
  final width from the first paint.

  This does not change the throttle, which is still wanted for resize; it only
  stops the pre-measurement frames from being wrong.

## 8.0.0

### Major Changes

- 198c108: Make every `Config` theme token actually do something (ui-kit#343).

  19 of `ThemeToken`'s 40 keys were inert — they type-checked, autocompleted, and
  silently did nothing. Verified by setting each one to a sentinel value against
  the built stylesheet and reading back the computed styles. The 21 survivors all
  demonstrably reach a component.

  **Removed: `btnBackground`, `btnBackgroundHover`, `btnBackgroundActive`,
  `btnBorder`, `btnForeground`.** `globals.css` declares `--btn-*` on the button
  element itself, keyed off `data-color`. An element's own declaration always
  beats an inherited one, so a value set on `Config`'s wrapper could never win —
  for any colour, including `default`. Re-theme buttons with
  `colorPrimary`/`colorDestructive` for the semantic colours, or by overriding
  `--preset-color` in CSS for the preset hues:

  ```css
  [data-slot='button'][data-color='blue'] {
    --preset-color: oklch(55% 0.2 250);
  }
  ```

  **Removed: `sidebar`, `sidebarForeground`, `sidebarPrimary`,
  `sidebarPrimaryForeground`, `sidebarAccent`, `sidebarAccentForeground`,
  `sidebarBorder`, `sidebarRing`, `chart1`–`chart5`.** No component in the library
  reads them, and the matching utilities (`bg-sidebar`, `bg-chart-1`) are never
  generated into the published stylesheet, so nothing consumed them either. The
  underlying `--sidebar-*` / `--chart-*` custom properties are still declared and
  remain overridable in plain CSS — only the inert token API is gone. They should
  return alongside an actual Sidebar/Chart component.

  **Fixed: `fontSans` and `fontMono`.** These were inert for a different reason,
  so they were repaired rather than dropped. They previously wrote
  `--font-sans`/`--font-mono`, but those are `@theme inline` entries — Tailwind
  substitutes their _value_ into each utility (`.font-mono { font-family:
var(--font-geist-mono) }`) instead of referencing them, so the override never
  applied. They now write `--ui-font-sans`/`--ui-font-mono`, which `globals.css`
  reads ahead of the app's own font variable.

  Dropping `inline` would have been the other fix, but it breaks the standard
  Next.js setup: `next/font` scopes its variable to `<body>` via a className, and
  a non-inline `@theme` resolves that variable at `:root`, where it does not
  exist. Apps that set no font token are unaffected — the app's own font variable
  is still the fallback.

  **Migration.** Code using a removed token had no effect, so deleting those keys
  changes nothing at runtime; it only clears the type error. Nothing else needs to
  move.

### Minor Changes

- 198c108: Align the shared preset colour palette with Tailwind's own colour names, and
  define it in one place instead of two (ui-kit#342).

  **The palette is now a single source of truth.** `Button` and `Tag` each
  carried their own copy of the same thirteen hex literals — 26 declarations that
  nothing kept in sync, which is why `lib/colors.ts` had a "keep this list in
  sync" comment. Both now resolve from one shared `--preset-color` block, so a
  colour word renders the same hue on either component by construction.

  **Preset names now match Tailwind's.** The values were always Tailwind's — the
  presets were the v3 hex ramp, spelled with antd's vocabulary — so four names
  said one thing and rendered another:

  | before     | rendered           | now       |
  | ---------- | ------------------ | --------- |
  | `magenta`  | Tailwind `fuchsia` | `fuchsia` |
  | `geekblue` | Tailwind `indigo`  | `indigo`  |
  | `gold`     | Tailwind `amber`   | `amber`   |

  The other nine (`blue`, `purple`, `cyan`, `green`, `pink`, `red`, `orange`,
  `yellow`, `lime`) already matched and are unchanged.

  **The old spellings still work.** `magenta`, `geekblue`, `gold` and `volcano`
  are deprecated aliases that render exactly what they always did, and will be
  removed in the next major. `volcano` has no successor: every other preset is a
  distinct hue at Tailwind's `500` step, but `volcano` is `orange-600` — the same
  hue as `orange`, one step darker — so it is a lightness variant rather than a
  hue. It keeps rendering `orange-600` until removal.

  **Colours shift very slightly.** Each preset now references the matching
  `--color-*` Tailwind theme variable rather than a hand-copied literal, which
  picks up Tailwind v4's oklch/P3 recalibration of its palette (the old literals
  were the v3 sRGB hex values). The difference is small — ΔE 0.017–0.036 in
  oklab, at or just above the just-noticeable threshold — and nine of the
  thirteen now sit slightly outside sRGB, so they render a touch more saturated
  on P3 displays. `Tag`'s `success`/`warning` and their dark-mode variants were
  already exact Tailwind values inlined by hand; they now reference the same
  variables and are byte-identical.

  Referencing theme variables does not couple the published stylesheet to the
  consuming app's palette: Tailwind keeps a referenced theme variable in the
  build output, so `dist/style.css` ships its own copy of each colour it uses.

- 6d069d8: Add `CodeEditor`, a CodeMirror 6 editing surface published at its own subpath
  (ui-kit#346).

  Extracted from live-editor's editor, which already split into a reusable
  CodeMirror surface and app-specific glue. Only the surface moved: JS/TS
  highlighting (`javascript({ jsx: true, typescript: true })`), line wrapping, the
  VSCode theme pair, the Cmd/Ctrl+S write-back, and CodeMirror's unified diff
  view.

  ```tsx
  import CodeEditor from '@jbpark/ui-kit/CodeEditor';
  
  <CodeEditor value={code} onChange={setCode} height="200px" />;
  ```

  **CodeMirror is an optional peer, and `CodeEditor` is reachable only through
  `@jbpark/ui-kit/CodeEditor`** — it is deliberately absent from the root barrel.
  An ESM re-export is eager, so exposing it there would make
  `import { Button } from '@jbpark/ui-kit'` fail to resolve for every consumer
  that never asked for an editor. Nothing changes for existing imports; using the
  new subpath means installing the peer set:

  ```bash
  pnpm add @uiw/react-codemirror @uiw/codemirror-theme-vscode \
    @codemirror/lang-javascript @codemirror/merge codemirror
  ```

  **No formatter ships with it.** Format-on-save is injected as
  `formatCode?: (code: string) => Promise<string>`, so the package carries none of
  prettier's ~9.6 MB; pass the formatter your app already owns. Cmd+S runs it,
  writes the result back with the cursor preserved, then fires `onChange`/`onSave`
  — and without `formatCode` the shortcut still fires `onSave`, unformatted. The
  write-back discards its result if the document moved while an async format was
  in flight, and skips the transaction entirely when the text is unchanged so no
  no-op undo entry is pushed. Errors surface through `onFormatError` (named around
  the DOM `onError` handler the underlying props already carry).

  `diff={{ original }}` renders `unifiedMergeView` against `original` instead of a
  plain document, for a read-only review step before persisting; `mergeControls`
  defaults to `false`.

  `theme` is `'light' | 'dark' | 'auto' | 'none' | Extension`, defaulting to
  `'auto'`, which follows the nearest `Config`'s `theme.dark` (`'system'` resolved
  against `prefers-color-scheme`) and stays light when no `Config` sets it. The
  two named options select the VSCode pair — narrowing CodeMirror's own meaning
  for `'light'`/`'dark'`, which upstream are its built-in themes — while `'none'`
  and a theme extension pass straight through. Apps that toggle the `.dark` class
  themselves instead of going through `Config` should pass `theme` explicitly.

## 7.1.0

### Minor Changes

- d4db4ca: Add a `RichTextEditor` atom, ported from `@jbpark/live-editor`'s
  Tiptap-based `richtext` binding editor. Wraps `@tiptap/react`'s
  `useEditor`/`EditorContent` with `StarterKit` and `extension-placeholder`;
  accepts `value`/`placeholder`/`className`/`onChange`, committing the
  edited HTML via `onChange` on blur and syncing external `value` changes
  back into the editor. Ships its own scoped typography for headings,
  lists, blockquotes, and code blocks in place of the `@tailwindcss/typography`
  classes the source component depended on, since this package doesn't carry
  that plugin (ui-kit#336).

  Adds an optional toolbar: `toolbar` (`true` for every built-in preset, or
  an array to pick a subset and order) and `toolbarItems` for extra custom
  buttons `{ key, icon, label?, isActive?, onClick }`, each receiving the
  live `Editor` instance. Presets cover everything `StarterKit` already
  registers plus the added `TextStyleKit` marks — `undo`, `redo`,
  `heading` (paragraph/H1-H4 via `Select`), `bold`, `italic`, `underline`,
  `strike`, `code`, `bulletList`, `orderedList`, `blockquote`, `codeBlock`,
  `horizontalRule`, `link` (a small URL popover), `fontSize`, and `color` —
  so no extension beyond `@tiptap/extension-text-style`'s `TextStyleKit`
  (`fontFamily`/`lineHeight`/`backgroundColor` disabled) was needed. New
  `classNames.toolbar` / `classNames.content` slots style the toolbar row
  and editor body independently, and the editor content now carries its
  own scoped typography for headings/lists/blockquotes/code so those nodes
  render correctly even in hosts that reset them via their own Tailwind
  preflight.

  Fixes the `fontSize`/`color` controls calling `.focus()` on every change
  while their own picker (a `Select`/`ColorPicker` `Popover`) was still
  open — moving DOM focus back to the editor mid-interaction made Radix
  read it as an outside interaction and dismiss the picker immediately,
  most visibly as the color picker closing the instant you tried to drag
  in it. Commands apply to the stored ProseMirror selection regardless of
  DOM focus, so dropping the `.focus()` call for these two presets doesn't
  lose anything.

  Restructures `rich-text-editor.tsx` into a `rich-text-editor/` folder
  (`rich-text-editor.tsx`, `toolbar.tsx`, `toolbar-button.tsx`,
  `toolbar-presets.tsx`, `content-classes.ts`, `types.ts`, `index.ts`) now
  that the toolbar preset registry has real room to grow.

## 7.0.0

### Major Changes

- 1a35841: **Breaking:** `Tag`'s `variant="default"` is removed, and every `Tag` colour now
  resolves through the same `data-color` + `--tag-*` system. Completes #320, which
  6.2.0 shipped only halfway.

  ### `variant="default"` → `variant="filled"`

  6.2.0 renamed the value but kept `'default'` as a deprecated alias. That left the
  exact asymmetry the issue was filed about — `variant="default"` was valid on
  `Tag` but not on `Button`. The alias is now gone.

  ```diff
  - <Tag variant="default">…</Tag>
  + <Tag variant="filled">…</Tag>
  ```

  `filled` is also the default, so `variant="default"` can usually just be dropped.
  This is the only source change consumers need to make.

  ### One colour path instead of two

  Before, only the 13 preset colours emitted `data-color` and read `--tag-*`; the
  semantic states (`default`/`primary`/`success`/`warning`/`danger`) carried fixed
  Tailwind classes instead. So `[data-color]` selectors and `--tag-*` overrides
  worked on some colours and silently did nothing on others.

  Now every colour goes through the same three custom properties:

  | Property     | Role                                          |
  | ------------ | --------------------------------------------- |
  | `--tag-bg`   | the hue; the border when `variant="outlined"` |
  | `--tag-fg`   | text colour (defaults to `--tag-bg`)          |
  | `--tag-tint` | the fill behind `variant="filled"`            |

  ```css
  /* now works for every colour, not just the presets */
  [data-slot='badge'][data-color='success'] {
    --tag-bg: oklch(70% 0.2 160);
  }
  ```

  `Tag` also emits `data-variant` so stylesheets can target a variant without
  re-deriving it from class names.

  **Rendered output is unchanged.** All 36 colour × variant combinations were
  screenshot-compared before and after in both light and dark mode; the images are
  byte-identical (MD5 match). The semantic states keep the exact Tailwind ramp
  values they had — `success` still reads green-500/600 with green-400 in dark
  mode, `warning` yellow-500/600 with yellow-400.

  ### What deliberately did not change

  `success` and `warning` stay on `Tag` even though `Button`'s `color` has no such
  values. A `Tag` marks state, and antd's `Tag` carries status colours its `Button`
  does not — dropping them would have made the component worse, not more aligned.
  `variant` likewise stays `filled | outlined` rather than adopting `Button`'s full
  `solid`/`dashed`/`text`/`link` set, which #320 never asked for.

## 6.2.0

### Minor Changes

- d75a89d: Unify the semantic-state axis under `status`. `Modal` and `Toast` now take a
  `status` prop (`info | success | error | warning`), matching `Result`'s
  vocabulary, instead of spelling the same axis `type`. The old `type` prop stays
  as a deprecated alias, so this is **non-breaking** — existing
  `type="error"` usage and every `Modal.*` / `Toast.*` call keep working.

  `Modal.confirm` is unchanged: `confirm` is an interaction mode (the two-button
  footer), not a status, so it stays on its own axis rather than being folded into
  `status` (ui-kit#318).

- 62c4ae7: Add a `Slider` atom. A numeric-range control built on the Radix `Slider`
  primitive (draggable + keyboard-operable), following the existing
  `Checkbox`/`Switch` shape: controlled/uncontrolled via `useControllableState`,
  with `value`/`defaultValue`/`onChange`, `min`/`max`/`step`, `disabled`, and
  `orientation`. Pass a bare `number` for a single thumb or a `[min, max]` tuple
  for a two-thumb range — `onChange` returns the same shape. Consumers no longer
  need to hand-roll `<input type="range">` (ui-kit#315).
- 11b80bd: `Space` now honours the global `componentSize` from `Config`. When `size` is
  left unset it falls back to `<Config componentSize>` before the built-in
  `middle`, matching `Button`'s resolution order — so a single
  `<Config componentSize="large">` sizes both. An explicit `size` (including
  numeric/array gaps) still wins, so this is non-breaking (ui-kit#317).
- 95b5eec: Align `Tag`'s `variant`/`color` vocabulary with `Button` (ui-kit#320), **without
  breaking existing `Tag` usage**:

  - `variant="filled"` is the new canonical spelling of what used to be
    `variant="default"`. `"default"` still works as a **deprecated alias** (renders
    identically) and will be removed in a future major.
  - `color` now also accepts `Button`'s shared preset palette (`blue`, `purple`,
    `cyan`, `green`, `magenta`, `pink`, `red`, `orange`, `yellow`, `volcano`,
    `geekblue`, `lime`, `gold`) alongside the existing named states
    (`primary`/`success`/`warning`/`danger`). Presets are backed by the same
    `data-color` custom-property system as `Button` (`--tag-*` mirrors `--btn-*`),
    so a colour word renders the same hue on either component.

  The preset list is now shared from `lib/colors` and consumed by both `Button`
  and `Tag`. Existing named-state tags render byte-identical (they keep their
  bespoke classes and never emit `data-color`), so this is additive and
  non-breaking — the vocabulary alignment ships as a minor with a deprecation
  window rather than waiting for a major.

- 157545d: Widen `Config`'s `defaultProps` beyond `button.shape`. Apps can now set
  library-wide defaults for more of the settled prop surface in one place:

  - `defaultProps.button.variant` / `defaultProps.button.color`
  - `defaultProps.tag.variant` / `defaultProps.tag.color`
  - `defaultProps.modal.maskClosable`

  Each resolves `explicit prop ?? Config default ?? built-in`, the same order
  `Button` already used for `shape` (for `Button`, a call-site `type` shorthand
  still wins over the `Config` default). Additive and non-breaking — components
  behave exactly as before when no default is set (ui-kit#319).

### Patch Changes

- e197fcc: Add the `'use client'` directive to `Space`. `Space` reads `componentSize` via
  `useConfig` (a React context hook), so it must be a client component like every
  other `Config` consumer (`Button`, `Switch`, `Modal`, `Tag`, …). Without the
  directive, importing `<Space>` into a React Server Component tree could throw at
  runtime. Non-behavioural fix — output is unchanged in existing client trees.

## 6.1.0

### Minor Changes

- 87327a8: `Button`'s `type` prop is now proper syntactic sugar for a `(color, variant)`
  pair, matching antd's spec — and is no longer deprecated.

  Previously `type` only mapped to a `variant` and left `color` untouched, so
  `type="primary"` rendered a _grey_ solid button instead of a primary-coloured
  one, and `type="link"` rendered a link-styled button in the default colour.
  Measured against antd's documented behaviour (`<Button type="primary">` ≡
  `<Button color="primary" variant="solid">`), that mapping was incomplete.

  | `type`    | now equivalent to                    | previously           |
  | --------- | ------------------------------------ | -------------------- |
  | `primary` | `color="primary" variant="solid"`    | `variant="solid"`    |
  | `default` | `color="default" variant="outlined"` | `variant="outlined"` |
  | `dashed`  | `color="default" variant="dashed"`   | `variant="dashed"`   |
  | `text`    | `color="default" variant="text"`     | `variant="text"`     |
  | `link`    | `color="primary" variant="link"`     | `variant="link"`     |

  **Visible change:** `type="primary"` and `type="link"` now pick up the primary
  colour. The other three values are unchanged. Explicit `color` and `variant`
  still win over whatever `type` maps to, so `type="primary" variant="filled"`
  keeps the primary colour but renders filled, and `danger` still overrides the
  resolved colour.

  The `@deprecated` marker added in the previous release is withdrawn: `type` and
  `variant` are not duplicates on one axis — `type` sets two axes at once, which
  is exactly why its value names overlap with `variant`'s.

### Patch Changes

- 916eef3: `Radio.Group`'s first option no longer looks misaligned in horizontal
  orientation on hosts that style prose lists.

  The `<ul>` these groups render already reset `margin`/`padding`/`list-style`
  (#253), but their `<li>` children did not. Without preflight, a host's own
  list rules still reach the items — Docusaurus/Infima ships
  `.markdown li + li { margin-top: 0.25rem }`, which gives every option but the
  first a top margin. In a horizontal (flex-row) group that pushes options 2..n
  down 4px and stretches the first item's flex line, so the first radio sits
  higher than the rest; with `optionType="button"` the first segment ends up 4px
  taller than its neighbours. Measured on this repo's own docs site: item 1 at
  `y=288.3, h=23.3` vs items 2/3 at `y=292.3, h=19.3`.

  The list items in `Radio.Group`, `Checkbox.Group`, `Menu` and `Upload` now
  carry that `m-0` reset themselves. `classNames.wrapper`/`classNames.item`
  still win, so per-item margins remain overridable.

  `Checkbox.Group` also spaces its options with `flex` + `gap` in both
  orientations instead of `space-y-2` when vertical. `space-y` works by putting
  margins _on the children_, which is exactly what the new reset clears — the
  rendered spacing (8px) is unchanged.

## 6.0.1

### Patch Changes

- d691bf0: Deprecate `Button`'s `type` prop in favour of `variant` (ui-kit#278 follow-up).

  The two props address the same axis and largely duplicate each other: 3 of the 5
  `type` values (`dashed`, `text`, `link`) are spelled identically to their
  `variant` counterparts, so `<Button type="text">` and `<Button variant="text">`
  already render the same thing. `type` only contributes the aliases
  `primary` → `solid` and `default` → `outlined`, while `variant` additionally
  offers `filled`, which `type` cannot express.

  `type` is now marked `@deprecated` with an in-editor migration table. **Nothing
  changes at runtime** — passing both still lets `variant` win, and every
  `type`/`variant` combination resolves to exactly the same variant as before.
  The default moved off the deprecated prop (`type = 'default'` on the parameter)
  onto the resolution itself (`?? 'outlined'`), so a Button with neither prop no
  longer routes through the deprecated path.

  | `type`    | use instead                                        |
  | --------- | -------------------------------------------------- |
  | `primary` | `solid`                                            |
  | `default` | `outlined` (now the default, so it can be omitted) |
  | `dashed`  | `dashed`                                           |
  | `text`    | `text`                                             |
  | `link`    | `link`                                             |

  `type` will be removed in the next major.

- 7d73934: Stop `Button` from emitting hardcoded `data-variant="default"` / `data-size="default"`
  (ui-kit#308).

  The two attributes were literals that never reflected the component's actual props:
  a Button rendered with `variant="outlined" size="large"` still emitted
  `data-variant="default" data-size="default"`. They were a leftover from the Phase 4
  absorb (ui-kit#304), which inlined `core/button.tsx`'s `data-variant={variant}` /
  `data-size={size}` while the atom happened to be passing the literal `"default"`.

  No consumer-visible behaviour change: because the values were constant, any selector
  using them matched exactly the same elements as `[data-slot='button']`, which is
  unchanged and remains the documented styling hook. `data-slot="button"` itself is
  untouched — the 20 `[data-slot='button'][data-color=…]` rules in `globals.css` that
  define the preset-color system depend on it.

  This also clears a false positive in the smell check documented in `CLAUDE.md`, which
  matched `data-variant="` on the very component it exists to police.

## 6.0.0

### Major Changes

- 27da02f: **Breaking:** remove the `./core` subpath export, making `src/core` internal
  (ui-kit#278 step ④, #294 Phase 5).

  `@jbpark/ui-kit/core` is no longer importable by consumers. The `src/core`
  primitives (shadcn-style Radix wrappers) were only ever an implementation detail
  — nothing outside `packages/ui` imported the subpath, and after the Phase 4
  absorb (#278 ③) the single-element primitives (`Button`, `Tag`) no longer even
  route through it. Keeping `./core` public only invited consumers to depend on
  internals that change without notice.

  The per-module files still ship in `dist/core/*` as private chunks. Only the
  public `./core` entry (its barrel `dist/core.mjs` + the `exports` map entry, in
  both `package.json` and `package.publish.json`, and the `tsdown` entry) is
  removed. The API-surface snapshot drops from 13 to 12 subpaths.

  Internally, the 17 components that build on core primitives now import it by
  relative path (`../../core`) instead of the `@repo/ui/core` specifier. That
  specifier resolves for `packages/ui`'s own build via the tsconfig alias, but
  apps that bundle `@repo/ui` from source (the Docusaurus `docs`/`web` apps)
  resolve it through the package `exports` map, so it fails once `./core` is no
  longer exported. A `no-restricted-imports` lint rule now enforces this, since
  the specifier otherwise passes `check-types`, `lint`, and the `@repo/ui` build
  and only fails later in the app builds. `packages/ui`'s `lint` script gained
  `--max-warnings 0` (matching `apps/web`) so the rule can actually fail CI —
  the shared config routes every rule through `eslint-plugin-only-warn`, so
  without it a violation is reported but exits 0.

## 5.4.7

### Patch Changes

- 3af4462: Absorb the `Button` and `Tag` single-element primitives (ui-kit#278 ③, #294
  Phase 4). Both atoms now render their own native element instead of wrapping
  `core/button` / `core/badge`, and the shared a11y/state chassis (focus ring,
  `aria-invalid`, flex centering) is extracted to `INTERACTIVE_CHASSIS` so the
  absorb relocates that treatment rather than dropping it. `Button` extends the
  chassis with `disabled:*`, `outline-none` and icon sizing; `Tag` does not (it is
  not disableable). `solid` now carries its `bg-primary` fill explicitly instead
  of inheriting it from the core default variant.

  Pure refactor: rendered output is byte-identical across the full Button matrix
  (6 variants × 3 sizes × 3 shapes × colors + states) and every Tag variant/color,
  verified against a pre-refactor render capture. `core/button` stays (its
  `buttonVariants` is still used by `core/calendar`); `./core` remains public.

## 5.4.6

### Patch Changes

- 4878b72: Trim the published dependency graph (#276) with no API or behaviour change:

  - **Drop the unified `radix-ui` meta-package** in favour of granular `@radix-ui/react-*` imports. The four `src/core` files that used `radix-ui` (`label`, `radio-group`, `select`, `separator`) now import from their specific packages; `@radix-ui/react-select`, `@radix-ui/react-radio-group`, and `@radix-ui/react-separator` are added as direct dependencies. This stops consumers pulling the entire Radix catalog (~22 unused primitives) for four components.
  - **Move `tailwindcss` and `postcss` to `devDependencies`.** Neither is imported at runtime — the package ships precompiled `dist/style.css` — so they no longer install for consumers.
  - **Replace `uuid` with a dependency-free monotonic counter** in `upload` and the imperative stack (`Toast`/`Modal`). These ids are internal React keys / handles, not cryptographic, so a counter is sufficient and avoids the runtime dependency (and `crypto.randomUUID`'s secure-context constraint).

  Finding 3 from the issue (gsap dual-instance) was investigated and is **not a bug** under the current `unbundle: true` build: `gsap` and `@gsap/react` both resolve the same external `gsap`, so no change was made there.

## 5.4.5

### Patch Changes

- 48d4383: Fix the `exports` map drift between `package.json` and `package.publish.json`. The published manifest exposed a `./enums` subpath that resolved to `./dist/enums.mjs` — a file that is never built (there is no `enums` entry in `tsdown.config.ts` and no `enums` source), so importing `@jbpark/ui-kit/enums` always failed. Meanwhile `./providers` — which _is_ built (`dist/providers.mjs`) and is exported in the dev manifest — was missing from the published manifest, leaving it unreachable for published consumers. Drop the dead `./enums` subpath and add the missing `./providers` subpath so the published surface matches what is actually built.

## 5.4.4

### Patch Changes

- d10bd91: Normalize the library's own components in hosts without Tailwind preflight (e.g. Docusaurus). Since the package intentionally ships no global preflight, bare interactive/form elements kept the host's UA defaults — a `<button>` rendered with a 2px `outset` border, native `appearance`, and the UA button font (Arial) instead of the page font. A self-scoped normalize in `@layer base`, limited to the `[data-slot]` subtree, restores just the needed preflight bits (box-sizing, border width/style, appearance, font/color inheritance) without touching the host's own elements.

## 5.4.3

### Patch Changes

- 1285042: Fix dark mode not activating in `[data-theme='dark']` hosts (Docusaurus/Infima). The dark theme tokens and the `dark:` variant were gated only on the `.dark` class, so consumers that toggle dark mode via `html[data-theme='dark']` never applied them — primary/token-driven buttons and other components rendered with light values on a dark page. The `dark` custom variant and the dark token block now also match `[data-theme='dark']`, while keeping the existing `.dark` convention.

## 5.4.2

### Patch Changes

- 06b8e13: Fix FieldSet/FieldLegend/FieldError's error list rendering with UA default border/margin/padding (a UA groove border around FieldSet, extra padding on the legend and error list) in non-Tailwind hosts — a spot #254 missed when it restored the preflight reset removed in #252.

## 5.4.1

### Patch Changes

- 4956b80: Fixed a regression from #252 (dropping global preflight): Checkbox.Group, Radio.Group, Upload's file list, Menu (and its submenu), and Typography.Title/Paragraph had no `list-style`/`margin`/`padding` reset of their own — they'd only ever gotten it for free from preflight. In a non-Tailwind host, they now render correctly again instead of picking up UA-default indentation and block margins.

## 5.4.0

### Minor Changes

- a880521: Stop shipping Tailwind's global preflight (and the global `body {}` rule) in `@repo/ui/style.css`.

  `@import 'tailwindcss'` pulled in preflight — a document-wide reset (`*, ::before, ::after { margin: 0; box-sizing: border-box; border: 0 }` plus bare-tag resets on headings, lists, buttons, etc.). Because the library ships this compiled into `style.css`, importing the package flattened the spacing/typography of any host page (e.g. a Docusaurus/Infima docs site) — a leak, not the library's job. The `body { background/color }` rule leaked similarly, painting the host's `<body>`.

  **What changed**

  - `style.css` now imports only Tailwind's `theme` and `utilities` layers (no `preflight`).
  - The `@layer base` now contains only the border/outline **color** defaults (`* { border-color; outline-color }`), which restore the design tokens for bare `border`/`outline` utilities. This is color-only, sits in the low-priority `base` layer, and never affects layout.

  **Consumer impact / migration**

  - Apps that run their own Tailwind (import `tailwindcss` themselves) are unaffected — they already provide preflight.
  - Consumers that relied on `@repo/ui/style.css` alone for a CSS reset should add their own preflight (`@import 'tailwindcss'`, or `tailwindcss/preflight.css`) and set their own `body` colors. This repo's Storybook (`apps/docs`) and `apps/web` were updated accordingly.

### Patch Changes

- 12d3962: Fix `Modal`/`Toast`'s shared imperative stack renderer to use `useSyncExternalStore` instead of an effect-registered `forceUpdate`. Previously, updates pushed between a container's first render and its effect mount (a real gap, since the imperative API is called outside the React render cycle) could be silently dropped, and reading the external `stack` array directly in the render body risked tearing under concurrent rendering. Also fixed a related bug where `render()` mutated `state.stack` in place via `.push()`, which would have defeated `useSyncExternalStore`'s reference-equality change detection — pushes now produce a new array.
- 83b3006: Replace `Marquees`' manual ref-merge (`containerRef.current = node; responsiveRef(node);`) with `useMergedRef`, matching the pattern used elsewhere (#185). Fixes the per-render new-function-identity churn that caused `useResponsiveSize`'s callback ref to detach/reattach on every render.
- 05a2b1e: Extract `Marquees`' and `Item`'s duplicated pause-on-hover state/handlers into a shared `usePauseOnHover` hook, and add `onFocus`/`onBlur` alongside `onMouseEnter`/`onMouseLeave` so keyboard-focused users can also pause the marquee — previously only mouse hover could pause it, leaving keyboard users with no way to stop a marquee containing links or buttons.
- 35040fc: Replace the deprecated `useThrottle` alias with `useThrottledValue` in `Marquees`. No behavior change — internal cleanup ahead of `@jbpark/use-hooks` removing the alias in a future major version.
- 4b8333c: Fix Switch label text contrast against its track background. The label color is now conditional on checked state (`text-primary-foreground` when checked, `text-foreground` when unchecked) instead of a hardcoded `text-white`, which was unreadable against the light track color used in dark theme.

## 5.3.0

### Minor Changes

- fc5318f: Update dependencies to latest versions.

## 5.2.0

### Minor Changes

- b33322e: Radio and checkbox components now support keyboard navigation with Enter and space keys.

## 5.1.0

### Minor Changes

- 0934544: Components now support internationalization with locale-aware text and aria-labels.
- 0e98d57: Imperative stack components now inherit theme and locale from the root Config, allowing for consistent styling and behavior across the app.
- e088884: A sider component now correctly handles nested layouts and sider components without intervening layouts.
- f05e281: Added support for responsive grid layout with mobile-first cascade, allowing for dynamic column and offset values based on breakpoint tiers.

## 5.0.0

### Major Changes

- 774442c: **Breaking:** `ThemeConfig.dark` is now `'light' | 'dark' | 'system'` instead of `boolean`. Migration: `dark: true` → `dark: 'dark'`, `dark: false` → `dark: 'light'`. Passing the old boolean silently resolves to "not dark" instead of erroring, so this needs a manual update, not just a type-check catch.
  - `'system'` follows `prefers-color-scheme` live via `useSyncExternalStore`
  - Unlike the old boolean, an explicit `'light'`/`'dark'` on a nested `Config` now also correctly opts out of an ancestor `Config`'s dark mode (previously impossible, since shallow theme merging couldn't distinguish "child didn't set dark" from "child wants it off")

  Also in this release:
  - `useConfig().isConfigured` distinguishes "no `Config` ancestor" from "wrapped in a `Config`, even one with no props set"
  - `ThemeToken` gains `--btn-*`/`--sidebar-*`/`--chart-*`/`--font-*` mappings

### Minor Changes

- 9bec162: Buttons now respect the global component size configuration.
- 3a8a383: Dark mode theme tokens can now be overridden on a per-key basis, allowing for more fine-grained control over dark mode styling.
- 809f220: Added support for per-component default props, allowing components to customize their default behavior.
- d4310c9: Added support for right-to-left (RTL) layouts, allowing components to automatically adapt to RTL direction.
- 07e183f: You can now pass a style object to the Config component.

## 4.1.0

### Minor Changes

- 879ba7b: All portal-based primitives (Dialog, Drawer, Popover, Select) now inherit their container from the nearest Config, allowing them to be themed and dark-mode aware.

### Patch Changes

- 8e6e350: Internal refactor: `src/providers/Config/` renamed to `src/providers/config/` (kebab-case, matching every other directory under `src`), with its implementation moved from `index.tsx` into `config.tsx` so `index.ts` is a pure re-export barrel. No public API or behavior change — `Config`/`useConfig`/`DEFAULT_LOCALE` and their exported types are unaffected.

## 4.0.0

### Major Changes

- 7dd9da6: **Breaking:** `packages/ui`'s `peerDependencies` now require `react`/`react-dom` `^19.0.0` (React 18 support dropped). This is needed so `Layout`/`Header`/`Content`/`Footer`/`Sider` can forward `ref` to their root DOM element via React 19's automatic ref-as-prop (no `forwardRef` needed) — under React 18, a plain function component silently drops `ref` without `forwardRef`, so supporting both would have meant either shipping broken ref support on React 18 or wrapping every component in `forwardRef`.

  Also in this release:
  - `Sider`'s collapse trigger now has `aria-expanded`/`aria-controls` for assistive tech
  - `Header` gains a `position?: 'sticky' | 'static' | 'fixed'` prop (defaults to the previous `sticky` behavior)
  - `templates/index.ts` now re-exports `LayoutProps`/`ContentProps`/`FooterProps`/`HeaderProps`/`SiderProps`

### Minor Changes

- 5595db9: All UI components now support localization with internationalized labels for accessibility and user experience.
- 7bbf8d3: Use the reusable Container component to standardize the mx-auto max-w-7xl px-4 wrapper for app content.
- 7efd0ec: Add support for rendering a Content component as a child element, allowing for nested layouts and improved accessibility.
- 91dec7d: Add a reusable Empty component for displaying placeholder content when no data is available.
- f912e4a: Add grid layout components, including Row and Col, for building responsive UI templates.
- 69cf10f: Add a reusable PageHeader component for displaying title, subtitle, and extra content with a back button.
- 6219b09: Add a Result component for full-page success/failure/404/403 state screens.
- 51e0dde: Add support for responsive sider component with customizable breakpoint.
- 4c7f653: Add support for placing a sider on the right side of the layout.
- 83c519c: Add ARIA attributes to list items and toast notifications for improved accessibility.
- 52aa0e9: Create a reusable imperative stack component for rendering and destroying container-scoped React roots, used by Modal and Toast components.
- 2d033c4: Add a controlled state to the Sider component, allowing users to customize the collapse behavior with the onCollapse prop.

## 3.8.0

### Minor Changes

- 3b8fcef: Add a new feature to check for dynamically-constructed class strings in cn() calls, and warn when duplicate option values are found in Radio.Group and Checkbox.Group components.
- 92f2db3: New backward-compatible features and exports have been added to the UI component library.

### Patch Changes

- e32b2cb: **Migration note for 3.4.0:** `Button`'s `htmlType` now defaults to `'button'` instead of the browser's native default of `'submit'`. This was shipped in 3.4.0 without a migration note — if your `<Button>` was relying on the old implicit-submit behavior inside a `<form>` (i.e. you never passed `type`/`onClick` and expected clicking it to submit the form), add `htmlType="submit"` explicitly to restore that behavior.

## 3.7.0

### Minor Changes

- 55cd85c: Upload component now generates unique IDs for uploaded files to prevent key collisions when removing files.

### Patch Changes

- 8ec0f37: Fixed four Layout bugs: `Sider` wrapped in a Fragment or a custom component is now detected so the layout switches to a row correctly, `Header` now has a default background so scrolled content no longer shows through it, `Sider`'s z-index no longer outranks a sticky `Header`, and `Sider`'s `trigger={null}` now actually hides the built-in trigger icon.
- 8ec0f37: `Config`'s wrapper element now uses `display: contents` so it no longer breaks flex/grid layouts or height chains in the wrapped subtree, and its theme memoization is now keyed off the serialized theme value instead of object identity, fixing unnecessary re-renders of every `useConfig()` consumer whenever an ancestor re-rendered.

## 3.6.0

### Minor Changes

- fcec8af: Added support for multiple mask-less overlays opening at once, improved accessibility for modals and toasts, and fixed issues with list rendering and swiper slide detection.
- 01f6f9c: Added support for customizing the appearance of skeleton elements with the `classNames` prop.

## 3.5.0

### Minor Changes

- 9b629da: Update @jbpark/use-hooks to version 3.0.0 and rename `isIntersecting` to `isIntersecting` in the `useIntersectionObserver` hook.

### Patch Changes

- d7fab2d: Adopt more `@jbpark/use-hooks` 3.0.0 hooks: `useMergedRef` (BackTop/Search), `useFileDrop` + `useControllableState` (Upload), `useTimeout` (Toast — fixes a stale-closure bug in the auto-dismiss timer), `useEventListener` (Marquee Item). Also removes the unused `react-use` dependency.

## 3.4.0

### Minor Changes

- 9f357fb: Color picker and date picker components now support a disabled state, preventing user interaction and visual changes to indicate the component is not interactive.
- 27e0a38: The BackTop component now correctly tracks and scrolls the window that renders it, even when portaled into an iframe.
- d4cb7aa: Update @jbpark/use-hooks to version 2.11.0.
- dbac99b: Updated checkbox, radio, and switch components to use useControllableState for controlled and uncontrolled state management.
- 04d4848: Add support for antd-style visual presets and native button types to the Button component.
- 0137c09: Add support for option groups to checkbox and radio components, enabling users to group related options together.
- dcb6851: The DatePicker component now supports a controlled open state, allowing users to customize the display of the date picker.
- 4dbba22: Add native form field names to checkboxes and radios, enabling participation in FormData when set.
- 66d42a6: Add support for disabled state to checkbox and radio components, and color picker and select components.
- a6c9944: Add support for ref to the Input component.
- 97682bb: RadioGroup components now support rendering Button elements as radio buttons, enabling real radio semantics and improved accessibility.
- e31008d: Skeleton and Spin components now support custom class names and styles.

### Patch Changes

- c49a0a1: Fix internal event handling in Checkbox and Radio components to trigger state changes directly without relying on DOM element IDs.

## 3.3.0

### Minor Changes

- 4687e9e: Add a new Toast organism component with a shadcn/sonner-style notification card, using ui-kit's existing imperative stack+portal mechanism (matching Modal's pattern). Exposes `Toast.info()`, `.success()`, `.error()`, and `.warning()` trigger functions plus a controlled `<Toast>` component.

## 3.2.1

### Patch Changes

- 061c902: Fix Drawer close button not working: it was rendered via `renderConditional`, which short-circuits on already-valid React elements and skipped the `onClick={onClose}` wrapper, leaving a click handler-less icon.

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 3.2.0

### Minor Changes

- e0870f5: Refactor DatePicker and Upload components to use the new Button component, enhancing consistency across the UI.
- 60d8744: Update calendar component to use parentheses for CSS custom properties, improving consistency in styling.

### Patch Changes

- e0870f5: Fix `Upload` and `DatePicker` to compose the existing `Button` atom instead of a raw `<button>`/`buttonVariants` from `src/core`. No public API changes.
- 60d8744: Fix `Calendar`/`DatePicker` rendering squished — `--cell-size` references used square-bracket arbitrary values (`h-[--cell-size]`) which compile without `var()` in this repo's Tailwind v4 setup, producing invalid CSS. Switched to the parenthesis syntax (`h-(--cell-size)`) already used elsewhere in the codebase (e.g. `atoms/button.tsx`).

## 3.1.0

### Minor Changes

- b90770b: Add DatePicker and Upload components to the library, providing users with new options for date selection and file uploads.
- b90770b: Add `Upload` (molecule) and `DatePicker` (atom) components.
  - `Upload`: multi-file drag-and-drop upload with a file list (thumbnail preview + remove), using `@jbpark/use-hooks`'s `useFileToDataUrl` to convert selected files to data URLs
  - `DatePicker`: a `Popover` + `Calendar` composition (shadcn's `react-day-picker`-based `Calendar` core primitive, newly added under `src/core/calendar.tsx`) for single-date selection
  - Add `react-day-picker` and `date-fns` dependencies for the new `Calendar` core primitive

### Patch Changes

- 97f27c1: Switch `List` and `FloatButton.BackTop` to use `@jbpark/use-hooks` instead of `@uidotdev/usehooks` internally (removes the `@uidotdev/usehooks` dependency). No public API or behavior changes.

## 3.0.0

### Major Changes

- 5738070: **BREAKING**: `Swiper` no longer bundles or activates any Swiper feature module. `Autoplay`, `EffectCards`, `Navigation` and `Scrollbar` (and their stylesheets) used to be imported statically and always enabled, which meant every carousel autoplayed by default via `initialOptions`. The component now ships only `swiper/css` and exposes a new `modules` prop (default `[]`) — import the modules you need from `swiper/modules` along with `swiper/css/<module>` and pass them explicitly, otherwise `autoplay` / `navigation` / `scrollbar` / `effect` options are inert. See `packages/ui/src/components/organisms/swiper/README.md` for the migration guide.

  Other changes in this release:
  - `RadioGroup` now owns a single shared Radix radiogroup root instead of wrapping each option in its own, so arrow keys move focus between options. Standalone `Radio`, the `icons` variant and `optionType="button"` groups are unaffected. `Radio` also accepts an optional `id` prop.
  - `Button` no longer calls `preventDefault()` on `mousedown`, restoring native focus-on-click behaviour (buttons now keep focus after a mouse click).
  - `Drawer` reference-counts `document.body.style.pointerEvents` so concurrent mask-less drawers no longer restore a stale value.
  - `List` documents the `scroll.next()` contract: callers must reset `loading` to `false` when a fetch settles, including on failure.

## 2.12.0

### Minor Changes

- 15d7508: Add new props to several components for improved customization and accessibility, including role attributes and keyboard interactions for checkboxes and radios.
- 7fec05c: Remove the unused `enums` subpath export (`TEXT_LEVELS`), which was not referenced by any component internally.

## 2.11.3

### Patch Changes

- f9b81ae: Fix Layout's Footer rendering mid-page instead of after the content when Content is taller than the viewport.
- cc22483: Fix several component bugs found in a follow-up audit: Marquees now measures against its own container instead of `document.body`, Skeleton no longer throws when `loading={false}` with no children, and Checkbox/Radio no longer generate colliding DOM ids when separate instances share the same option value.

## 2.11.2

### Minor Changes

- Add aria-label to BackTop component
- Add role and aria-label to Skeleton component
- Add target and rel props to Link component
- Add context for nested Layout

### Patch Changes

- Update FloatButton styles to remove unnecessary class
- Refactor Search component to manage uncontrolled state
- Simplify Text component className logic
- Update Layout component to handle nested contexts

## 2.11.1

### Minor Changes

- Add aria-label to BackTop component

### Patch Changes

- Remove background color from FloatButton component

## 2.11.0

### Minor Changes

- Add sideEffects configuration for CSS files
- Implement responsive typography scaling for title component

## 2.10.0

### Minor Changes

- Add role attribute to list item component
- Add titleLevel prop to List component
- Add itemKey prop to List component

### Patch Changes

- Change title rendering to use Title component
- Change list rendering to use role attribute

## 2.9.7

### Patch Changes

- Bump version to 2.9.6

## 2.9.6

### Patch Changes

- Version bump only, no code changes. Skips 2.9.0-2.9.5: those version numbers are already published on npm and can't be reused, so this release picks up the next clean number.

## 2.9.0

### Minor Changes

- Add Tag component to documentation
- Add default export paths for Button, Tag, Card, Space, and Layout components

## 2.8.0

### Patch Changes

- Change Typography component path
- Change Menu component path
- Change Reveals component path
- Remove Checkbox.Group
- Change Checkbox.Group path
- Change ColorPicker component path
- Change FloatButton.BackTop component path
- Remove Typography component

## 2.7.0

### Minor Changes

- Add gsap dependency
- Add extra prop to Drawer component
- Add size prop to Drawer component

### Patch Changes

- Improve Drawer component's size style handling

## 2.6.0

### Minor Changes

- Add Splitter component
- Add AGENTS.md documentation
- Add react-resizable-panels dependency

### Patch Changes

- Change Content component from div to main

## 2.5.0

### Minor Changes

- Add `ConfigProvider` export (supports nested theme token overrides and dark mode configuration)

### Patch Changes

- Update Button, Switch, and shared theme styles to reflect provider-based theme values
- Add Storybook stories covering token overrides, dark mode, and nested provider usage

## 2.4.0

### Minor Changes

- Add `optionType` (`'default' | 'button'`), `buttonStyle`, `size`, `disabled` props to `Radio.Group` (button-style radio rendering)
- Add `type` (`'primary' | 'default' | 'dashed' | 'text' | 'link'`), `shape` (`'default' | 'circle' | 'round'`) props to `Button`
- Add `size` (`'small' | 'medium'`) prop to `Switch`
- Add `checkedChildren`, `unCheckedChildren` props to `Switch` (animated label rendering)
- Expose `children` slot on core `Switch` primitive

### Patch Changes

- Change `Radio.Group` default orientation from `'vertical'` to `'horizontal'`
- Change `Button` to derive `variant` from `type` via the internal `typeToVariant` mapping when `variant` is not specified
- Move `OptionValue` type to the `Group` module, re-export from both `Radio` and `Checkbox`
- Apply `iconClasses`-based SVG sizing utility to icon-only `Button` size handling

## 2.3.4

### Patch Changes

- Clean up build pipeline: switch to tsdown config, adjust CSS output naming, update TS build settings

## 2.3.3

### Patch Changes

- Fix core export destructuring error in field component

## 2.3.2

### Patch Changes

- Support both namespace and direct import styles for core primitives

## 2.3.1

### Minor Changes

- Expose core primitives via package exports

## 2.3.0

### Minor Changes

- Add new components

### Patch Changes

- Improve component API

## 2.2.2

### Patch Changes

- Clean up versioning (no functional changes)

## 2.2.1

### Patch Changes

- Clamp Progress value to the 0–100 range for rendering stability

## 2.2.0

### Minor Changes

- Add Radio, Select, ColorPicker components

### Patch Changes

- Improve Popover, Progress, Switch, Textarea styles and options

## 2.1.0

### Minor Changes

- Add Popover placement option

### Patch Changes

- Refactor component architecture to a centralized core export structure
- Improve conditional rendering pattern in Card, Drawer
- Change Button, Checkbox, Input, Progress, Skeleton, Switch to use the new core import structure

## 2.0.1

### Patch Changes

- Clean up versioning

## 2.0.0

### Major Changes

- **(Breaking change)** Improve `Button` variant and color handling

## 1.1.7

### Patch Changes

- Improve Marquees width handling and responsiveness

## 1.1.6

### Minor Changes

- Add `Input` component export

## 1.1.5

### Patch Changes

- Remove unused external dependency from tsdown config

## 1.1.4

### Patch Changes

- Update README language links

## 1.1.3

### Patch Changes

- Restrict CI to main branch only

## 1.1.2

### Patch Changes

- Update publish workflow and scripts

## 1.1.1

### Patch Changes

- Clean up changesets used for versioning

## 1.1.0

### Minor Changes

- Add `Card`, `Label` components

### Patch Changes

- Improve `Button`, `Checkbox`

## 1.0.1

### Patch Changes

- Update build configuration, improve deploy script error handling
- Fix `.gitignore` rules
