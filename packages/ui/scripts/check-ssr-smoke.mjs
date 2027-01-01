#!/usr/bin/env node
// SSR smoke test + rendered-output contracts (Phase 3 regression net,
// ui-kit#294; extended for #301).
//
// Server-renders every exported component (wrapped in <Config>) with minimal
// valid props, then asserts three things on the result:
//
//   1. It renders without throwing. Catches the "works in the browser,
//      explodes / diverges on the server" class (ui-kit#228) — a `'use client'`
//      component touching `window`/`document` at render, an SSR-unsafe hook, an
//      unguarded portal — none of which type-check or lint catch.
//
//   2. data-slot contract (#301): every `[data-slot='X']` selector in
//      globals.css must have a matching `data-slot="X"` in some component's
//      rendered output. globals.css keys 20+ style rules (button colors, the
//      non-Tailwind-host reset) off these attributes; if an atom stops emitting
//      one — e.g. the Button/Tag absorb in Phase 4 (#278 ③) drops it — those
//      rules silently no-op (danger stops being red, presets lose their fill)
//      and nothing else in CI notices. Derived from globals.css, so a new
//      `[data-slot='…']` rule is covered automatically.
//
//   3. a11y/state chassis (#301): Button and Tag must keep their focus-ring /
//      aria-invalid (and, for Button, disabled) classes in the rendered markup.
//      That chassis lives in core's cva base string, so an atom that stops
//      wrapping its primitive has to carry it itself. Asserted per-component
//      because Tag's chassis is a strict subset of Button's (a Tag isn't
//      disableable) — a single shared list would false-positive on Tag.
//
//   4. generic preflight-reset slot (#301 follow-up): the non-Tailwind-host
//      reset in globals.css is scoped generically to
//      :where([data-slot], [data-slot] *) — it fires for ANY data-slot value,
//      not just the color-keyed ones in contract #2. So an atom can drop its
//      data-slot, keep every globals.css-keyed slot present elsewhere, PASS
//      contract #2, and still regress bare-element UA defaults on hosts without
//      their own preflight (Docusaurus etc. — the #253/#256 class). Asserted
//      per named component. Tag was the original entry, back when it emitted
//      data-slot="badge"; its slot is keyed by name now, so the registry is
//      empty and waiting for the next component in that position.
//
//   5. render composition (#375): Button, Container, and Layout.Content must
//      merge their props/classes/children onto a replacement element without
//      leaking button-only attributes onto a non-button host.
//
//   6. preflight-reset coverage: contract #4 asks "does this named component
//      still emit its data-slot?", which only protects components someone
//      thought to register. This asks the question from the other end — walk
//      the rendered markup and assert every bare <button>/<input>/<select>/
//      <textarea> is actually inside the reset's selector, i.e. carries
//      data-slot itself or has an ancestor that does. A whole component family
//      that never emitted a data-slot passes #2 and #4 vacuously (nothing is
//      registered, no globals.css rule keys it) while its bare elements sit
//      there with UA defaults — which is exactly how Layout's Sider trigger
//      shipped as a 2px-outset UA button on the docs site, and how
//      Input.Search's clear button did too. The same walk covers the
//      typographic tags the margin reset targets (<p>, <h1>–<h6>, <ul>, …,
//      #408): Empty, Result, PageHeader and Toast rendered bare <p>s with no
//      data-slot anywhere above them, so their UA `margin-block: 1em` stacked
//      on top of the declared flex gaps.
//
// Run after `build`, via the css-stub loader (Swiper imports `.css`):
//   node --import ./scripts/loaders/css-stub.mjs scripts/check-ssr-smoke.mjs
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Subpath-only entries (#346). CodeEditor is published at ./CodeEditor and is
// deliberately NOT in the root barrel — CodeMirror is an optional peer, and an
// eager re-export would break `import { Button }` for consumers without it. The
// loop over `ui` below therefore can't see it, so it's rendered explicitly:
// otherwise the newest component would be the one component with no SSR gate.
import * as codeEditor from '../dist/CodeEditor.mjs';
import * as ui from '../dist/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GLOBALS_CSS = path.join(__dirname, '..', 'src', 'globals.css');

const { Config } = ui;

// a11y/state chassis that must survive however the atom gets it (#301). The
// six focus/aria classes are shared; Button additionally disables. Tag's set is
// a strict subset — do NOT push disabled:* onto it. Both atoms wrap their core
// primitive again, so these classes come from the cva base string; this check
// is what makes that sourcing swappable without a silent regression. Update
// deliberately if the design of these states changes.
const COMMON_CHASSIS = [
  'focus-visible:border-ring',
  'focus-visible:ring-ring/50',
  'focus-visible:ring-[3px]',
  'aria-invalid:border-destructive',
  'aria-invalid:ring-destructive/20',
  'dark:aria-invalid:ring-destructive/40',
];
const CHASSIS = {
  Button: [
    ...COMMON_CHASSIS,
    'disabled:opacity-50',
    'disabled:pointer-events-none',
  ],
  Tag: [...COMMON_CHASSIS],
};

// Components whose root data-slot is load-bearing ONLY via the generic
// non-Tailwind-host reset (:where([data-slot], [data-slot] *)) and is NOT
// individually keyed in globals.css — so contract #2 can't see it (#301
// follow-up). Button's data-slot="button" IS keyed, so #2 already covers it;
// don't list it here or it double-reports. Add a component here if it grows a
// generic-reset dependency without a keyed selector.
//
// Tag used to live here: its slot was "badge", which the generic reset matched
// but no globals.css rule keyed by name. Now that Tag emits data-slot="tag" and
// globals.css keys its colour rules off [data-slot='tag'], contract #2 covers
// it and listing it here would double-report.
const RESET_SLOTS = {};

// Minimal valid props per component that needs them. Anything not listed is
// rendered with no props. Keep entries tiny — just enough to render.
const fixtures = {
  Mentions: { options: [{ value: 'alice' }], defaultValue: 'Hello @alice' },
  Anchor: { items: [] },
  Calendar: { defaultMonth: new Date(2026, 9, 1) },
  TreeSelect: {
    nodes: [{ key: 'folder', label: 'Folder' }],
    defaultValue: 'missing',
    name: 'folder',
    'aria-label': 'Folder picker',
  },
  Form: {
    children: h(
      ui.Form.Field,
      {
        name: 'email',
        label: 'Email',
        description: 'Work email',
        required: true,
      },
      h(ui.Form.Control, { type: 'email', defaultValue: 'ada@example.com' }),
    ),
  },
  Avatar: { alt: 'Ada Lovelace', fallback: 'AL' },
  Badge: { count: 3, children: h(ui.Button, null, 'Inbox') },
  Segmented: { 'aria-label': 'View', options: ['Grid', 'List'] },
  ToggleGroup: {
    'aria-label': 'Filters',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'bold', label: 'Bold', icon: 'B', iconOnly: true },
      { value: 'off', label: 'Off', disabled: true },
    ],
    defaultValue: ['open'],
  },
  TimePicker: { label: 'Start time', defaultValue: '09:30' },
  AutoComplete: {
    options: [{ value: 'alpha' }],
    defaultValue: 'unlisted',
    name: 'project',
    'aria-label': 'Project',
  },
  Alert: { title: 'Status', description: 'Details' },
  Button: { children: 'Button' },
  Tag: { children: 'Tag' },
  Typography: { children: 'Text' },
  Space: { children: 'x' },
  ScrollArea: {
    label: 'Items',
    style: { height: 160 },
    children: 'Scroll content',
  },
  Card: { children: 'x' },
  Descriptions: {
    title: 'Record',
    items: [
      { key: 'name', label: 'Name', value: 'Ada' },
      { key: 'count', label: 'Count', value: 0 },
      { key: 'empty', label: 'Notes', value: null },
    ],
  },
  Timeline: {
    items: [
      {
        key: 'first',
        title: 'First event',
        timestamp: { label: '8 October 2026', dateTime: '2026-10-08' },
        description: 0,
      },
      { key: 'second', title: 'Second event' },
    ],
  },
  Tree: {
    nodes: [
      {
        key: 'root',
        label: 'Root',
        children: [
          { key: 'a', label: 'Alpha' },
          { key: 'b', label: 'Beta' },
          { key: 'locked', label: 'Locked', disabled: true },
        ],
      },
    ],
    defaultExpandedKeys: ['root'],
    defaultSelectedKeys: ['a'],
    defaultCheckedKeys: ['a'],
    checkable: true,
  },
  CommandPalette: {
    items: [
      { key: 'new', label: 'New file', group: 'File', shortcut: 'Ctrl+N' },
      { key: 'open', label: 'Open file', group: 'File', disabled: true },
    ],
    trigger: h(ui.Button, null, 'Open commands'),
    defaultOpen: true,
  },
  Tour: {
    steps: [
      {
        key: 'first',
        title: 'First step',
        target: () => {
          throw new Error('Targets must not resolve during SSR');
        },
      },
    ],
    defaultOpen: true,
  },
  Transfer: {
    items: [
      { key: 'a', label: 'Alpha' },
      { key: 'b', label: 'Beta', disabled: true },
    ],
    targetKeys: ['b'],
    searchable: true,
  },
  QRCode: { value: 'https://example.com', fallback: 'example.com' },
  Rate: { defaultValue: 3, 'aria-label': 'Product rating' },
  Cascader: {
    options: [
      {
        value: 'parent',
        label: 'Parent',
        children: [{ value: 'leaf', label: 'Leaf' }],
      },
    ],
    defaultValue: ['parent', 'leaf'],
    'aria-label': 'Category',
  },
  Breadcrumb: { items: [{ title: 'Home', href: '/' }, { title: 'Current' }] },
  Steps: { items: [{ title: 'Account' }, { title: 'Profile' }], current: 1 },
  Collapse: { items: [{ key: '1', label: 'L', children: 'C' }] },
  Tabs: { items: [{ key: '1', label: 'Tab', children: 'Panel' }] },
  Pagination: { total: 100 },
  Container: { children: 'x' },
  PageHeader: { title: 'Title' },
  Empty: {},
  Result: { title: 'Done' },
  List: { data: [1, 2], renderItem: item => h('div', null, String(item)) },
  Table: {
    columns: [{ key: 'name', title: 'Name', dataIndex: 'name' }],
    data: [{ name: 'Ada' }],
  },
  Marquees: { children: h('span', null, 'scrolling') },
  Reveals: { children: h('div', null, 'reveal') },
  ContextMenu: {
    items: [{ key: 'open', label: 'Open' }],
    children: 'File',
    actionLabel: 'Actions',
  },
  Menu: { items: [{ key: '1', label: 'Item' }] },
  Dropdown: {
    menu: { items: [{ key: '1', label: 'Item' }] },
    // A `Button` rather than a bare `<button>`: the trigger these take is the
    // caller's own element, and a bare one makes contract #6 flag the fixture
    // instead of the library. This is also what the docs actually pass.
    children: h(ui.Button, null, 'trigger'),
  },
  Popover: { content: 'hi', children: h(ui.Button, null, 'trigger') },
  Popconfirm: { title: 'Delete item?', children: h(ui.Button, null, 'Delete') },
  Tooltip: { content: 'Hint', children: h(ui.Button, null, 'trigger') },
  Drawer: { open: false, onClose: () => {}, children: 'x' },
  Modal: { open: false, onCancel: () => {} },
  Swiper: {
    data: [1, 2],
    renderItem: item => h(ui.Swiper.Slide, { key: item }, String(item)),
  },
  // The full shell, not a lone Content: Sider is the only part that renders a
  // control of its own (the collapse trigger), and `collapsible` is what emits
  // it. With a bare Content fixture the contracts below never see that button —
  // which is how it shipped as a UA-default button on the docs site.
  Layout: {
    children: [
      h(ui.Layout.Header, { key: 'header' }, 'header'),
      h(
        ui.Layout,
        { key: 'body' },
        h(ui.Layout.Sider, { collapsible: true }, 'sider'),
        h(ui.Layout.Content, null, 'content'),
      ),
      h(ui.Layout.Footer, { key: 'footer' }, 'footer'),
    ],
  },
  Row: { children: h(ui.Col, { span: 12 }, 'col') },
  Col: { span: 12, children: 'col' },
  Splitter: {
    children: [
      h(ui.Splitter.Panel, { key: 'a' }, 'A'),
      h(ui.Splitter.Panel, { key: 'b' }, 'B'),
    ],
  },
  Upload: {},
  Select: { options: [{ label: 'A', value: 'a' }] },
  Toast: { title: 'hi' },
};

