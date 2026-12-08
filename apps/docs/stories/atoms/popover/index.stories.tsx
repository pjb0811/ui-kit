import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button, Config, DatePicker, Popover } from '@repo/ui';
import { cn } from '@repo/ui/utils';

const meta: Meta<typeof Popover> = {
  title: 'Data Display/Popover',
  component: Popover,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    title: {
      control: { type: 'text' },
    },
    content: {
      control: { type: 'text' },
    },
    placement: {
      control: {
        type: 'select',
        options: [
          'top',
          'left',
          'right',
          'bottom',
          'topLeft',
          'topRight',
          'bottomLeft',
          'bottomRight',
          'leftTop',
          'leftBottom',
          'rightTop',
          'rightBottom',
        ],
      },
    },
  },
  render: props => (
    <div
      className={cn(
        'flex items-center justify-center',
        'w-80 p-10',
        'rounded-md border',
      )}
    >
      <Popover {...props} />
    </div>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: (
      <div className="mb-2 text-sm font-medium text-foreground">Title</div>
    ),
    content: (
      <p className="text-sm text-muted-foreground">
        간단한 컨텐츠 영역입니다. 원하는 내용을 넣어보세요.
      </p>
    ),
    children: <Button>Open Popover</Button>,
  },
};

export const Controlled: Story = {
  render: function ControlledPopover() {
    const [open, setOpen] = useState(false);

    return (
      <Popover
        title="Controlled popover"
        open={open}
        onOpenChange={setOpen}
        content={<Button onClick={() => setOpen(false)}>Close popup</Button>}
      >
        <Button>Toggle controlled</Button>
      </Popover>
    );
  },
};

export const Disabled: Story = {
  args: {
    ...Default.args,
    children: <Button disabled>Disabled trigger</Button>,
  },
};

const popupCount = () =>
  document.body.querySelectorAll('[data-slot="popover-content"]').length;

export const DisabledProp: Story = {
  name: 'Disabled prop keeps it closed',
  args: {
    ...Default.args,
    disabled: true,
    onOpenChange: fn(),
    children: <Button>Disabled popover</Button>,
  },
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button');

    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await expect(popupCount()).toBe(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

export const DisabledNonButtonKeyboard: Story = {
  name: 'Disabled non-button trigger ignores Enter',
  args: {
    ...Default.args,
    disabled: true,
    onOpenChange: fn(),
    children: <span>Disabled span</span>,
  },
  play: async ({ args, canvasElement }) => {
    within(canvasElement).getByText('Disabled span').focus();
    await userEvent.keyboard('{Enter}');
    await expect(popupCount()).toBe(0);
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

export const DisabledControlledOpen: Story = {
  name: 'Disabled overrides a controlled open',
  args: { ...Default.args, disabled: true, open: true },
  play: async () => {
    await expect(popupCount()).toBe(0);
  },
};

export const DisablingCloses: Story = {
  name: 'Disabling an open popover closes it',
  render: function Render() {
    const [disabled, setDisabled] = useState(false);

    return (
      <Popover
        content="Content"
        disabled={disabled}
        // Disables without a press outside, which would close it anyway.
        onOpenChange={open => {
          if (open) {
            setTimeout(() => setDisabled(true), 300);
          }
        }}
      >
        <Button>Open</Button>
      </Popover>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
    await waitFor(() => expect(popupCount()).toBe(1));
    await waitFor(() => expect(popupCount()).toBe(0));
  },
};

export const NonButtonTrigger: Story = {
  args: {
    ...Default.args,
    children: <span>Open from span</span>,
  },
};

export const ThemedDatePicker: Story = {
  render: () => (
    <Config theme={{ dark: 'dark' }}>
      <DatePicker />
    </Config>
  ),
};

export const Collision: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="p-2">
      <Popover
        placement="top"
        title="Flipped popup"
        content="Near the top edge"
      >
        <Button>Open near edge</Button>
      </Popover>
    </div>
  ),
};
