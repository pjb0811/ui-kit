import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

// Pages are added one component at a time — see AGENTS.md. Grouped by the
// same functional categories Storybook stories use (each story's `title`
// prefix, e.g. 'Data Entry/Select') and the landing page's own CATEGORIES
// list (General/Data Entry/Data Display/Feedback/Navigation/Layout), not
// by atomic-design tier — a category only appears here once it has a page.
// File paths under docs/components/ still mirror packages/ui/src/components'
// tier structure (atoms/molecules/organisms/templates); only this sidebar's
// grouping/labels differ from that.
const sidebars: SidebarsConfig = {
  docsSidebar: [
    'intro',
    {
      type: 'category',
      label: 'General',
      collapsed: false,
      items: [
        'components/atoms/tag',
        'components/atoms/typography',
        'components/atoms/button',
        'components/molecules/space',
      ],
    },
    {
      type: 'category',
      label: 'Data Entry',
      collapsed: false,
      items: [
        'components/atoms/select',
        'components/atoms/auto-complete',
        'components/atoms/mentions',
        'components/organisms/form',
        'components/organisms/tree-select',
        'components/atoms/segmented',
        'components/atoms/toggle-group',
        'components/atoms/rate',
        'components/atoms/cascader',
        'components/atoms/date-picker',
        'components/atoms/time-picker',
        'components/atoms/color-picker',
        'components/atoms/switch',
        'components/atoms/slider',
        'components/atoms/rich-text-editor',
        'components/atoms/code-editor',
        'components/atoms/input',
        'components/atoms/checkbox',
        'components/atoms/radio',
        'components/molecules/upload',
        'components/molecules/transfer',
      ],
    },
    {
      type: 'category',
      label: 'Data Display',
      collapsed: false,
      items: [
        'components/atoms/avatar',
        'components/organisms/image',
        'components/organisms/calendar',
        'components/atoms/badge',
        'components/atoms/popover',
        'components/atoms/tooltip',
        'components/molecules/card',
        'components/atoms/qr-code',
        'components/molecules/descriptions',
        'components/molecules/statistic',
        'components/molecules/timeline',
        'components/molecules/collapse',
        'components/molecules/reveals',
        'components/molecules/marquees',
        'components/organisms/list',
        'components/organisms/tree',
        'components/organisms/table',
        'components/organisms/swiper',
        'components/molecules/empty',
      ],
    },
    {
      type: 'category',
      label: 'Feedback',
      collapsed: false,
      items: [
        'components/molecules/alert',
        'components/molecules/popconfirm',
        'components/atoms/progress',
        'components/atoms/spin',
        'components/atoms/skeleton',
        'components/organisms/toast',
        'components/organisms/drawer',
        'components/organisms/modal',
        'components/organisms/tour',
        'components/templates/result',
      ],
    },
    {
      type: 'category',
      label: 'Navigation',
      collapsed: false,
      items: [
        'components/atoms/float-button',
        'components/molecules/anchor',
        'components/molecules/dropdown',
        'components/molecules/menu',
        'components/molecules/context-menu',
        'components/organisms/command-palette',
        'components/molecules/breadcrumb',
        'components/molecules/pagination',
        'components/molecules/steps',
        'components/molecules/tabs',
      ],
    },
    {
      type: 'category',
      label: 'Layout',
      collapsed: false,
      items: [
        'components/templates/layout',
        'components/atoms/divider',
        'components/templates/container',
        'components/templates/grid',
        'components/templates/page-header',
        'components/molecules/splitter',
        'components/molecules/scroll-area',
      ],
    },
  ],
};

export default sidebars;
