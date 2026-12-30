import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';

import { Progress } from '@repo/ui';

const meta: Meta<typeof Progress> = {
  title: 'Feedback/Progress',
  component: Progress,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 100 } },
    classNames: { table: { disable: true } },
  },
  render: props => (
    <div className="flex size-64 items-center justify-center">
      <Progress {...props} />
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: 50,
  },
};

export const Vertical: Story = {
  args: {
    value: 50,
    orientation: 'vertical',
  },
};

export const Indeterminate: Story = {
  args: {
    value: null,
    'aria-label': 'Loading',
  },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar');

    await expect(bar).not.toHaveAttribute('aria-valuenow');
    await expect(bar).toHaveAttribute('aria-valuetext', 'In progress');
    await expect(
      getComputedStyle(bar.querySelector('[data-slot="progress-indicator"]')!)
        .animationName,
    ).toBe('progress-inline');
  },
};

export const IndeterminateVertical: Story = {
  args: {
    value: null,
    orientation: 'vertical',
    'aria-label': 'Loading',
  },
};
