'use client';

import { useEffect, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';

import { Config, Input, koKR } from '@repo/ui';
import { cn } from '@repo/ui/utils';

const meta: Meta<typeof Input.Search> = {
  title: 'Data Entry/Input/Search',
  component: Input.Search,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    defaultValue: {
      control: { type: 'text' },
      description: 'Uncontrolled 모드의 초기 검색어',
    },
    value: {
      control: { type: 'text' },
      description: 'Controlled 모드의 검색어',
    },
    placeholder: {
      control: { type: 'text' },
    },
    allowClear: {
      control: { type: 'boolean' },
      description: '입력값 초기화 버튼 표시 여부',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: '',
    placeholder: '검색어를 입력하세요',
    allowClear: true,
  },
  render: props => (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        'w-80 p-6',
        'rounded-md border',
        'bg-gray-50',
      )}
    >
      <Input.Search {...props} onSearch={() => console.log('검색 실행!')} />
    </div>
  ),
};

export const Controlled: Story = {
  args: {
    value: '',
    placeholder: '검색어를 입력하세요',
    allowClear: true,
  },
  render: function Render({ value = '', ...props }) {
    const [searchText, setSearchText] = useState(value);

    useEffect(() => {
      setSearchText(value);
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
        <Input.Search
          {...props}
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          onSearch={() => {
            console.log(`검색: ${searchText}`);
          }}
        />
        <div className="text-sm text-gray-600">검색어: {searchText}</div>
      </div>
    );
  },
};

export const WithDefaultValue: Story = {
  args: {
    defaultValue: '초기 검색어',
    placeholder: '검색어를 입력하세요',
    allowClear: true,
  },
  render: props => (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        'w-80 p-6',
        'rounded-md border',
        'bg-gray-50',
      )}
    >
      <Input.Search {...props} onSearch={() => console.log('검색 실행')} />
    </div>
  ),
};

export const WithoutClearButton: Story = {
  args: {
    defaultValue: '',
    placeholder: '검색어를 입력하세요',
    allowClear: false,
  },
  render: props => (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        'w-80 p-6',
        'rounded-md border',
        'bg-gray-50',
      )}
    >
      <Input.Search {...props} />
    </div>
  ),
};

export const ImeComposition: Story = {
  name: 'Enter during IME composition does not search',
  args: { defaultValue: '한', onSearch: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('searchbox');

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    await expect(args.onSearch).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Enter' });
    await expect(args.onSearch).toHaveBeenCalledTimes(1);
    await expect(args.onSearch).toHaveBeenLastCalledWith('한');

    await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    await expect(args.onSearch).toHaveBeenCalledTimes(2);
  },
};

export const CancelledKeyDown: Story = {
  name: 'onKeyDown can cancel the search',
  args: {
    defaultValue: 'query',
    onSearch: fn(),
    onKeyDown: event => event.preventDefault(),
  },
  play: async ({ args, canvasElement }) => {
    fireEvent.keyDown(within(canvasElement).getByRole('searchbox'), {
      key: 'Enter',
    });
    await expect(args.onSearch).not.toHaveBeenCalled();
  },
};

export const SearchButtonName: Story = {
  name: 'Search button has an accessible name',
  render: () => (
    <div className={cn('flex flex-col gap-4')}>
      <Input.Search data-testid="default" />
      <Config locale={koKR}>
        <Input.Search data-testid="korean" />
      </Config>
      <Input.Search data-testid="custom" searchLabel="Find" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const button = (testId: string) =>
      within(
        canvasElement
          .querySelector(`[data-testid="${testId}"]`)!
          .closest('[data-slot="input-search"]') as HTMLElement,
      ).getByRole('button', { name: /./ });

    await expect(button('default')).toHaveAccessibleName('Search');
    await expect(button('korean')).toHaveAccessibleName('검색');
    await expect(button('custom')).toHaveAccessibleName('Find');
  },
};
