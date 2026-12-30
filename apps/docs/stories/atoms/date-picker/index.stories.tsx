'use client';

import { useEffect, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

import { Button, Config, DatePicker, type DateRange, koKR } from '@repo/ui';
import { cn } from '@repo/ui/utils';

const meta: Meta<typeof DatePicker> = {
  title: 'Data Entry/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    defaultValue: {
      description: 'Uncontrolled 모드의 초기 날짜',
    },
    value: {
      description: 'Controlled 모드의 날짜',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: props => (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        'w-80 p-6',
        'rounded-md border',
        'bg-gray-50',
      )}
    >
      <DatePicker {...props} />
    </div>
  ),
};

export const Controlled: Story = {
  args: {
    value: new Date(),
  },
  render: function Render({ value = new Date() }) {
    const [date, setDate] = useState(value);

    useEffect(() => {
      setDate(value);
    }, [value]);

    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-4',
          'w-80 p-6',
          'rounded-md border',
          'bg-gray-50',
        )}
      >
        <DatePicker value={date} onChange={next => next && setDate(next)} />
      </div>
    );
  },
};

export const WithTime: Story = {
  render: function Render() {
    const [date, setDate] = useState<Date>();

    return (
      <div className="w-80 rounded-md border p-6">
        <DatePicker
          showTime={{ minuteStep: 15 }}
          onChange={setDate}
          placeholder="Pick a date and time"
        />
        <p className="mt-3 text-sm">
          Selected: {date ? date.toLocaleString() : 'none'}
        </p>
      </div>
    );
  },
};

export const ExternalLabel: Story = {
  render: props => (
    <div className={cn('flex w-80 flex-col gap-2')}>
      <label htmlFor="due-date">Due date</label>
      <DatePicker
        {...props}
        id="due-date"
        aria-describedby="due-date-error"
        aria-invalid
      />
      <p id="due-date-error" className="text-sm text-destructive">
        Pick a date before Friday.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Due date',
    });

    await expect(trigger).toHaveAttribute('id', 'due-date');
    await expect(trigger).toHaveAccessibleDescription(
      'Pick a date before Friday.',
    );
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
  },
};

const openPopup = async (canvasElement: HTMLElement) => {
  await userEvent.click(within(canvasElement).getAllByRole('button')[0]!);

  const grid = await screen.findByRole('grid');

  await waitFor(() => expect(grid).toBeVisible());

  return grid;
};

const waitForClose = () =>
  waitFor(() => expect(screen.queryByRole('grid')).toBeNull());

const day = (name: RegExp) => screen.getByRole('button', { name });

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
const pickDate = fn();

/** March 10 to 20, 2026, without weekends. The limits carry a time of day. */
export const Limits: Story = {
  render: () => (
    <div className="w-80">
      <DatePicker
        minDate={new Date(2026, 2, 10, 23, 30)}
        maxDate={new Date(2026, 2, 20, 0, 5)}
        disabledDate={isWeekend}
        onChange={pickDate}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    pickDate.mockClear();

    // Today is not in March 2026, so the popup opens on the nearest month.
    const grid = await openPopup(canvasElement);

    await expect(grid).toHaveAccessibleName('March 2026');
    await expect(day(/March 9th/)).toBeDisabled();
    await expect(day(/March 10th/)).toBeEnabled();
    await expect(day(/March 14th/)).toBeDisabled();
    await expect(day(/March 20th/)).toBeEnabled();
    await expect(day(/March 21st/)).toBeDisabled();

    await userEvent.click(day(/March 9th/), { pointerEventsCheck: 0 });
    await expect(pickDate).not.toHaveBeenCalled();

    // The arrow keys skip the weekend and stop at the last day.
    day(/March 13th/).focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(day(/March 16th/)).toHaveFocus());
    day(/March 20th/).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(day(/March 20th/)).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(pickDate).toHaveBeenCalledTimes(1);
    await expect(pickDate).toHaveBeenCalledWith(new Date(2026, 2, 20));
    await waitForClose();
  },
};

/** The value is kept, but cannot be confirmed again with another time. */
export const ValueOutsideLimits: Story = {
  render: () => (
    <div className="w-80">
      <DatePicker
        showTime
        defaultValue={new Date(2026, 2, 5, 9, 30)}
        minDate={new Date(2026, 2, 10)}
        onChange={pickDate}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    pickDate.mockClear();

    const trigger = within(canvasElement).getByRole('button');

    await expect(trigger).toHaveTextContent('March 5th, 2026 09:30');
    await openPopup(canvasElement);
    await expect(day(/March 5th.*selected/)).toBeDisabled();
    await expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled();

    await userEvent.click(day(/March 10th/));
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    await expect(pickDate).toHaveBeenCalledWith(new Date(2026, 2, 10, 9, 30));
  },
};