// Components reachable only through their own export subpath, with the module
// they live in. Same contracts as the barrel exports — they just have to be
// named here because nothing enumerates them for us.
const SUBPATH_COMPONENTS = {
  CodeEditor: { module: codeEditor, props: { value: 'const a = 1;\n' } },
};

// Compound parts (`Input.Search`, `Layout.Sider`, …). The loop over `ui` only
// sees the barrel's own keys, so a part is exercised only when some parent's
// fixture happens to render it — `Input.Search`'s clear button was never
// rendered here at all, and it shipped as a UA-default button on the docs
// site. Render each part on its own so the contracts see the whole public
// surface, not just the roots. Keep props minimal, as in `fixtures`.
const COMPOUND_COMPONENTS = {
  'Form.Field': [
    ui.Form.Field,
    {
      name: 'field',
      label: 'Field',
      error: 'Invalid field',
      children: h(ui.Form.Control),
    },
  ],
  'Form.Control': [ui.Form.Control, { 'aria-label': 'Standalone control' }],
  'Checkbox.Group': [
    ui.Checkbox.Group,
    { options: [{ label: 'A', value: 'a' }] },
  ],
  'FloatButton.BackTop': [ui.FloatButton.BackTop, {}],
  // `defaultValue` on purpose: the clear button carries `hidden` until the
  // field has a value, and contract #6 skips hidden controls — so an empty
  // Search would render the button in the one state where nothing checks it.
  'Input.Search': [ui.Input.Search, { defaultValue: 'q' }],
  'Input.OTP': [
    ui.Input.OTP,
    { length: 6, label: 'Code', name: 'code', defaultValue: '012345' },
  ],
  'Input.Number': [ui.Input.Number, { label: 'Amount', defaultValue: 2 }],
  'Input.TextArea': [ui.Input.TextArea, {}],
  'Layout.Content': [ui.Layout.Content, { children: 'content' }],
  'Layout.Footer': [ui.Layout.Footer, { children: 'footer' }],
  'Layout.Header': [ui.Layout.Header, { children: 'header' }],
  'Layout.Sider': [ui.Layout.Sider, { collapsible: true, children: 'sider' }],
  'List.Item': [ui.List.Item, { children: 'item' }],
  'Marquees.Item': [ui.Marquees.Item, { children: 'item' }],
  'Radio.Group': [ui.Radio.Group, { options: [{ label: 'A', value: 'a' }] }],
  'Reveals.Item': [ui.Reveals.Item, { children: 'item' }],
  'Skeleton.Button': [ui.Skeleton.Button, {}],
  'Skeleton.Node': [ui.Skeleton.Node, {}],
  // Splitter.Panel is deliberately absent: react-resizable-panels throws
  // ("Group Context not found") on a Panel rendered outside its Group, so it
  // can only be exercised through the `Splitter` fixture above — which does.
  'Swiper.Slide': [ui.Swiper.Slide, { children: 'slide' }],
  'Typography.Link': [ui.Typography.Link, { children: 'link' }],
  'Typography.Paragraph': [ui.Typography.Paragraph, { children: 'paragraph' }],
  'Typography.Text': [ui.Typography.Text, { children: 'text' }],
  'Typography.Title': [ui.Typography.Title, { children: 'title' }],
};

