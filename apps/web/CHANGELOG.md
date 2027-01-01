# web

## 1.5.21

### Patch Changes

- Updated dependencies [15a9da2]
- Updated dependencies [630c458]
- Updated dependencies [3f78c4d]
  - @repo/ui@11.4.0

## 1.5.20

### Patch Changes

- Updated dependencies [ef5409b]
- Updated dependencies [7afa021]
- Updated dependencies [5838070]
  - @repo/ui@11.3.0

## 1.5.19

### Patch Changes

- Updated dependencies [96a13a6]
  - @repo/ui@11.2.0

## 1.5.18

### Patch Changes

- Updated dependencies [8d754f1]
- Updated dependencies [752d440]
- Updated dependencies [8ff9587]
  - @repo/ui@11.1.0

## 1.5.17

### Patch Changes

- Updated dependencies [6baa903]
- Updated dependencies [9766851]
- Updated dependencies [bc1146b]
- Updated dependencies [b5d3d02]
  - @repo/ui@11.0.0

## 1.5.16

### Patch Changes

- Updated dependencies [044a34a]
- Updated dependencies [1005baa]
- Updated dependencies [6f60f0e]
- Updated dependencies [50da1c3]
- Updated dependencies [fd16ee4]
- Updated dependencies [1c42fcc]
  - @repo/ui@10.8.0

## 1.5.15

### Patch Changes

- Updated dependencies [2d6b884]
- Updated dependencies [0f316e9]
- Updated dependencies [7f2abd4]
- Updated dependencies [d990954]
- Updated dependencies [e3cb18a]
- Updated dependencies [04c1097]
- Updated dependencies [9b6b437]
- Updated dependencies [9be1278]
- Updated dependencies [b647f21]
- Updated dependencies [2d41090]
- Updated dependencies [d6bcb71]
- Updated dependencies [c32ac9c]
- Updated dependencies [fee862a]
- Updated dependencies [a593f3c]
- Updated dependencies [8847269]
- Updated dependencies [c1361d8]
  - @repo/ui@10.7.0

## 1.5.14

### Patch Changes

- Updated dependencies [e00af69]
- Updated dependencies [3f64b92]
- Updated dependencies [95e5925]
  - @repo/ui@10.6.0

## 1.5.13

### Patch Changes

- Updated dependencies [654aada]
- Updated dependencies [bb13e3b]
- Updated dependencies [ffd8fec]
  - @repo/ui@10.5.0

## 1.5.12

### Patch Changes

- Updated dependencies [b508943]
- Updated dependencies [1dacd91]
- Updated dependencies [06dc9c7]
- Updated dependencies [38849d6]
- Updated dependencies [2a5d580]
- Updated dependencies [72c857c]
- Updated dependencies [a342993]
  - @repo/ui@10.4.0

## 1.5.11

### Patch Changes

- Updated dependencies [a22ee53]
- Updated dependencies [d85f8f9]
- Updated dependencies [a22ee53]
- Updated dependencies [49d0074]
- Updated dependencies [4fb2f9f]
- Updated dependencies [a22ee53]
- Updated dependencies [7d2d08a]
- Updated dependencies [304a023]
- Updated dependencies [a3f7551]
- Updated dependencies [04beb35]
- Updated dependencies [607ca78]
- Updated dependencies [a22ee53]
- Updated dependencies [fe40567]
- Updated dependencies [deed5e7]
- Updated dependencies [ded9523]
- Updated dependencies [8ecae5f]
- Updated dependencies [9f5c26e]
- Updated dependencies [7be0a75]
- Updated dependencies [019993e]
- Updated dependencies [858c5fd]
- Updated dependencies [3fce945]
- Updated dependencies [9188de5]
- Updated dependencies [f1b4df4]
- Updated dependencies [0356f72]
- Updated dependencies [1ac0bc0]
- Updated dependencies [40fe6ac]
- Updated dependencies [cf80167]
- Updated dependencies [019993e]
- Updated dependencies [d129987]
  - @repo/ui@10.3.0

## 1.5.10

### Patch Changes

- Updated dependencies [186ec05]
- Updated dependencies [0ad5e32]
- Updated dependencies [fa0cf07]
- Updated dependencies [c48f74b]
- Updated dependencies [e88c848]
  - @repo/ui@10.2.0

## 1.5.9

### Patch Changes

