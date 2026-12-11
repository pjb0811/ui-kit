import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ChevronDown } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button, Dropdown } from '@repo/ui';

const meta: Meta<typeof Dropdown> = {
  title: 'Navigation/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    trigger: {
      control: { type: 'select' },
      options: ['hover', 'click'],
    },
    open: {
      control: { type: 'boolean' },
    },
    menu: {
      control: { type: 'object' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { key: 'profile', label: 'Profile' },
  {
    key: 'account',
    label: 'Account',
    children: [
      { key: 'settings', label: 'Settings' },
      { key: 'logout', label: 'Log out' },
    ],
  },
  { key: 'archived', label: 'Archived', disabled: true },
];

// The popup is portaled to the body, outside the story canvas.
const page = within(document.body);

const isClosed = () =>
  waitFor(() => expect(page.queryByRole('menu')).toBeNull());

export const Default: Story = {
  args: {
    trigger: 'hover',
    menu: { items, onClick: fn() },
  },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <Button variant="outlined">
          Menu
          <ChevronDown className="h-4 w-4" />
        </Button>
      </Dropdown>
    </div>
  ),
};

export const Click: Story = {
  args: {
    ...Default.args,
    trigger: 'click',
  },
  render: Default.render,
};

export const ClickCloses: Story = {
  name: 'Click trigger closes on select and Escape',
  args: {
    trigger: 'click',
    menu: { items, onClick: fn() },
  },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <span>Open menu</span>
      </Dropdown>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Open menu',
    });

    // Selecting a leaf item reports it and closes the menu.
    await userEvent.click(trigger);
    await userEvent.click(
      await page.findByRole('menuitem', { name: 'Profile' }),
    );
    await expect(args.menu?.onClick).toHaveBeenCalledTimes(1);
    await expect(args.menu?.onClick).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'profile', keyPath: ['profile'] }),
    );
    await isClosed();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Escape closes the menu and returns focus to the trigger.
    await userEvent.click(trigger);
    await page.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await isClosed();
    await expect(trigger).toHaveFocus();
  },
};

export const SingleTabStop: Story = {
  name: 'A Button child is the only trigger element',
  args: { trigger: 'click', menu: { items } },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <Button>Menu</Button>
      </Dropdown>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');

    await expect(buttons).toHaveLength(1);
    await expect(buttons[0]).toHaveAttribute('data-slot', 'button');
    await expect(buttons[0]).toHaveAttribute('aria-haspopup', 'menu');

    // The button is the only tab stop: no wrapper is focusable.
    const tabStops = canvasElement.querySelectorAll(
      'button, [tabindex]:not([tabindex="-1"])',
    );

    await expect(tabStops).toHaveLength(1);
    await expect(tabStops[0]).toBe(buttons[0]);
  },
};

export const TextChild: Story = {
  name: 'A text child is wrapped in a Button',
  args: { trigger: 'click', menu: { items } },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>Actions</Dropdown>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Actions',
    });

    await expect(trigger).toHaveAttribute('data-slot', 'button');
    await userEvent.click(trigger);
    await expect(await page.findByRole('menu')).toBeVisible();
  },
};

export const KeyboardSubmenu: Story = {
  name: 'Keyboard opens submenus and Escape closes one level',
  args: { trigger: 'click', menu: { items, onClick: fn() } },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <Button>Menu</Button>
      </Dropdown>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Menu',
    });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(page.getByRole('menuitem', { name: 'Profile' })).toHaveFocus(),
    );

    await userEvent.keyboard('{ArrowDown}');
    await expect(page.getByRole('menuitem', { name: 'Account' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(page.getByRole('menuitem', { name: 'Settings' })).toHaveFocus(),
    );
    await expect(page.getAllByRole('menu')).toHaveLength(2);

    // Escape closes only the submenu and returns focus to its trigger.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.getAllByRole('menu')).toHaveLength(1));
    await expect(page.getByRole('menuitem', { name: 'Account' })).toHaveFocus();

    // An item with children opens its submenu and is not reported.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(page.getByRole('menuitem', { name: 'Settings' })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.menu?.onClick).toHaveBeenCalledTimes(1);
    await expect(args.menu?.onClick).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'logout',
        keyPath: ['account', 'logout'],
      }),
    );
    await isClosed();
    await expect(trigger).toHaveFocus();
  },
};

export const NotClipped: Story = {
  name: 'Not clipped by an overflow-hidden ancestor',
  args: { trigger: 'click', menu: { items } },
  render: props => (
    <div
      data-testid="clip"
      className="h-12 w-40 overflow-hidden rounded-md border p-1"
    >
      <Dropdown {...props}>
        <Button size="small">Menu</Button>
      </Dropdown>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const clip = within(canvasElement).getByTestId('clip');

    await userEvent.click(within(clip).getByRole('button', { name: 'Menu' }));

    const popup = await page.findByRole('menu');
    const popupRect = popup.getBoundingClientRect();

    await expect(clip.contains(popup)).toBe(false);
    await expect(popupRect.bottom).toBeGreaterThan(
      clip.getBoundingClientRect().bottom,
    );
    await expect(page.getByRole('menuitem', { name: 'Profile' })).toBeVisible();
  },
};

export const HoverOpens: Story = {
  name: 'Hover trigger opens on pointer hover',
  args: { trigger: 'hover', menu: { items } },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <Button>Menu</Button>
      </Dropdown>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.hover(
      within(canvasElement).getByRole('button', { name: 'Menu' }),
    );
    await expect(await page.findByRole('menu')).toBeVisible();
  },
};

export const Disabled: Story = {
  name: 'Disabled does not open',
  args: {
    trigger: 'click',
    disabled: true,
    onOpenChange: fn(),
    menu: { items },
  },
  render: props => (
    <div className="p-8">
      <Dropdown {...props}>
        <Button>Menu</Button>
      </Dropdown>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Menu' }),
      { pointerEventsCheck: 0 },
    );
    await expect(page.queryByRole('menu')).toBeNull();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};