// Exports that aren't renderable components (providers-as-values, hooks,
// constants). Providers still render fine but carry no smoke value on their own.
const NON_COMPONENTS = new Set([
  'DEFAULT_LOCALE',
  'getRootConfigValue',
  'useConfig',
  'ConfigSnapshotProvider',
  'Config',
]);

function isComponent(v) {
  if (typeof v === 'function') return true;
  // forwardRef / memo objects
  return v && typeof v === 'object' && '$$typeof' in v;
}

const results = [];
const markupByName = {};
for (const name of Object.keys(ui).sort()) {
  if (NON_COMPONENTS.has(name)) continue;
  const Comp = ui[name];
  if (!isComponent(Comp)) continue;

  const { children, ...props } = fixtures[name] ?? {};
  try {
    const markup = renderToStaticMarkup(
      h(Config, null, h(Comp, props, children ?? undefined)),
    );
    markupByName[name] = markup;
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, err });
  }
}

try {
  markupByName['Select.searchable'] = renderToStaticMarkup(
    h(
      Config,
      null,
      h(ui.Select, {
        searchable: true,
        label: 'Choose an option',
        options: [{ value: 'a', label: 'Option A' }],
      }),
    ),
  );
  results.push({ name: 'Select.searchable', ok: true });
} catch (err) {
  results.push({ name: 'Select.searchable', ok: false, err });
}

try {
  markupByName['Select.multiple'] = renderToStaticMarkup(
    h(
      Config,
      null,
      h(ui.Select, {
        searchable: true,
        multiple: true,
        label: 'Choose options',
        options: [{ value: 'a', label: 'Option A' }],
        defaultValue: ['a'],
      }),
    ),
  );
  results.push({ name: 'Select.multiple', ok: true });
} catch (err) {
  results.push({ name: 'Select.multiple', ok: false, err });
}

for (const [name, { module: mod, props }] of Object.entries(
  SUBPATH_COMPONENTS,
)) {
  const Comp = mod[name];
  try {
    if (!isComponent(Comp)) {
      throw new Error(`subpath module has no \`${name}\` export`);
    }
    markupByName[name] = renderToStaticMarkup(h(Config, null, h(Comp, props)));
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, err });
  }
}

for (const [name, [Comp, fixture]] of Object.entries(COMPOUND_COMPONENTS)) {
  const { children, ...props } = fixture;
  try {
    if (!isComponent(Comp)) {
      throw new Error('compound part is not a component');
    }
    markupByName[name] = renderToStaticMarkup(
      h(Config, null, h(Comp, props, children ?? undefined)),
    );
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, err });
  }
}

const errors = [];

const formMarkup = markupByName.Form;
if (
  !/<form\b/.test(formMarkup) ||
  !/name="email"/.test(formMarkup) ||
  !/required=""/.test(formMarkup) ||
  !/ada@example.com/.test(formMarkup) ||
  !/data-slot="form-description"/.test(formMarkup)
) {
  errors.push(
    'Form SSR must retain native form/control values, required state, and its description.',
  );
}

const serverErrorMarkup = renderToStaticMarkup(
  h(
    Config,
    null,
    h(
      ui.Form,
      { errors: { email: 'This email is unavailable.' } },
      h(
        ui.Form.Field,
        { name: 'email', label: 'Email' },
        h(ui.Form.Control, { defaultValue: 'ada@example.com' }),
      ),
    ),
  ),
);
if (
  !serverErrorMarkup.includes('This email is unavailable.') ||
  !serverErrorMarkup.includes('data-slot="form-error"')
) {
  errors.push(
    'Form must render the externally supplied field error without overriding its message.',
  );
}

