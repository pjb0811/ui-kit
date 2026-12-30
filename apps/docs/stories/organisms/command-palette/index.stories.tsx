import { useEffect, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FilePlus, FolderOpen, Palette, Save } from 'lucide-react';
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from 'storybook/test';

import {
  Button,
  CommandPalette,
  type CommandPaletteItem,
  type CommandPaletteProps,
  Config,
  Form,
  Modal,
} from '@repo/ui';

const items: CommandPaletteItem[] = [
  {
    key: 'new',
    label: 'New file',
    group: 'File',
    icon: <FilePlus />,
    shortcut: 'Ctrl+N',
  },
  {
    key: 'open',
    label: 'Open file',
    group: 'File',
    icon: <FolderOpen />,
    keywords: ['browse'],
    shortcut: 'Ctrl+O',
  },
  {
    key: 'save',
    label: 'Save all',
    group: 'File',
    icon: <Save />,
    disabled: true,
  },
  {
    key: 'theme',
    label: 'Change theme',
    group: 'View',
    icon: <Palette />,
    keywords: ['dark', 'light'],
  },
  { key: 'sidebar', label: 'Toggle sidebar', group: 'View' },
];

const meta: Meta<typeof CommandPalette> = {
  title: 'Navigation/CommandPalette',
  component: CommandPalette,
  args: {
    items,
    trigger: <Button variant="outlined">Open commands</Button>,
    onSelect: fn(),
    onOpenChange: fn(),
    onQueryChange: fn(),
  },
  argTypes: {
    trigger: { control: false },
    container: { control: false },
    filterItem: { control: false },
    loading: { control: { type: 'boolean' } },
    title: { control: { type: 'text' } },
    searchLabel: { control: { type: 'text' } },
    placeholder: { control: { type: 'text' } },
    emptyText: { control: { type: 'text' } },
    loadingText: { control: { type: 'text' } },
    notice: { control: { type: 'text' } },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const openPalette = async (canvasElement: HTMLElement) => {
  await userEvent.click(
    within(canvasElement).getByRole('button', { name: 'Open commands' }),
  );

  const input = await screen.findByRole('combobox');

  await waitFor(() => expect(input).toHaveFocus());
  await waitFor(() => expect(input).toBeVisible());

  return input;
};

const waitForClose = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

const highlighted = () => document.querySelector('[data-highlighted]');

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const input = await openPalette(canvasElement);

    await expect(
      screen.getByRole('dialog', { name: 'Command palette' }),
    ).toBeVisible();
    await expect(input).toHaveAccessibleName('Search commands');
    await expect(input).toHaveAttribute(
      'aria-controls',
      screen.getByRole('listbox').id,
    );
    await expect(screen.getByRole('group', { name: 'File' })).toBeVisible();
    await waitFor(() => expect(highlighted()).toHaveTextContent('New file'));

    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(highlighted()).toHaveTextContent('Open file'));
    await expect(input).toHaveAttribute(
      'aria-activedescendant',
      highlighted()!.id,
    );
    await expect(args.onSelect).not.toHaveBeenCalled();

    // A second Enter during the closing transition runs nothing.
    await userEvent.keyboard('{Enter}{Enter}');
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await expect(args.onSelect).toHaveBeenCalledWith('open', items[1]);
    await expect(args.onQueryChange).not.toHaveBeenCalled();
    await waitForClose();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() =>
      expect(within(canvasElement).getByRole('button')).toHaveFocus(),
    );
  },
};

