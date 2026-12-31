import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';

import {
  Config,
  Table,
  type TableColumn,
  type TableSort,
  Tag,
  koKR,
} from '@repo/ui';

interface Person {
  id: number;
  name: string;
  role: string;
  status: 'Active' | 'Away';
}

const people: Person[] = [
  { id: 1, name: 'Ada Lovelace', role: 'Mathematician', status: 'Active' },
  { id: 2, name: 'Alan Turing', role: 'Computer scientist', status: 'Away' },
  { id: 3, name: 'Grace Hopper', role: 'Computer scientist', status: 'Active' },
  { id: 4, name: 'Katherine Johnson', role: 'Mathematician', status: 'Active' },
  {
    id: 5,
    name: 'Margaret Hamilton',
    role: 'Software engineer',
    status: 'Away',
  },
];

const columns: TableColumn<Person>[] = [
  { key: 'name', title: 'Name', dataIndex: 'name' },
  { key: 'role', title: 'Role', dataIndex: 'role' },
  {
    key: 'status',
    title: 'Status',
    render: person => (
      <Tag color={person.status === 'Active' ? 'green' : 'default'}>
        {person.status}
      </Tag>
    ),
  },
];

const meta: Meta<typeof Table<Person>> = {
  title: 'Data Display/Table',
  component: Table,
  parameters: { layout: 'padded' },
  args: {
    columns,
    data: people,
    rowKey: person => person.id,
    caption: 'People',
  },
  argTypes: {
    size: { control: 'select', options: ['small', 'middle', 'large'] },
    bordered: { control: 'boolean' },
    striped: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    loading: { control: 'boolean' },
    maxHeight: {
      control: 'number',
      description: '행이 스크롤되기 시작하는 높이. 헤더는 고정',
    },
    selection: { description: '행 선택. `rowKey`가 필요' },
    sort: { description: '정렬된 열 (제어)' },
    defaultSort: { description: '처음 정렬된 열 (비제어)' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const BorderedAndStriped: Story = {
  args: { bordered: true, striped: true, size: 'small' },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Empty: Story = {
  args: { data: [], empty: 'No people found.' },
};

export const Paginated: Story = {
  args: { pagination: { defaultPageSize: 2, showSizeChanger: true } },
};

export const ControlledPagination: Story = {
  render: function Render(args) {
    const [page, setPage] = useState(1);

    return (
      <div className="space-y-4">
        <p>Page {page}</p>
        <Table
          {...args}
          pagination={{ page, pageSize: 2, onChange: setPage }}
        />
      </div>
    );
  },
};

export const ServerPagination: Story = {
  args: {
    data: people.slice(0, 2),
    pagination: { mode: 'server', total: people.length, pageSize: 2 },
  },
};

const refetchRows = Array.from({ length: 50 }, (_, index) => ({
  id: index + 1,
  name: `row ${index + 1}`,
}));
const refetchColumns: TableColumn<(typeof refetchRows)[number]>[] = [
  { key: 'name', title: 'Name', dataIndex: 'name' },
];

export const ClientRefetchKeepsPage: Story = {
  name: 'Client mode: empty data while refetching keeps the page',
  render: function Render() {
    const [data, setData] = useState(refetchRows);

    return (
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          onClick={() => {
            setData([]);
            setTimeout(() => setData(refetchRows), 100);
          }}
        >
          Refetch
        </button>
        <span>rows: {data.length}</span>
        <Table
          columns={refetchColumns}
          data={data}
          rowKey={row => row.id}
          pagination
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Page 5' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Refetch' }));
    await canvas.findByText('rows: 0');
    await canvas.findByText('rows: 50');
    await expect(
      canvas.getByRole('button', { name: 'Page 5' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByText('row 41')).toBeInTheDocument();
  },
};

export const ServerRefetchKeepsPage: Story = {
  name: 'Server mode: missing total while refetching keeps the page',
  render: function Render() {
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState<number | undefined>(50);

    return (
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          onClick={() => {
            setTotal(undefined);
            setTimeout(() => setTotal(50), 100);
          }}
        >
          Refetch
        </button>
        <span>total: {total ?? 'loading'}</span>
        <span>consumer page: {page}</span>
        <Table
          columns={refetchColumns}
          data={refetchRows.slice((page - 1) * 10, page * 10)}
          rowKey={row => row.id}
          pagination={{
            mode: 'server',
            total,
            onChange: setPage,
          }}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Page 5' }));
    await canvas.findByText('consumer page: 5');
    await userEvent.click(canvas.getByRole('button', { name: 'Refetch' }));
    await canvas.findByText('total: loading');
    await canvas.findByText('total: 50');
    await expect(
      canvas.getByRole('button', { name: 'Page 5' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByText('consumer page: 5')).toBeInTheDocument();
  },
};

interface Score {
  id: string;
  name: string;
  score: number | null;
  level: 'low' | 'middle' | 'high';
}

const scores: Score[] = [
  { id: 'a', name: 'item 10', score: 9, level: 'high' },
  { id: 'b', name: 'item 2', score: null, level: 'low' },
  { id: 'c', name: 'Item 1', score: 100, level: 'middle' },
  { id: 'd', name: 'item 3', score: 20, level: 'low' },
];
const LEVELS = ['low', 'middle', 'high'];
const scoreColumns: TableColumn<Score>[] = [
  { key: 'name', title: 'Name', dataIndex: 'name', sortable: true },
  {
    key: 'score',
    title: 'Score',
    dataIndex: 'score',
    align: 'right',
    sortable: true,
  },
  {
    key: 'level',
    title: 'Level',
    dataIndex: 'level',
    sortable: (a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level),
  },
  { key: 'id', title: 'Id', dataIndex: 'id' },
];

// The text of every row's cell in the given column.
const columnText = (canvasElement: HTMLElement, column: number) =>
  Array.from(
    canvasElement.querySelectorAll('[data-slot="table-row"]'),
    row =>
      row.querySelectorAll('[data-slot="table-cell"]')[column]?.textContent,
  );

export const Sorting: Story = {
  render: () => (
    <Table
      caption="Scores"
      columns={scoreColumns}
      data={scores}
      rowKey={row => row.id}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const ids = () => columnText(canvasElement, 3)?.join('');
    const header = (name: string) => canvas.getByRole('columnheader', { name });
    const button = (name: string) => canvas.getByRole('button', { name });

    await expect(ids()).toBe('abcd');
    await expect(header('Score')).not.toHaveAttribute('aria-sort');
    await expect(canvas.queryByRole('button', { name: 'Id' })).toBeNull();

    // Numbers by size, with the empty value last in both directions.
    await userEvent.click(button('Score'));
    await expect(ids()).toBe('adcb');
    await expect(header('Score')).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(button('Score'));
    await expect(ids()).toBe('cdab');
    await expect(header('Score')).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(button('Score'));
    await expect(ids()).toBe('abcd');
    await expect(header('Score')).not.toHaveAttribute('aria-sort');

    // By keyboard, as text with numbers in natural order.
    button('Name').focus();
    await userEvent.keyboard('{Enter}');
    await expect(ids()).toBe('cbda');

    // Another column starts over; equal rows keep their order.
    await userEvent.click(button('Level'));
    await expect(header('Name')).not.toHaveAttribute('aria-sort');
    await expect(ids()).toBe('bdca');
    await userEvent.click(button('Level'));
    await expect(ids()).toBe('acbd');
  },
};

export const SortingWithPagination: Story = {
  name: 'Sorting covers every page',
  render: () => (
    <Table
      caption="Scores"
      columns={scoreColumns}
      data={scores}
      rowKey={row => row.id}
      defaultSort={{ key: 'score', direction: 'desc' }}
      pagination={{ defaultPageSize: 2, defaultPage: 2 }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const ids = () => columnText(canvasElement, 3).join('');

    await expect(ids()).toBe('ab');

    // A new order starts from the first page.
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
    await expect(ids()).toBe('cb');
    await expect(
      canvas.getByRole('button', { name: 'Page 1' }),
    ).toHaveAttribute('aria-current', 'page');
  },
};

const onServerSort = fn();

export const ServerSorting: Story = {
  name: 'Server mode reports the sort and keeps the order',
  render: function Render() {
    const [sort, setSort] = useState<TableSort | null>(null);

    return (
      <Table
        caption="Scores"
        columns={scoreColumns}
        data={scores}
        rowKey={row => row.id}
        sort={sort}
        onSortChange={next => {
          onServerSort(next);
          setSort(next);
        }}
        pagination={{ mode: 'server', total: 8, pageSize: 4 }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    onServerSort.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Score' }));
    await expect(onServerSort).toHaveBeenCalledWith({
      key: 'score',
      direction: 'asc',
    });
    await expect(
      canvas.getByRole('columnheader', { name: 'Score' }),
    ).toHaveAttribute('aria-sort', 'ascending');
    await expect(columnText(canvasElement, 3).join('')).toBe('abcd');
  },
};

const onSelect = fn();

export const RowSelection: Story = {
  render: () => (
    <Table
      caption="Scores"
      columns={scoreColumns}
      data={scores}
      rowKey={row => row.id}
      selection={{
        onChange: onSelect,
        isSelectable: row => row.id !== 'b',
      }}
      pagination={{ defaultPageSize: 2 }}
      striped
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = () =>
      canvas.getByRole('checkbox', { name: 'Select all rows on this page' });
    const row = (name: string) =>
      canvas.getByRole('checkbox', { name: `Select row ${name}` });

    onSelect.mockClear();
    await expect(row('item 2')).toHaveAttribute('aria-disabled', 'true');

    // The disabled row does not count: the other one fills the page.
    await userEvent.click(row('item 10'));
    await expect(onSelect).toHaveBeenLastCalledWith(['a']);
    await expect(all()).toBeChecked();

    // Page 2 has none selected, then one of two.
    await userEvent.click(canvas.getByRole('button', { name: 'Page 2' }));
    await expect(all()).not.toBeChecked();
    row('item 3').focus();
    await userEvent.keyboard(' ');
    await expect(onSelect).toHaveBeenLastCalledWith(['a', 'd']);
    await expect(all()).toHaveAttribute('aria-checked', 'mixed');

    // The header completes the page, then clears only this page.
    await userEvent.click(all());
    await expect(onSelect).toHaveBeenLastCalledWith(['a', 'd', 'c']);
    await userEvent.click(all());
    await expect(onSelect).toHaveBeenLastCalledWith(['a']);

    // Sorting keeps the selected row, wherever it goes.
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
    await expect(all()).not.toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Page 2' }));
    await expect(row('item 10')).toBeChecked();
    await expect(row('item 10').closest('tr')).toHaveAttribute('data-selected');
  },
};

export const SelectionWithoutRowKey: Story = {
  name: 'Selection without rowKey shows no checkboxes',
  render: function Render() {
    const [isShown, setIsShown] = useState(false);

    return (
      <>
        <button type="button" onClick={() => setIsShown(true)}>
          Show
        </button>
        {isShown && (
          <Table columns={scoreColumns} data={scores} selection={{}} />
        )}
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const warn = spyOn(console, 'warn').mockImplementation(() => {});

    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Show' }));
      await expect(canvas.queryByRole('checkbox')).toBeNull();
      await waitFor(() =>
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('rowKey')),
      );
    } finally {
      warn.mockRestore();
    }
  },
};

const manyScores: Score[] = Array.from({ length: 40 }, (_, index) => ({
  id: `row-${index + 1}`,
  name: `item ${index + 1}`,
  score: (index * 37) % 101,
  level: 'low',
}));

export const StickyHeader: Story = {
  args: { maxHeight: 240, bordered: true },
  render: ({ maxHeight, bordered, striped, size }) => (
    <Table
      caption="Scores"
      columns={scoreColumns}
      data={manyScores}
      rowKey={row => row.id}
      selection={{ defaultSelectedKeys: ['row-3'] }}
      maxHeight={maxHeight}
      bordered={bordered}
      striped={striped}
      size={size}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole('region', { name: 'Scores' });
    const header = canvasElement.querySelector('thead')!;

    await expect(area.clientHeight).toBeLessThanOrEqual(240);
    area.focus();
    await expect(area).toHaveFocus();
    area.scrollTop = 400;
    await waitFor(() =>
      expect(
        Math.abs(
          header.getBoundingClientRect().top - area.getBoundingClientRect().top,
        ),
      ).toBeLessThanOrEqual(1),
    );

    // Opaque: a color with no alpha part.
    await expect(getComputedStyle(header).backgroundColor).not.toMatch(
      /\/|rgba|transparent/,
    );

    const cells = canvasElement.querySelectorAll(
      '[data-slot="table-row"]:first-child td',
    );

    canvas.getAllByRole('columnheader').forEach((cell, index) => {
      const { left, width } = cells[index]!.getBoundingClientRect();
      const box = cell.getBoundingClientRect();

      expect(box.left).toBeCloseTo(left, 0);
      expect(box.width).toBeCloseTo(width, 0);
    });
  },
};

export const SelectionInKorean: Story = {
  render: () => (
    <Config locale={koKR}>
      <Table
        caption="점수"
        columns={scoreColumns}
        data={scores}
        rowKey={row => row.id}
        selection={{}}
      />
    </Config>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('checkbox', { name: '이 페이지의 모든 행 선택' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('checkbox', { name: '행 선택 item 10' }),
    ).toBeVisible();
  },
};