const treeSelectMarkup = markupByName.TreeSelect;
if (
  !treeSelectMarkup.includes('data-slot="tree-select"') ||
  !treeSelectMarkup.includes('name="folder"') ||
  !treeSelectMarkup.includes('value="missing"') ||
  !treeSelectMarkup.includes('aria-label="Folder picker"') ||
  treeSelectMarkup.includes('role="tree"')
) {
  errors.push(
    'TreeSelect SSR must retain unknown selected keys and its named native field without mounting a closed tree popup.',
  );
}

const autoCompleteMarkup = markupByName.AutoComplete;

if (
  !autoCompleteMarkup.includes('role="combobox"') ||
  !autoCompleteMarkup.includes('aria-label="Project"') ||
  !autoCompleteMarkup.includes('value="unlisted"') ||
  !autoCompleteMarkup.includes('name="project"') ||
  autoCompleteMarkup.includes('role="listbox"')
) {
  throw new Error(
    'AutoComplete SSR must retain its named free-form input and form name without mounting a closed popup.',
  );
}

const treeMarkup = markupByName.Tree;

if (
  !treeMarkup?.includes('role="tree"') ||
  (treeMarkup.match(/role="treeitem"/g) ?? []).length !== 4 ||
  !treeMarkup.includes('role="group"') ||
  !treeMarkup.includes('aria-checked="mixed"') ||
  !treeMarkup.includes('data-indeterminate') ||
  !treeMarkup.includes('aria-selected="true"') ||
  (treeMarkup.match(/role="treeitem"[^>]*tabindex="0"/g) ?? []).length !== 1
) {
  errors.push(
    'Tree SSR must retain nested semantics, mixed checks, selection, and one tree-item tab stop.',
  );
}

const toggleGroupMarkup = markupByName.ToggleGroup;

if (
  !toggleGroupMarkup?.includes('data-slot="toggle-group"') ||
  !/aria-pressed="true"[^>]*>Open</.test(toggleGroupMarkup) ||
  (toggleGroupMarkup.match(/aria-pressed="false"/g) ?? []).length !== 2 ||
  !toggleGroupMarkup.includes('aria-label="Bold"') ||
  toggleGroupMarkup.includes('>Bold<') ||
  !/disabled=""[^>]*>Off</.test(toggleGroupMarkup)
) {
  errors.push(
    'ToggleGroup SSR must render pressed state, icon-only accessible names, and disabled options before hydration.',
  );
}

const spaceMarkup = renderToStaticMarkup(
  h(
    Config,
    null,
    h(
      ui.Space,
      { justify: 'space-between', align: 'stretch', id: 'toolbar' },
      'a',
      'b',
    ),
  ),
);

if (
  !spaceMarkup.includes('justify-between') ||
  !spaceMarkup.includes('items-stretch') ||
  !spaceMarkup.includes('id="toolbar"') ||
  /\sjustify=/.test(spaceMarkup)
) {
  errors.push(
    'Space SSR must map justify and stretch to classes, forward root attributes, and not leak justify to the DOM.',
  );
}

const loadingToastMarkup = renderToStaticMarkup(
  h(Config, null, h(ui.Toast, { status: 'loading', title: 'Saving' })),
);

if (
  !loadingToastMarkup.includes('role="status"') ||
  !loadingToastMarkup.includes('animate-spin') ||
  !loadingToastMarkup.includes('max-w-[calc(100vw-2rem)]')
) {
  errors.push(
    'Toast SSR must render the loading status as a polite status with a spinner and a viewport-bounded width.',
  );
}

const virtualTreeMarkup = renderToStaticMarkup(
  h(
    Config,
    null,
    h(ui.Tree, {
      nodes: Array.from({ length: 1000 }, (_, index) => ({
        key: `node-${index}`,
        label: `Node ${index}`,
      })),
      virtual: true,
      height: 320,
      itemHeight: 32,
      overscan: 2,
    }),
  ),
);
const virtualTreeItems = (virtualTreeMarkup.match(/role="treeitem"/g) ?? [])
  .length;

if (
  !virtualTreeMarkup.includes('data-virtual="true"') ||
  virtualTreeItems < 10 ||
  virtualTreeItems > 20 ||
  !virtualTreeMarkup.includes('aria-setsize="1000"') ||
  virtualTreeMarkup.includes('role="group"') ||
  (virtualTreeMarkup.match(/role="treeitem"[^>]*tabindex="0"/g) ?? [])
    .length !== 1
) {
  errors.push(
    `Virtual Tree SSR must render a bounded flat window with full set sizes and one tab stop (rendered ${virtualTreeItems} items).`,
  );
}

const lazyTreeMarkup = renderToStaticMarkup(
  h(
    Config,
    null,
    h(ui.Tree, {
      nodes: [
        { key: 'unloaded', label: 'Unloaded', leaf: false },
        { key: 'empty', label: 'Empty', leaf: false, children: [] },
        {
          key: 'forced',
          label: 'Forced leaf',
          leaf: true,
          children: [{ key: 'hidden', label: 'Hidden' }],
        },
        { key: 'plain', label: 'Plain', children: [] },
      ],
      defaultExpandedKeys: ['unloaded', 'forced'],
      loadData: () => {
        throw new Error('Tree must not load data during SSR');
      },
    }),
  ),
);

if (
  (lazyTreeMarkup.match(/aria-expanded=/g) ?? []).length !== 2 ||
  !lazyTreeMarkup.includes('aria-expanded="true"') ||
  lazyTreeMarkup.includes('Hidden') ||
  /role="treeitem"[^>]*aria-busy/.test(lazyTreeMarkup)
) {
  errors.push(
    'Lazy Tree SSR must expose leaf: false branches, honour leaf: true, and defer loading until hydration.',
  );
}

const emptyTourMarkup = renderToStaticMarkup(
  h(Config, null, h(ui.Tour, { steps: [], defaultOpen: true })),
);

if (!emptyTourMarkup.includes('data-slot="tour"')) {
  errors.push(
    'An initially open Tour with no steps must render its root safely.',
  );
}

if (
  !markupByName.Tour?.includes('data-slot="tour"') ||
  markupByName.Tour.includes('data-slot="tour-popup"')
) {
  errors.push(
    'Tour SSR must render its root without resolving targets or mounting browser-only overlays.',
  );
}

