import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { UserRound } from 'lucide-react';
import { expect } from 'storybook/test';

import { Config, Steps, koKR } from '@repo/ui';

const items = [
  { title: 'Account', description: 'Create your account' },
  { title: 'Profile', description: 'Add your details' },
  { title: 'Review', description: 'Confirm and submit' },
];

const meta: Meta<typeof Steps> = {
  title: 'Navigation/Steps',
  component: Steps,
  args: { items, current: 1 },
  argTypes: {
    orientation: { control: 'radio', options: ['horizontal', 'vertical'] },
    classNames: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const First: Story = { args: { current: 0 } };

export const Last: Story = { args: { current: 2 } };

export const Vertical: Story = { args: { orientation: 'vertical' } };

export const Error: Story = {
  args: {
    items: [items[0]!, { ...items[1]!, status: 'error' }, items[2]!],
  },
};

export const CustomIcon: Story = {
  args: {
    items: [
      { ...items[0]!, icon: <UserRound className="size-4" /> },
      ...items.slice(1),
    ],
  },
};

export const RightToLeft: Story = { args: { dir: 'rtl' } };

export const Dark: Story = {
  render: args => (
    <div className="dark bg-background p-6 text-foreground">
      <Steps {...args} />
    </div>
  ),
};

export const ErrorIndicatorColor: Story = {
  args: {
    items: [items[0]!, { ...items[1]!, status: 'error' }, items[2]!],
  },
  play: async ({ canvasElement }) => {
    const indicator = canvasElement.querySelectorAll(
      '[data-slot="steps-indicator"]',
    )[1]!;

    // The icon is drawn in the indicator's text colour on the destructive fill.
    await expect(getComputedStyle(indicator).color).toBe('rgb(255, 255, 255)');
  },
};

const statusTexts = (canvasElement: HTMLElement) =>
  Array.from(
    canvasElement.querySelectorAll('[data-slot="steps-item"] .sr-only'),
    span => span.textContent,
  );

const statusItems = [
  items[0]!,
  items[1]!,
  items[2]!,
  { title: 'Failed', status: 'error' as const },
];

export const StatusText: Story = {
  name: 'Status text follows the locale',
  args: { items: statusItems },
  play: async ({ canvasElement }) => {
    await expect(statusTexts(canvasElement)).toEqual([
      'Completed',
      'Current step',
      'Upcoming',
      'Error',
    ]);
  },
};

export const StatusTextKorean: Story = {
  name: 'Status text in koKR, with one word overridden',
  args: { items: statusItems },
  render: props => (
    <Config locale={koKR}>
      <Steps {...props} />
      <Config locale={{ Steps: { current: '진행 중' } }}>
        <Steps {...props} aria-label="Override" />
      </Config>
    </Config>
  ),
  play: async ({ canvasElement }) => {
    const [korean, overridden] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-slot="steps"]'),
    );

    await expect(statusTexts(korean!)).toEqual([
      '완료',
      '현재 단계',
      '예정',
      '오류',
    ]);
    await expect(statusTexts(overridden!)).toEqual([
      '완료',
      '진행 중',
      '예정',
      '오류',
    ]);
  },
};