export const SearchAndReset: Story = {
  play: async ({ canvasElement, args }) => {
    const input = await openPalette(canvasElement);

    // `dark` is only a keyword, and its group is the only one left.
    await userEvent.type(input, 'DARK');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
    await expect(screen.queryByRole('group', { name: 'File' })).toBeNull();
    await waitFor(() =>
      expect(highlighted()).toHaveTextContent('Change theme'),
    );

    // Shortcut hints are not searched.
    await userEvent.clear(input);
    await userEvent.type(input, 'ctrl');
    await expect(await screen.findByText('No results found.')).toBeVisible();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).not.toHaveBeenCalled();
    await expect(screen.getByRole('dialog')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await waitForClose();
    await expect(args.onQueryChange).toHaveBeenLastCalledWith('ctrl');

    await expect(await openPalette(canvasElement)).toHaveValue('');
    await expect(args.onQueryChange).toHaveBeenLastCalledWith('');
    await expect(screen.getAllByRole('option')).toHaveLength(5);
  },
};

export const PointerAndDisabled: Story = {
  play: async ({ canvasElement, args }) => {
    const input = await openPalette(canvasElement);
    const disabled = screen.getByRole('option', { name: /Save all/ });

    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await userEvent.type(input, 'save', { skipClick: true });
    await waitFor(() => expect(highlighted()).toHaveTextContent('Save all'));
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).not.toHaveBeenCalled();
    await expect(screen.getByRole('dialog')).toBeVisible();

    await userEvent.clear(input);
    await userEvent.click(screen.getByText('View'));
    await expect(input).toHaveFocus();
    await userEvent.click(
      await screen.findByRole('option', { name: 'Toggle sidebar' }),
    );
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await expect(args.onSelect).toHaveBeenCalledWith('sidebar', items[4]);
    await waitForClose();
  },
};

const submitForm = fn();

/** Neither Enter nor IME confirmation submits the form around the palette. */
export const InsideForm: Story = {
  render: function Render(args) {
    const [container, setContainer] = useState<HTMLElement | null>(null);

    return (
      <Form
        onSubmit={event => {
          event.preventDefault();
          submitForm();
        }}
      >
        <Form.Field name="command" label="Command" required>
          <CommandPalette {...args} container={container ?? undefined} />
        </Form.Field>
        <div ref={setContainer} />
      </Form>
    );
  },
  play: async ({ canvasElement, args }) => {
    submitForm.mockClear();

    const input = await openPalette(canvasElement);

    await expect(canvasElement.querySelector('form')).toContainElement(input);
    await expect(input).toHaveAccessibleName('Search commands');
    await expect(input).not.toBeRequired();

    await fireEvent.compositionStart(input);
    await fireEvent.change(input, { target: { value: '새' } });
    await fireEvent.keyDown(input, {
      key: 'Enter',
      keyCode: 229,
      which: 229,
      isComposing: true,
    });
    await fireEvent.compositionEnd(input);
    await expect(args.onSelect).not.toHaveBeenCalled();

    await userEvent.clear(input);
    await userEvent.type(input, 'zzz{Enter}');
    await userEvent.clear(input);
    await userEvent.type(input, 'open{Enter}');
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await expect(submitForm).not.toHaveBeenCalled();
  },
};

const WithShortcut = (args: CommandPaletteProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !event.isComposing
      ) {
        event.preventDefault();
        setOpen(value => !value);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <CommandPalette
      {...args}
      open={open}
      onOpenChange={setOpen}
      query={query}
      onQueryChange={setQuery}
    />
  );
};

/** The caller registers Ctrl/Cmd+K and keeps the last search. */
export const Controlled: Story = {
  args: { trigger: undefined },
  render: args => <WithShortcut {...args} />,
  play: async () => {
    await userEvent.keyboard('{Control>}k{/Control}');

    const input = await screen.findByRole('combobox');

    await userEvent.type(input, 'theme');
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitForClose();

    await userEvent.keyboard('{Meta>}k{/Meta}');
    await expect(await screen.findByRole('combobox')).toHaveValue('theme');
  },
};

const paths = Array.from(
  { length: 20000 },
  (_, index) => `packages/app/src/module-${index}/index.ts`,
);