const transferMarkup = markupByName.Transfer;

if (
  !transferMarkup?.includes('data-slot="transfer"') ||
  (transferMarkup.match(/data-slot="transfer-panel"/g) ?? []).length !== 2 ||
  (transferMarkup.match(/data-slot="transfer-list"/g) ?? []).length !== 2 ||
  !transferMarkup.includes('aria-label="Search Available"') ||
  !transferMarkup.includes('aria-label="Search Chosen"') ||
  !transferMarkup.includes('Move to chosen') ||
  !transferMarkup.includes('role="status"') ||
  (transferMarkup.match(/data-slot="transfer-item"/g) ?? []).length !== 2
) {
  errors.push(
    'Transfer SSR must render both named panels, search fields, unique items, move actions, and live counts.',
  );
}

const cascaderMarkup = markupByName.Cascader;

if (
  !cascaderMarkup?.includes('data-slot="cascader"') ||
  !cascaderMarkup.includes('Parent / Leaf') ||
  !cascaderMarkup.includes('aria-label="Category"') ||
  !cascaderMarkup.includes('aria-expanded="false"') ||
  !cascaderMarkup.includes('aria-label="Clear selection"')
) {
  errors.push(
    'Cascader SSR must retain its named closed trigger, selected path, and accessible clear action.',
  );
}

const rateMarkup = markupByName.Rate;

if (
  !rateMarkup?.includes('role="radiogroup"') ||
  !rateMarkup.includes('aria-label="Product rating"') ||
  (rateMarkup.match(/role="radio"/g) ?? []).length !== 5 ||
  (rateMarkup.match(/aria-checked="true"/g) ?? []).length !== 1 ||
  (rateMarkup.match(/data-filled=""/g) ?? []).length !== 3 ||
  !rateMarkup.includes('3 of 5 stars')
) {
  errors.push(
    'Rate SSR must retain its named radio group, five scores, selected score, filled icons, and score text.',
  );
}

const timelineMarkup = markupByName.Timeline;

if (
  !timelineMarkup?.includes('<ol') ||
  !timelineMarkup.includes('<li') ||
  !timelineMarkup.includes('dateTime="2026-10-08"') ||
  !timelineMarkup.includes('>8 October 2026</time>') ||
  !timelineMarkup.includes('>0</div>') ||
  timelineMarkup.indexOf('First event') >
    timelineMarkup.indexOf('Second event') ||
  (timelineMarkup.match(/data-slot="timeline-connector"/g) ?? []).length !== 1
) {
  errors.push(
    'Timeline SSR must retain ordered list semantics, timestamp data and text, zero descriptions, and connectors between events only.',
  );
}

const descriptionsMarkup = markupByName.Descriptions;

if (
  !descriptionsMarkup?.includes('<dl') ||
  !descriptionsMarkup.includes('>Name</dt>') ||
  !descriptionsMarkup.includes('>Ada</dd>') ||
  !descriptionsMarkup.includes('>0</dd>') ||
  !descriptionsMarkup.includes('></dd>') ||
  descriptionsMarkup.indexOf('>Name</dt>') >
    descriptionsMarkup.indexOf('>Count</dt>')
) {
  errors.push(
    'Descriptions SSR must retain semantic label/value pairs, item order, zero, and empty values.',
  );
}

const scrollAreaMarkup = markupByName.ScrollArea;

if (
  !scrollAreaMarkup?.includes('Scroll content') ||
  !scrollAreaMarkup.includes('role="region"') ||
  !scrollAreaMarkup.includes('aria-label="Items"') ||
  !scrollAreaMarkup.includes('tabindex="0"') ||
  !scrollAreaMarkup.includes('overflow-y:auto') ||
  !scrollAreaMarkup.includes('overflow-x:hidden')
) {
  errors.push(
    'ScrollArea SSR must preserve content, viewport focus and naming, and native scrolling.',
  );
}

// Table keeps native semantics and one body row for each display state.
const tableMarkup = markupByName.Table;
if (
  tableMarkup &&
  (!tableMarkup.includes('<table') ||
    !tableMarkup.includes('scope="col"') ||
    !tableMarkup.includes('Ada'))
) {
  errors.push('Table must render native column headers and record cells.');
}

for (const [state, props, expected] of [
  ['loading', { loading: true, data: [{ name: 'Ada' }] }, 'aria-busy="true"'],
  ['empty', { data: [] }, 'No data'],
]) {
  const markup = renderToStaticMarkup(
    h(ui.Table, { ...fixtures.Table, ...props }),
  );

  if (!markup.includes(expected) || markup.includes('>Ada</td>')) {
    errors.push(`Table ${state} state did not replace data rows as expected.`);
  }
}

const paginationFixture = {
  columns: fixtures.Table.columns,
  data: [{ name: 'Ada' }, { name: 'Grace' }, { name: 'Alan' }],
};
const clientPage = renderToStaticMarkup(
  h(ui.Table, {
    ...paginationFixture,
    pagination: { page: 2, pageSize: 1 },
  }),
);
const serverPage = renderToStaticMarkup(
  h(ui.Table, {
    ...paginationFixture,
    data: [{ name: 'Grace' }],
    pagination: { mode: 'server', total: 3, page: 2, pageSize: 1 },
  }),
);

if (
  !clientPage.includes('>Grace</td>') ||
  clientPage.includes('>Ada</td>') ||
  !clientPage.includes('data-slot="table-pagination"') ||
  !serverPage.includes('>Grace</td>') ||
  !serverPage.includes('data-slot="table-pagination"')
) {
  errors.push(
    'Table pagination must slice client rows and preserve server rows.',
  );
}

const avatarMarkup = renderToStaticMarkup(
  h(ui.Avatar, { src: '/ada.png', alt: 'Ada Lovelace', fallback: 'AL' }),
);
const decorativeAvatarMarkup = renderToStaticMarkup(
  h(ui.Avatar, { alt: '', fallback: 'AL' }),
);

if (
  !avatarMarkup.includes('role="img" aria-label="Ada Lovelace"') ||
  !avatarMarkup.includes('>AL</span>') ||
  !avatarMarkup.includes('src="/ada.png"') ||
  !avatarMarkup.includes('data-error:invisible') ||
  !decorativeAvatarMarkup.includes('aria-hidden="true"') ||
  decorativeAvatarMarkup.includes('role="img"')
) {
  errors.push(
    'Avatar SSR must expose its name and fallback, and hide decorative content.',
  );
}