- Updated dependencies [638d0d2]
- Updated dependencies [fa133a2]
- Updated dependencies [e38cd18]
- Updated dependencies [a48ec49]
- Updated dependencies [f19fda3]
- Updated dependencies [91b598a]
- Updated dependencies [b7a4b20]
- Updated dependencies [d885357]
- Updated dependencies [97aa7fa]
- Updated dependencies [7bcd44a]
- Updated dependencies [28749ee]
- Updated dependencies [6b05eff]
- Updated dependencies [c7507b7]
  - @repo/ui@10.1.0

## 1.5.8

### Patch Changes

- Updated dependencies [6694e68]
  - @repo/ui@10.0.2

## 1.5.7

### Patch Changes

- 3f4301b: Stop the docs demos from overflowing narrow viewports

  Seven demo pages pushed the whole page sideways on a phone, found by
  rendering all 39 pages at 390 / 360 / 320 / 280px and measuring
  horizontal overflow: `collapse` (`w-100`, 400px inside a 358px column),
  `rich-text-editor` (`w-96`), `skeleton` (`w-80` card), `upload`
  (`w-80`), `slider` (`w-72`), plus `modal` and `toast`, whose `Space`
  rows never wrapped.

  Each fixed width is now `w-full` with a `max-w-*` cap, so desktop
  rendering is unchanged while narrow viewports shrink. The
  `Skeleton.Node` wrapper takes `w-64 max-w-full` instead — it sits inside
  a horizontal `Space`, where `w-full` would make it a flex item that
  shrinks to a sliver — and the `modal`/`toast` demos gain `wrap`, which
  the `skeleton` demo already had.

- Updated dependencies [3f4301b]
  - @repo/ui@10.0.1

## 1.5.6

### Patch Changes

- e9a90ad: Fix dark mode background mismatch by aligning Infima's background color with ui‑kit theme, ensuring consistent page background in dark mode.
- ddae7ba: Remove the `DemoTheme` wrapper from the docs site. It toggled ui-kit's `.dark` class on `<html>`, which never took effect — Docusaurus owns that attribute through react-helmet-async and rewrites it on every route change. Dark mode was already driven entirely by Docusaurus' own `data-theme` attribute, which ui-kit's selectors accept, so rendering is unchanged.
- c6565ba: Dark mode now correctly applies background and text colors across the site, matching sibling Docusaurus sites.
- Updated dependencies [88a839a]
- Updated dependencies [57e69ca]
- Updated dependencies [57f98b1]
- Updated dependencies [ddae7ba]
- Updated dependencies [266e7d9]
- Updated dependencies [e29aca7]
- Updated dependencies [11957a9]
- Updated dependencies [baf2bc3]
- Updated dependencies [65772e7]
- Updated dependencies [ed5fba5]
- Updated dependencies [e931c77]
- Updated dependencies [6e02fb3]
- Updated dependencies [8b4cd6f]
- Updated dependencies [ae31de5]
- Updated dependencies [f6d759b]
- Updated dependencies [90f6f78]
- Updated dependencies [46c1a1b]
  - @repo/ui@10.0.0

## 1.5.5

### Patch Changes

- Updated dependencies [bb7cb6d]
- Updated dependencies [390cf0d]
  - @repo/ui@9.1.1

## 1.5.4

### Patch Changes

- Updated dependencies [3fe67b5]
  - @repo/ui@9.1.0

## 1.5.3

### Patch Changes

- Updated dependencies [4544429]
- Updated dependencies [ba7d678]
- Updated dependencies [4544429]
  - @repo/ui@9.0.0

## 1.5.2

### Patch Changes

- Updated dependencies [eca097d]
- Updated dependencies [a4c433a]
- Updated dependencies [85a90a4]
- Updated dependencies [073d189]
  - @repo/ui@8.1.0

## 1.5.1

### Patch Changes

- 038e551: Add `check-orphaned-docs`, which fails when a docs page and `sidebars.ts`
  disagree in either direction — a page with no sidebar entry (orphan), or a
  sidebar entry with no page (dangling).

  The sidebar is fully manual and Docusaurus does not warn about documents no
  sidebar references, so an orphaned page still builds and is served while
  appearing in no navigation. That is how the CodeEditor page stayed reachable
  only by URL from ui-kit#347 until ui-kit#352 caught it by hand. Verified the
  check against that commit: it reports `components/atoms/code-editor` and exits
  non-zero.

  Wired into CI as its own step and runnable locally with
  `pnpm --filter web check-orphaned-docs`.

## 1.5.0

### Minor Changes

- 36c11f3: List the CodeEditor docs page in the sidebar under Data Entry. The page has
  existed since the component landed, but no sidebar referenced it, so it was
  reachable only by typing its URL.