const pickRange = fn();
const march = (start: number, end: number): DateRange => ({
  start: new Date(2026, 2, start),
  end: new Date(2026, 2, end),
});

export const Range: Story = {
  render: () => (
    <div className="w-80">
      <DatePicker.Range defaultValue={march(3, 5)} onChange={pickRange} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    pickRange.mockClear();

    const trigger = within(canvasElement).getByRole('button');

    await expect(trigger).toHaveTextContent('Mar 3, 2026 – Mar 5, 2026');
    await openPopup(canvasElement);
    await expect(day(/March 3rd, 2026, start date$/)).toBeVisible();
    await expect(day(/March 4th, 2026, in range$/)).toBeVisible();
    await expect(day(/March 5th, 2026, end date$/)).toBeVisible();
    await expect(screen.getByText('Choose a start date')).toBeVisible();

    // A first day alone is not reported, and Escape discards it.
    await userEvent.click(day(/March 18th/));
    await expect(day(/March 18th, 2026, start date$/)).toBeVisible();
    await expect(screen.getByText('Choose an end date')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitForClose();
    await expect(pickRange).not.toHaveBeenCalled();
    await expect(trigger).toHaveTextContent('Mar 3, 2026 – Mar 5, 2026');

    // The second day can come first.
    await openPopup(canvasElement);
    await expect(screen.getByText('Choose a start date')).toBeVisible();
    await userEvent.click(day(/March 18th/));
    await userEvent.click(day(/March 12th/));
    await expect(pickRange).toHaveBeenCalledTimes(1);
    await expect(pickRange).toHaveBeenLastCalledWith(march(12, 18));
    await waitForClose();
    await waitFor(() => expect(trigger).toHaveFocus());

    // By keyboard: the same day twice, then a range across two weeks.
    await openPopup(canvasElement);
    day(/March 12th/).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Enter}');
    await expect(pickRange).toHaveBeenLastCalledWith(march(12, 12));
    await waitForClose();
    await openPopup(canvasElement);
    await expect(day(/March 12th, 2026, start date, end date$/)).toBeVisible();
    day(/March 12th/).focus();
    await userEvent.keyboard('{Enter}{ArrowDown}');
    await waitFor(() => expect(day(/March 19th/)).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(pickRange).toHaveBeenLastCalledWith(march(12, 19));
    await expect(pickRange).toHaveBeenCalledTimes(3);
  },
};

/** March 16 and 17 are taken, so no range can contain them. */
export const RangeWithLimits: Story = {
  render: function Render() {
    const [range, setRange] = useState<DateRange | null>(null);

    return (
      <div className="flex w-80 flex-col gap-3">
        <DatePicker.Range
          value={range}
          minDate={new Date(2026, 2, 10)}
          maxDate={new Date(2026, 2, 25)}
          disabledDate={date => date.getDate() === 16 || date.getDate() === 17}
          onChange={next => {
            pickRange(next);
            setRange(next);
          }}
        />
        <Button onClick={() => setRange(null)}>Clear</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    pickRange.mockClear();

    const [trigger, clear] = within(canvasElement).getAllByRole('button');

    await openPopup(canvasElement);
    await expect(day(/March 9th/)).toBeDisabled();
    await expect(day(/March 16th/)).toBeDisabled();
    await expect(day(/March 26th/)).toBeDisabled();

    // March 20 is past the taken days, so it starts a new range.
    await userEvent.click(day(/March 12th/));
    await userEvent.click(day(/March 20th/));
    await expect(pickRange).not.toHaveBeenCalled();
    await expect(day(/March 20th, 2026, start date$/)).toBeVisible();
    await userEvent.click(day(/March 24th/));
    await expect(pickRange).toHaveBeenCalledWith(march(20, 24));
    await waitForClose();

    await userEvent.click(clear!);
    await expect(trigger).toHaveTextContent('Pick a date range');
  },
};

export const RangeInKorean: Story = {
  render: () => (
    <Config locale={koKR}>
      <div className="w-80">
        <DatePicker.Range defaultValue={march(3, 5)} />
      </div>
    </Config>
  ),
  play: async ({ canvasElement }) => {
    const grid = await openPopup(canvasElement);

    await expect(grid).toHaveAccessibleName('2026년 3월');
    await expect(day(/2026년 3월 3일.*시작일$/)).toBeVisible();
    await expect(day(/2026년 3월 4일.*기간에 포함됨$/)).toBeVisible();
    await expect(
      screen.getByRole('navigation', { name: '달 이동' }),
    ).toBeVisible();
    await expect(day(/^다음 달로 이동$/)).toBeVisible();
    await expect(screen.getByText('시작일을 선택하세요')).toBeVisible();
  },
};