const badgeMarkup = renderToStaticMarkup(
  h(ui.Badge, { count: 120, maxCount: 99 }, h(ui.Avatar, fixtures.Avatar)),
);
const hiddenZeroMarkup = renderToStaticMarkup(h(ui.Badge, { count: 0 }));
const dotMarkup = renderToStaticMarkup(
  h(ui.Badge, { dot: true, indicatorLabel: 'Online', color: 'success' }),
);

if (
  !badgeMarkup.includes('data-slot="badge-indicator"') ||
  !badgeMarkup.includes('>99+</span>') ||
  hiddenZeroMarkup !== '' ||
  !dotMarkup.includes('aria-label="Online"') ||
  !dotMarkup.includes('data-color="success"')
) {
  errors.push(
    'Badge SSR must preserve overflow, zero visibility, and labeled dots.',
  );
}

for (const error of ['This code has expired.', undefined]) {
  const markup = renderToStaticMarkup(
    h(
      ui.Form,
      {},
      h(
        ui.Form.Field,
        { name: 'code', label: 'Verification code', error },
        h(ui.Input.OTP, { name: 'code' }),
      ),
    ),
  );
  const slots = [...markup.matchAll(/<input\b[^>]*>/g)]
    .map(match => match[0])
    .filter(input => !input.includes('aria-hidden="true"'));

  if (
    slots.length !== 6 ||
    slots.some(
      input => input.includes('aria-invalid="true"') !== Boolean(error),
    )
  ) {
    errors.push(
      'Input.OTP SSR must propagate Form.Field errors to every editable slot without marking valid fields invalid.',
    );
  }
}

const otpMarkup = renderToStaticMarkup(
  h(ui.Input.OTP, {
    length: 6,
    id: 'otp',
    label: 'Code',
    name: 'code',
    defaultValue: '012345',
  }),
);
if (
  !otpMarkup.includes('for="otp"') ||
  !otpMarkup.includes('value="0"') ||
  !otpMarkup.includes('name="code"') ||
  !otpMarkup.includes('value="012345"') ||
  !otpMarkup.includes('aria-label="Character 6 of 6"')
) {
  errors.push(
    'Input.OTP SSR must preserve labels, leading zeroes and full form values.',
  );
}

for (const length of [undefined, 0, -1, 1.5, NaN, Infinity]) {
  const markup = renderToStaticMarkup(
    h(ui.Input.OTP, {
      length,
      label: 'Code',
      className: 'otp-root-marker',
      style: { width: '100%' },
      'data-root-marker': 'otp',
      'aria-describedby': 'otp-help',
    }),
  );
  const rootTag = markup.match(/<div[^>]*data-root-marker="otp"[^>]*>/)?.[0];

  if (
    !markup.includes('aria-label="Character 6 of 6"') ||
    markup.includes('aria-label="Character 7 of 6"') ||
    (markup.match(/aria-describedby="otp-help"/g) ?? []).length !== 1 ||
    !rootTag?.includes('otp-root-marker') ||
    !rootTag.includes('width:100%')
  ) {
    errors.push(
      `Input.OTP length ${String(length)} must use six slots with one group description and consistent root styling.`,
    );
  }
}

const contextMenuMarkup = markupByName.ContextMenu;

if (
  !contextMenuMarkup?.includes('tabindex="-1"') ||
  !contextMenuMarkup.includes('aria-haspopup="menu"') ||
  !contextMenuMarkup.includes('aria-expanded="false"')
) {
  errors.push(
    'ContextMenu with Actions must expose a closed menu button and exclude its outer trigger from the tab order.',
  );
}

const inputNumberMarkup = renderToStaticMarkup(
  h(ui.Input.Number, {
    id: 'quantity',
    label: 'Quantity',
    name: 'quantity',
    defaultValue: 2,
    min: 0,
    max: 10,
  }),
);

if (
  !inputNumberMarkup.includes('for="quantity"') ||
  !inputNumberMarkup.includes('aria-label="Increase value"') ||
  !inputNumberMarkup.includes('aria-label="Decrease value"') ||
  !inputNumberMarkup.includes('name="quantity" value="2"')
) {
  errors.push(
    'Input.Number SSR must preserve labels, controls, and form value.',
  );
}

const timePickerMarkup = renderToStaticMarkup(
  h(ui.TimePicker, {
    id: 'start-time',
    label: 'Start time',
    name: 'startTime',
    defaultValue: '09:30',
  }),
);

if (
  !timePickerMarkup.includes('for="start-time"') ||
  !timePickerMarkup.includes('type="time"') ||
  !timePickerMarkup.includes('name="startTime"') ||
  !timePickerMarkup.includes('value="09:30"') ||
  !timePickerMarkup.includes('data-slot="button"') ||
  !timePickerMarkup.includes('data-time-picker-clear=""')
) {
  errors.push(
    'TimePicker SSR must preserve its label, form value, and Button styling.',
  );
}

// 1. Render throws.
const failed = results.filter(r => !r.ok);
if (failed.length) {
  const lines = failed.map(({ name, err }) => {
    const msg = ((err && (err.message || String(err))) || '').split('\n')[0];
    return `    - ${name}: ${msg}`;
  });
  errors.push(
    `SSR render threw for ${failed.length} component(s):\n${lines.join('\n')}\n` +
      '    A component must server-render without throwing. Guard browser-only\n' +
      '    access (`typeof window`/`useEffect`), or add minimal props to the\n' +
      '    fixtures map in this script if the throw is just a missing required prop.',
  );
}

// 2. data-slot contract, derived from globals.css.
const cssSlots = new Set(
  [
    ...fs
      .readFileSync(GLOBALS_CSS, 'utf8')
      .matchAll(/\[data-slot='([a-z-]+)'\]/g),
  ].map(m => m[1]),
);
const allMarkup = Object.values(markupByName).join('');
const renderedSlots = new Set(
  [...allMarkup.matchAll(/data-slot="([a-z-]+)"/g)].map(m => m[1]),
);
const missingSlots = [...cssSlots].filter(s => !renderedSlots.has(s)).sort();
if (missingSlots.length) {
  errors.push(
    `data-slot contract: globals.css styles [data-slot='${missingSlots.join("'], [data-slot='")}']\n` +
      `    but no exported component renders data-slot="${missingSlots.join('" / "')}".\n` +
      '    Those CSS rules (button colors, the non-Tailwind-host reset) silently\n' +
      '    no-op without the attribute. The owning component must emit it.',
  );
}