## 1.4.10

### Patch Changes

- Updated dependencies [198c108]
- Updated dependencies [198c108]
- Updated dependencies [6d069d8]
  - @repo/ui@8.0.0

## 1.4.9

### Patch Changes

- Updated dependencies [d4db4ca]
  - @repo/ui@7.1.0

## 1.4.8

### Patch Changes

- Updated dependencies [1a35841]
  - @repo/ui@7.0.0

## 1.4.7

### Patch Changes

- Updated dependencies [d75a89d]
- Updated dependencies [62c4ae7]
- Updated dependencies [11b80bd]
- Updated dependencies [e197fcc]
- Updated dependencies [95b5eec]
- Updated dependencies [157545d]
  - @repo/ui@6.2.0

## 1.4.6

### Patch Changes

- Updated dependencies [87327a8]
- Updated dependencies [916eef3]
  - @repo/ui@6.1.0

## 1.4.5

### Patch Changes

- Updated dependencies [d691bf0]
- Updated dependencies [7d73934]
  - @repo/ui@6.0.1

## 1.4.4

### Patch Changes

- Updated dependencies [27da02f]
  - @repo/ui@6.0.0

## 1.4.3

### Patch Changes

- Updated dependencies [3af4462]
  - @repo/ui@5.4.7

## 1.4.2

### Patch Changes

- Updated dependencies [4878b72]
  - @repo/ui@5.4.6

## 1.4.1

### Patch Changes

- Updated dependencies [48d4383]
  - @repo/ui@5.4.5

## 1.4.0

### Minor Changes

- 1a7c099: Add a new Container component for centering page content at a capped width with consistent responsive gutters, and update the documentation and demo to reflect this addition.
- 8c55214: Add a new 'Empty' component for displaying the 'loaded, but there's nothing here' state, and include it in the documentation and demo.
- f07b2a6: Add a 24-column responsive grid component, built from Row and Col, with mobile-first spans and per-breakpoint overrides.
- 902911c: Add a new Layout component with customizable header, sider, content, and footer sections, allowing for flexible page composition and styling.
- 5abde1a: Add a new PageHeader component with customizable title, subtitle, back button, and extra action area, along with a demo and documentation.
- 145f77d: Add a full-page state screen for the outcome of an operation — success, failure, or a `404` / `403` / `500` page.

## 1.3.0

### Minor Changes

- 13ee60a: Add a controlled panel that slides in from any edge, the Drawer component, with various customization options and a demo.
- 1bd1741: Add a new List component for rendering titled, accessible collections with infinite scroll support.
- f00ccc6: Add a new Modal component with controlled and imperative usage, including a demo and documentation.
- be699ff: Add a Swiper component for rendering touch-friendly carousels from a data array.
- b5e84ce: Add Toast component for imperative, non-blocking notifications with customizable options and API.

## 1.2.0

### Minor Changes

- 1f910c4: New UI components, including Card, Collapse, and Space, have been added to the library, providing users with a set of reusable and customizable UI elements to enhance their application's user interface.
- fafc621: Add a new Dropdown component with hover and click triggers, and a demo page showcasing its usage.
- a62ea91: Add Marquees component for scrolling content and demo page to showcase its usage.
- c20776a: Add a new Menu component with a navigation menu driven by an items array, and update the dropdown documentation to link to the new Menu page.
- a2d6b2b: Add a new Reveals component for animating children into view as they enter the viewport, with customizable effects and staggering.
- 42af265: Add a Splitter component for splitting areas into resizable panels with a draggable handle between each one.
- 862db63: Add a new Upload component with a click-or-drag dropzone that reads selected files into data URLs and renders a removable list, with image previews.

## 1.1.1

### Patch Changes

- Updated dependencies [d10bd91]
  - @repo/ui@5.4.4

## 1.1.0

### Minor Changes

- 40153d3: Add docs pages for 8 more atoms: Progress, Spin, Select, Date Picker, Float Button, Color Picker, Typography, and Switch.
- 561b31e: Add docs pages for the last 6 atoms: Skeleton, Input, Button, Popover, Checkbox, and Radio — finishing every atom. Also regroup the docs sidebar by function (General/Data Entry/Data Display/Feedback/Navigation) instead of atomic-design tier.
- ee7e661: Add a docs/ section (was disabled) with the first component page, Tag — description, live demo, and props table. More components will be added incrementally.

### Patch Changes

