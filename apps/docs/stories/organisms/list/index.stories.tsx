import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button, List } from '@repo/ui';

interface Item {
  id: number;
  name: string;
  description: string;
}

const defaultData: Item[] = [
  { id: 1, name: '아이템 1', description: '첫 번째 아이템입니다.' },
  { id: 2, name: '아이템 2', description: '두 번째 아이템입니다.' },
  { id: 3, name: '아이템 3', description: '세 번째 아이템입니다.' },
  { id: 4, name: '아이템 4', description: '네 번째 아이템입니다.' },
  { id: 5, name: '아이템 5', description: '다섯 번째 아이템입니다.' },
];

const meta: Meta<typeof List<Item>> = {
  title: 'Data Display/List',
  component: List,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    loading: {
      control: { type: 'boolean' },
    },
    data: {
      control: { type: 'object' },
    },
    renderItem: {
      action: 'renderItem',
    },
    itemKey: {
      action: 'itemKey',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    loading: false,
    data: defaultData,
    itemKey: item => item.id,
    renderItem: item => (
      <div className="rounded-lg border p-4">
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-gray-600">{item.description}</p>
      </div>
    ),
  },
};

export const Empty: Story = {
  args: {
    loading: false,
    data: [],
    empty: (
      <div
        className="rounded-lg border border-dashed p-8 text-center
          text-gray-500"
      >
        No items to display.
      </div>
    ),
  },
};

export const TitleClassName: Story = {
  args: {
    title: 'Members',
    data: [],
    classNames: { title: 'text-sm font-normal' },
  },
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('heading', {
      name: 'Members',
    });

    // classNames.title is applied last, so it overrides the default size and weight.
    await expect(title).toHaveClass('text-sm', 'font-normal');
    await expect(title).not.toHaveClass('text-lg');
    await expect(title).not.toHaveClass('font-bold');
  },
};

const FETCH_MS = 20;
// Long enough for a repeated fetch to show up several times.
const SETTLE_MS = FETCH_MS * 10;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const failingFetch = fn();

const FailingList = ({ customRow = false }: { customRow?: boolean }) => {
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [online, setOnline] = useState(false);

  const next = async () => {
    failingFetch();
    setFailed(false);
    setLoading(true);
    await wait(FETCH_MS);

    if (online) {
      setCount(current => current + 1);
    } else {
      setFailed(true);
    }

    setLoading(false);
  };

  return (
    <div>
      <Button onClick={() => setOnline(true)}>Go online</Button>
      <Button onClick={() => setFailed(false)}>Clear error</Button>
      <List
        data={Array.from({ length: count }, (_, id) => id)}
        itemKey={id => id}
        renderItem={id => <div>Row {id + 1}</div>}
        scroll={{
          hasMore: count < 3,
          loading,
          loader: <div>Loading more</div>,
          error: failed && (customRow ? <p>Custom failure</p> : true),
          next,
        }}
      />
    </div>
  );
};

export const ScrollError: Story = {
  render: () => <FailingList />,
  beforeEach: () => {
    failingFetch.mockClear();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'Failed to load',
    );
    // The end stays in view, and the failed fetch is not repeated.
    await wait(SETTLE_MS);
    await expect(failingFetch).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(failingFetch).toHaveBeenCalledTimes(2));
    await canvas.findByRole('alert');
    await wait(SETTLE_MS);
    await expect(failingFetch).toHaveBeenCalledTimes(2);

    // A retry that succeeds resumes automatic loading up to the last page.
    await userEvent.click(canvas.getByRole('button', { name: 'Go online' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await canvas.findByText('Row 3');
    await wait(SETTLE_MS);
    await expect(failingFetch).toHaveBeenCalledTimes(4);
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
};

export const ScrollErrorCustomRow: Story = {
  render: () => <FailingList customRow />,
  beforeEach: () => {
    failingFetch.mockClear();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await canvas.findByText('Custom failure');
    await expect(
      canvas.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument();
    await wait(SETTLE_MS);
    await expect(failingFetch).toHaveBeenCalledTimes(1);

    // Clearing the error resumes automatic loading while the end is in view.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear error' }));
    await waitFor(() => expect(failingFetch).toHaveBeenCalledTimes(2));
  },
};

const pageFetch = fn();

const ShortPagesList = () => {
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);

  return (
    <List
      data={Array.from({ length: count }, (_, id) => id)}
      itemKey={id => id}
      renderItem={id => <div className="h-10">Row {id + 1}</div>}
      scroll={{
        hasMore: true,
        loading,
        loader: <div>Loading more</div>,
        next: async () => {
          pageFetch();
          setLoading(true);
          await wait(FETCH_MS);
          setCount(current => current + 5);
          setLoading(false);
        },
      }}
    />
  );
};

export const ScrollFillsViewport: Story = {
  parameters: { layout: 'padded' },
  render: () => <ShortPagesList />,
  beforeEach: () => {
    pageFetch.mockClear();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Pages shorter than the viewport keep loading until the end leaves it.
    await waitFor(() =>
      expect(
        canvas.getByRole('list').getBoundingClientRect().bottom,
      ).toBeGreaterThan(window.innerHeight),
    );
    await wait(SETTLE_MS);

    const calls = pageFetch.mock.calls.length;

    await expect(calls).toBeGreaterThan(1);
    await wait(SETTLE_MS);
    await expect(pageFetch).toHaveBeenCalledTimes(calls);
  },
};