// 3. a11y/state chassis for Button and Tag.
for (const [name, expected] of Object.entries(CHASSIS)) {
  const markup = markupByName[name];
  if (markup == null) continue; // a render failure is already reported above
  const missing = expected.filter(cls => !markup.includes(cls));
  if (missing.length) {
    errors.push(
      `${name} a11y/state chassis: rendered output is missing ${missing.length} ` +
        `class(es):\n    ${missing.join(' ')}\n` +
        '    These focus-ring / aria-invalid / disabled treatments must survive\n' +
        '    in the rendered markup (e.g. after absorbing the core primitive).',
    );
  }
}

// 4. generic preflight-reset slot for components not keyed in globals.css.
for (const [name, slot] of Object.entries(RESET_SLOTS)) {
  const markup = markupByName[name];
  if (markup == null) continue; // a render failure is already reported above
  if (!markup.includes(`data-slot="${slot}"`)) {
    errors.push(
      `${name} preflight-reset slot: rendered output no longer has ` +
        `data-slot="${slot}".\n` +
        '    globals.css scopes the non-Tailwind-host reset generically to\n' +
        '    :where([data-slot], [data-slot] *); dropping the attribute leaves the\n' +
        '    bare element with UA defaults (2px outset border, UA font) on hosts\n' +
        '    without their own preflight (#253/#256). This slot is not color-keyed\n' +
        '    in globals.css, so contract #2 does not cover it — keep a data-slot on\n' +
        '    the root through the Phase 4 absorb.',
    );
  }
}

// 5. Base UI render composition contracts.
const compositionCases = [
  {
    name: 'Button',
    markup: renderToStaticMarkup(
      h(
        ui.Button,
        {
          render: h('div', { className: 'custom-button' }),
          nativeButton: false,
        },
        'Composed button',
      ),
    ),
    expected: [
      '<div',
      'class="custom-button ',
      'role="button"',
      'Composed button',
    ],
    forbidden: ['type="button"'],
  },
  {
    name: 'Container',
    markup: renderToStaticMarkup(
      h(
        ui.Container,
        {
          render: h('section', {
            'aria-label': 'Results',
            className: 'custom-container',
          }),
        },
        'Composed container',
      ),
    ),
    expected: [
      '<section',
      'aria-label="Results"',
      'class="custom-container ',
      'mx-auto',
      'Composed container',
    ],
    forbidden: [],
  },
  {
    name: 'Layout.Content',
    markup: renderToStaticMarkup(
      h(
        ui.Layout.Content,
        { render: h('section', { className: 'custom-content' }) },
        'Composed content',
      ),
    ),
    expected: [
      '<section',
      'class="custom-content ',
      'min-w-0',
      'Composed content',
    ],
    forbidden: [],
  },
];

for (const { name, markup, expected, forbidden } of compositionCases) {
  const missing = expected.filter(value => !markup.includes(value));
  const leaked = forbidden.filter(value => markup.includes(value));

  if (missing.length || leaked.length) {
    errors.push(
      `${name} render composition:` +
        (missing.length ? `\n    missing: ${missing.join(', ')}` : '') +
        (leaked.length ? `\n    leaked: ${leaked.join(', ')}` : ''),
    );
  }
}

// 6. preflight-reset coverage over the rendered markup.
//
// globals.css resets bare form controls with
// `:where([data-slot], [data-slot] *):where(button, input, select, textarea)`
// and typographic block margins with the same prefix, so an element is covered
// iff it carries data-slot itself or descends from an element that does. Walk
// the tags rather than string-matching: coverage is an ancestor relationship,
// which substring checks can't see.
const RESET_CONTROLS = new Set(['button', 'input', 'select', 'textarea']);
// Mirrors the tag list of the margin rule in globals.css (#408).
const RESET_MARGIN_TAGS = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'dl',
  'dd',
  'blockquote',
  'figure',
  'pre',
]);
// Emitted without a closing tag, so they never open a scope to pop.
const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);
const TAG_RE = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;

// A control nobody can see can't leak UA chrome, so it needs no reset. Base UI
// pairs Select/Switch with a visually-hidden sibling <input> for form value —
// rendered *outside* the slot root and already neutered inline
// (`clip-path: inset(50%)`, `border: 0`), and Upload/Checkbox/Radio keep their
// own `hidden` proxy inputs. Flagging those would be noise that trains people
// to sprinkle data-slot at random.
function isVisuallyHidden(attrs) {
  if (/\shidden(?=[\s/>=])/.test(attrs)) {
    return true;
  }

  if (/\sstyle="[^"]*clip-path:\s*inset\(50%\)/.test(attrs)) {
    return true;
  }

  const className = /\sclass="([^"]*)"/.exec(attrs);

  return !!className && className[1].split(/\s+/).includes('hidden');
}

function findUncoveredControls(markup) {
  // Each entry is "is this element, or any ancestor, inside a data-slot?".
  const coverageStack = [false];
  const uncovered = new Set();

  for (const [, closing, rawTag, attrs] of markup.matchAll(TAG_RE)) {
    const tag = rawTag.toLowerCase();

    if (closing) {
      if (coverageStack.length > 1) {
        coverageStack.pop();
      }

      continue;
    }

    const covered =
      coverageStack[coverageStack.length - 1] || /\sdata-slot=/.test(attrs);

    if (
      !covered &&
      (RESET_CONTROLS.has(tag) || RESET_MARGIN_TAGS.has(tag)) &&
      !isVisuallyHidden(attrs)
    ) {
      uncovered.add(tag);
    }

    if (!VOID_ELEMENTS.has(tag) && !attrs.trimEnd().endsWith('/')) {
      coverageStack.push(covered);
    }
  }

  return [...uncovered].sort();
}

for (const [name, markup] of Object.entries(markupByName)) {
  const uncovered = findUncoveredControls(markup);

  if (uncovered.length) {
    errors.push(
      `${name} preflight-reset coverage: renders <${uncovered.join('> / <')}> ` +
        'with no data-slot on the element or any ancestor.\n' +
        '    globals.css scopes the non-Tailwind-host reset to\n' +
        '    :where([data-slot], [data-slot] *), so an uncovered element keeps the\n' +
        '    UA defaults on hosts without their own preflight — Docusaurus, plain\n' +
        '    Vite, any consumer that only imports our stylesheet: a 2px outset\n' +
        '    border and UA font on form controls (#253/#256), `margin-block: 1em`\n' +
        '    on <p>/<h1>–<h6>/<ul>/… (#408).\n' +
        "    Put a data-slot on the element or on the component's root element.",
    );
  }
}