- 48dc397: Fix dark mode toggle not reaching `<body>` — the page background/text color stayed light while ui-kit components inside it went dark, because the `.dark` class was only applied to a wrapper nested inside the page content instead of `<html>`.
- Updated dependencies [1285042]
  - @repo/ui@5.4.3

## 1.0.0

### Major Changes

- 03a91d0: Migrated the landing page from Next.js to Docusaurus, keeping the same content and design. apps/docs (Storybook) is unaffected.

### Patch Changes

- a5910eb: Fix Tailwind preflight leaking into the Docusaurus theme (was resetting Infima's navbar/footer/heading styles), and update the production domain to ui-kit-web.vercel.app.
- Updated dependencies [06b8e13]
  - @repo/ui@5.4.2

## 0.3.2

### Patch Changes

- Updated dependencies [4956b80]
  - @repo/ui@5.4.1

## 0.3.1

### Patch Changes

- Updated dependencies [12d3962]
- Updated dependencies [83b3006]
- Updated dependencies [05a2b1e]
- Updated dependencies [35040fc]
- Updated dependencies [4b8333c]
- Updated dependencies [a880521]
  - @repo/ui@5.4.0

## 0.3.0

### Minor Changes

- fc5318f: Added a custom GitHub icon to replace the one removed by lucide-react in v1, allowing users to still access the GitHub repository.

### Patch Changes

- Updated dependencies [fc5318f]
  - @repo/ui@5.3.0

## 0.2.12

### Patch Changes

- Updated dependencies [b33322e]
  - @repo/ui@5.2.0

## 0.2.11

### Patch Changes

- Updated dependencies [0934544]
- Updated dependencies [0e98d57]
- Updated dependencies [e088884]
- Updated dependencies [f05e281]
  - @repo/ui@5.1.0

## 0.2.10

### Patch Changes

- Updated dependencies [9bec162]
- Updated dependencies [3a8a383]
- Updated dependencies [809f220]
- Updated dependencies [d4310c9]
- Updated dependencies [07e183f]
- Updated dependencies [774442c]
  - @repo/ui@5.0.0

## 0.2.9

### Patch Changes

- Updated dependencies [879ba7b]
- Updated dependencies [8e6e350]
  - @repo/ui@4.1.0

## 0.2.8

### Patch Changes

- Updated dependencies [5595db9]
- Updated dependencies [7bbf8d3]
- Updated dependencies [7efd0ec]
- Updated dependencies [91dec7d]
- Updated dependencies [f912e4a]
- Updated dependencies [69cf10f]
- Updated dependencies [6219b09]
- Updated dependencies [51e0dde]
- Updated dependencies [4c7f653]
- Updated dependencies [83c519c]
- Updated dependencies [52aa0e9]
- Updated dependencies [7dd9da6]
- Updated dependencies [2d033c4]
  - @repo/ui@4.0.0

## 0.2.7

### Patch Changes

- Updated dependencies [e32b2cb]
- Updated dependencies [3b8fcef]
- Updated dependencies [92f2db3]
  - @repo/ui@3.8.0

## 0.2.6

### Patch Changes

- Updated dependencies [55cd85c]
- Updated dependencies [8ec0f37]
- Updated dependencies [8ec0f37]
  - @repo/ui@3.7.0

## 0.2.5

### Patch Changes

- Updated dependencies [fcec8af]
- Updated dependencies [01f6f9c]
  - @repo/ui@3.6.0

## 0.2.4

### Patch Changes

- Updated dependencies [9b629da]
- Updated dependencies [d7fab2d]
  - @repo/ui@3.5.0

## 0.2.3

### Patch Changes

- Updated dependencies [c49a0a1]
- Updated dependencies [9f357fb]
- Updated dependencies [27e0a38]
- Updated dependencies [d4cb7aa]
- Updated dependencies [dbac99b]
- Updated dependencies [04d4848]
- Updated dependencies [0137c09]
- Updated dependencies [dcb6851]
- Updated dependencies [4dbba22]
- Updated dependencies [66d42a6]
- Updated dependencies [a6c9944]
- Updated dependencies [97682bb]
- Updated dependencies [e31008d]
  - @repo/ui@3.4.0

## 0.2.2

### Patch Changes

- Updated dependencies [4687e9e]
  - @repo/ui@3.3.0

## 0.2.1

### Patch Changes

- Updated dependencies [061c902]
  - @repo/ui@3.2.1

## 0.2.0

### Minor Changes

- b55ec42: Replace the create-turbo scaffold with a landing page for `@jbpark/ui-kit`: hero with npm version badge and copy-to-clipboard install command, a feature grid, a component-category grid linking to Storybook, and dark mode.