const FileFinder = (args: CommandPaletteProps) => {
  const [query, setQuery] = useState('');

  return (
    <CommandPalette
      {...args}
      title="Open file"
      searchLabel="Search files"
      placeholder="File name..."
      // Words in any order, which the built-in search would not match.
      items={paths
        .filter(path => query.split(' ').every(word => path.includes(word)))
        .slice(0, 50)
        .map(path => ({ key: path, label: path }))}
      filterItem={false}
      onQueryChange={setQuery}
      notice="The file list is incomplete. Some folders could not be read."
    />
  );
};

/** The caller filters 20,000 paths and passes the first 50 matches. */
export const CallerFiltered: Story = {
  render: args => <FileFinder {...args} />,
  play: async ({ canvasElement, args }) => {
    const input = await openPalette(canvasElement);

    await expect(screen.getAllByRole('option')).toHaveLength(50);
    await expect(screen.getByText(/The file list is incomplete/)).toBeVisible();

    await userEvent.type(input, 'index module-19999');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
    await waitFor(() =>
      expect(highlighted()).toHaveTextContent('module-19999'),
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith(
      paths[19999],
      expect.objectContaining({ key: paths[19999] }),
    );
  },
};

export const Loading: Story = {
  render: function Render(args) {
    const [isLoading, setIsLoading] = useState(true);

    return (
      <CommandPalette
        {...args}
        items={isLoading ? [] : items}
        loading={isLoading}
        loadingText="Loading commands..."
        notice={
          isLoading && (
            <Button size="small" onClick={() => setIsLoading(false)}>
              Finish loading
            </Button>
          )
        }
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    await openPalette(canvasElement);
    await expect(await screen.findByText('Loading commands...')).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Finish loading' }),
    );
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(5));
    await expect(screen.queryByText('Loading commands...')).toBeNull();
    await waitFor(() => expect(highlighted()).toHaveTextContent('New file'));
  },
};

/** Escape closes only the palette, and a command can open another dialog. */
export const NestedOverlays: Story = {
  render: function Render(args) {
    const [isOuterOpen, setIsOuterOpen] = useState(false);
    const [isResultOpen, setIsResultOpen] = useState(false);

    return (
      <>
        <Button onClick={() => setIsOuterOpen(true)}>Open settings</Button>
        <Modal
          open={isOuterOpen}
          title="Settings"
          footer={null}
          onCancel={() => setIsOuterOpen(false)}
        >
          <CommandPalette {...args} onSelect={() => setIsResultOpen(true)} />
        </Modal>
        <Modal
          open={isResultOpen}
          title="New file"
          onOk={() => setIsResultOpen(false)}
          onCancel={() => setIsResultOpen(false)}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));

    const settings = await screen.findByRole('dialog', { name: 'Settings' });

    await openPalette(settings);
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Command palette' }),
      ).toBeNull(),
    );
    await expect(settings).toBeVisible();

    await openPalette(settings);
    await userEvent.keyboard('{Enter}');

    const result = await screen.findByRole('dialog', { name: 'New file' });

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Command palette' }),
      ).toBeNull(),
    );
    await waitFor(() =>
      expect(result).toContainElement(document.activeElement as HTMLElement),
    );
  },
};

export const DarkRtl: Story = {
  args: {
    items: [
      { key: 'new', label: 'ملف جديد', group: 'ملف', shortcut: 'Ctrl+N' },
      { key: 'theme', label: 'تغيير السمة', group: 'عرض' },
    ],
    notice: 'القائمة غير مكتملة',
  },
  decorators: [
    Story => (
      <Config direction="rtl" theme={{ dark: 'dark' }}>
        <Story />
      </Config>
    ),
  ],
  play: async ({ canvasElement }) => {
    await openPalette(canvasElement);

    const dialog = screen.getByRole('dialog');

    await expect(getComputedStyle(dialog).direction).toBe('rtl');
    await expect(dialog.closest('.dark, [data-theme="dark"]')).not.toBeNull();
  },
};