const calendarMarkup = renderToStaticMarkup(
  h(ui.Calendar, {
    defaultMonth: new Date(2026, 9, 1),
    defaultValue: new Date(2026, 9, 11),
    minDate: new Date(2026, 9, 5),
    maxDate: new Date(2026, 9, 20),
    renderDate: date => (date.getDate() === 11 ? 'Meeting' : null),
  }),
);

if (
  !calendarMarkup.includes('data-slot="calendar"') ||
  !calendarMarkup.includes('October') ||
  !calendarMarkup.includes('Meeting') ||
  !calendarMarkup.includes('data-selected-single="true"') ||
  !calendarMarkup.includes('disabled=""')
) {
  errors.push(
    'Calendar SSR must preserve its month, selected date, markers and disabled bounds.',
  );
}

const emptyCalendarMarkup = renderToStaticMarkup(
  h(ui.Calendar, {
    value: null,
    defaultValue: new Date(2026, 9, 11),
    defaultMonth: new Date(2026, 9, 1),
  }),
);

if (emptyCalendarMarkup.includes('data-selected-single="true"')) {
  errors.push(
    'An explicitly empty controlled Calendar must ignore defaultValue.',
  );
}

const anchorMarkup = renderToStaticMarkup(
  h(ui.Anchor, {
    current: '#details',
    items: [
      {
        key: 'intro',
        href: '#intro',
        title: 'Introduction',
        children: [{ key: 'details', href: '#details', title: 'Details' }],
      },
    ],
  }),
);

if (
  !anchorMarkup.includes('<nav') ||
  !anchorMarkup.includes('aria-label="On this page"') ||
  !anchorMarkup.includes('href="#intro"') ||
  !anchorMarkup.includes('href="#details"') ||
  (anchorMarkup.match(/aria-current="location"/g) ?? []).length !== 1
) {
  errors.push(
    'Anchor SSR must preserve real nested links and one controlled current location.',
  );
}

for (const [value, props, expected] of [
  [0, {}, '>0</span>'],
  [1234.5, { precision: 2 }, '>1,234.50</span>'],
  [1234.5, { locale: 'de-DE', precision: 2 }, '>1.234,50</span>'],
  ['12 / 24', {}, '>12 / 24</span>'],
  [NaN, {}, '>—</span>'],
]) {
  const markup = renderToStaticMarkup(h(ui.Statistic, { value, ...props }));

  if (!markup.includes(expected)) {
    errors.push(`Statistic ${String(value)} must retain its formatted value.`);
  }
}

const loadingStatisticMarkup = renderToStaticMarkup(
  h(ui.Statistic, {
    title: 'Metric',
    value: 42,
    loading: true,
    formatter: () => {
      throw new Error('Loading must not format values');
    },
  }),
);

if (
  !loadingStatisticMarkup.includes('aria-busy="true"') ||
  !loadingStatisticMarkup.includes('Metric')
) {
  errors.push('Statistic loading must retain its title and busy state.');
}

// Divider exposes one semantic separator, with decorative line segments.
for (const orientation of ['horizontal', 'vertical']) {
  const markup = renderToStaticMarkup(
    h(ui.Divider, {
      orientation,
      decorative: false,
      children: 0,
      id: 'divider-root',
      className: 'divider-marker',
      style: { opacity: 0.8 },
    }),
  );
  const rootTag = markup.match(/^<[^>]+>/)?.[0];

  if (
    (markup.match(/role="separator"/g) ?? []).length !== 1 ||
    !rootTag?.includes(`aria-orientation="${orientation}"`) ||
    !rootTag.includes('aria-label="0"') ||
    !rootTag.includes('id="divider-root"') ||
    !rootTag.includes('divider-marker') ||
    !rootTag.includes('opacity:0.8') ||
    !markup.includes('>0</span>') ||
    (markup.match(/aria-hidden="true"/g) ?? []).length !== 2
  ) {
    errors.push(
      `Divider ${orientation} must retain one named separator, a zero label, decorative lines, and consistent root styling.`,
    );
  }
}

const decorativeDividerMarkup = renderToStaticMarkup(h(ui.Divider));

if (
  decorativeDividerMarkup.includes('role="separator"') ||
  decorativeDividerMarkup.includes('aria-orientation=') ||
  !decorativeDividerMarkup.includes('data-slot="divider"')
) {
  errors.push(
    'Divider must be decorative by default and retain its root slot.',
  );
}

for (const state of [{}, { disabled: true }, { readOnly: true }]) {
  const markup = renderToStaticMarkup(
    h(ui.Mentions, {
      options: [{ value: 'alice' }],
      defaultValue: 'Hello @alice\nNext line',
      id: 'mention-text',
      name: 'message',
      form: 'message-form',
      'aria-label': 'Message',
      className: 'custom-textarea',
      style: { minHeight: 120 },
      ...state,
    }),
  );
  const textarea = markup.match(/<textarea[^>]*>/)?.[0] ?? '';

  if (
    !textarea.includes('id="mention-text"') ||
    !textarea.includes('name="message"') ||
    !textarea.includes('form="message-form"') ||
    !textarea.includes('aria-label="Message"') ||
    !textarea.includes('custom-textarea') ||
    !textarea.includes('min-height:120px') ||
    !markup.includes('Hello @alice\nNext line') ||
    markup.includes('role="listbox"') ||
    (state.disabled && !textarea.includes('disabled=""')) ||
    (state.readOnly && !textarea.includes('readOnly=""'))
  ) {
    errors.push(
      'Mentions SSR must preserve textarea text, native root props and inactive suggestion state.',
    );
  }
}

if (errors.length) {
  console.error('✘ SSR smoke / rendered-output contract failed:\n');
  for (const e of errors) console.error('  - ' + e + '\n');
  process.exit(1);
}

const passed = results.filter(r => r.ok);
const resetSlots = Object.values(RESET_SLOTS).sort();
console.log(
  `✓ SSR smoke + contracts passed: ${passed.length} components render, ` +
    `data-slot [${[...cssSlots].sort().join(', ')}] present, Button/Tag chassis intact, ` +
    `reset-slot ${resetSlots.length ? `[${resetSlots.join(', ')}] present` : 'registry empty'}, ` +
    'render composition intact, every rendered form control and typographic ' +
    'element covered by the preflight reset.',
);
