import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import jsQR from 'jsqr';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Config, QRCode, koKR } from '@repo/ui';

const meta: Meta<typeof QRCode> = {
  title: 'Data Display/QRCode',
  component: QRCode,
  parameters: { layout: 'centered' },
  args: { value: 'https://example.com/invite/8F3K2Q' },
  argTypes: {
    value: { description: 'QR 코드에 담을 텍스트나 URL' },
    size: { description: '여백을 포함한 너비와 높이 (px)' },
    errorCorrection: {
      control: 'select',
      options: ['L', 'M', 'Q', 'H'],
      description: '손상 복구 수준',
    },
    status: {
      control: 'select',
      options: ['active', 'loading', 'expired'],
      description: '표시 상태',
    },
    onRefresh: { description: '만료 상태에서 새로고침 버튼을 추가' },
    disabled: { description: '새로고침 버튼 비활성화' },
    fallback: { description: '스캔할 수 없는 사람을 위한 링크나 텍스트' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Draws the code on black at the size it has on the page, and scans it. The
// black surroundings make the scan depend on the code's own margin.
const scan = async (svg: Element) => {
  const { width } = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as Element;

  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(width));

  const image = new Image();

  image.src = `data:image/svg+xml,${encodeURIComponent(copy.outerHTML)}`;
  await image.decode();

  const canvas = document.createElement('canvas');
  const side = Math.ceil(width) + 40;

  canvas.width = side;
  canvas.height = side;

  const context = canvas.getContext('2d')!;

  context.fillRect(0, 0, side, side);
  context.drawImage(image, 20, 20, width, width);

  return jsQR(context.getImageData(0, 0, side, side).data, side, side, {
    inversionAttempts: 'dontInvert',
  })?.data;
};

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const code = within(canvasElement).getByRole('img', { name: 'QR code' });

    await expect(code.getBoundingClientRect().width).toBe(160);
    await expect(await scan(code)).toBe(args.value);
  },
};

export const WithFallback: Story = {
  args: {
    label: 'QR code for the invite link',
    fallback: (
      <a href="https://example.com/invite/8F3K2Q">example.com/invite/8F3K2Q</a>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('img', { name: 'QR code for the invite link' }),
    ).toBeVisible();
    await expect(canvas.getByRole('link')).toBeVisible();
  },
};

const LEVELS = ['L', 'M', 'Q', 'H'] as const;
const SAMPLES = [
  { name: 'url', value: 'https://example.com/a?b=1&c=%20#d', size: 128 },
  { name: 'digits', value: '01234567890123456789', size: 128 },
  { name: 'korean', value: '안녕하세요, 초대 코드입니다 🎉', size: 160 },
  { name: 'long', value: 'https://example.com/'.padEnd(200, 'x1'), size: 360 },
];

export const Scannable: Story = {
  name: 'Every level scans',
  render: () => (
    <div className="grid grid-cols-4 items-center gap-4">
      {SAMPLES.flatMap(({ name, value, size }) =>
        LEVELS.map(level => (
          <QRCode
            key={`${name}-${level}`}
            label={`${name} ${level}`}
            value={value}
            size={size}
            errorCorrection={level}
            // A grid cell would shrink the largest ones.
            classNames={{ code: 'max-w-none' }}
          />
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const { name, value } of SAMPLES) {
      for (const level of LEVELS) {
        const code = canvas.getByRole('img', { name: `${name} ${level}` });

        await expect(await scan(code), `${name} ${level}`).toBe(value);
      }
    }
  },
};

export const DarkTheme: Story = {
  render: args => (
    <Config theme={{ dark: 'dark' }}>
      <div className="flex gap-4 bg-background p-6 text-foreground">
        <QRCode {...args} fallback="8F3K2Q" />
        <QRCode {...args} status="expired" onRefresh={() => {}} />
      </div>
    </Config>
  ),
  play: async ({ args, canvasElement }) => {
    await expect(
      await scan(within(canvasElement).getByRole('img', { name: 'QR code' })),
    ).toBe(args.value);
  },
};

export const Unusable: Story = {
  name: 'Empty and invalid values',
  render: () => (
    <div className="flex gap-4">
      <QRCode value="" />
      <QRCode value={'x'.repeat(3000)} fallback="Too long" />
      <QRCode value={'\uD800'} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByText('No QR code yet')).toBeVisible();
    await expect(
      canvas.getAllByText('Unable to create a QR code'),
    ).toHaveLength(2);
    await expect(canvas.getByText('Too long')).toBeVisible();
  },
};

export const Loading: Story = {
  args: { status: 'loading', fallback: 'example.com' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByRole('status', { name: 'Loading' })).toBeVisible();
    await expect(canvas.getByText('example.com')).toBeVisible();
  },
};

export const Expired: Story = {
  render: function Render(args) {
    const [count, setCount] = useState(1);
    const [status, setStatus] = useState<'active' | 'loading' | 'expired'>(
      'expired',
    );

    return (
      <QRCode
        {...args}
        value={`https://example.com/login/${count}`}
        status={status}
        onRefresh={() => {
          setStatus('loading');
          setTimeout(() => {
            setCount(current => current + 1);
            setStatus('active');
          }, 300);
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The expired code is not in the page at all.
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'QR code expired',
    );

    canvas.getByRole('button', { name: 'Refresh' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(document.body).not.toHaveFocus());

    const code = await canvas.findByRole('img', { name: 'QR code' });

    await expect(code.parentElement).toHaveFocus();
    await expect(await scan(code)).toBe('https://example.com/login/2');
  },
};

export const ExpiredDisabled: Story = {
  name: 'Expired with refresh disabled',
  args: { status: 'expired', disabled: true, onRefresh: fn() },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Refresh' }),
    ).toBeDisabled();
  },
};

export const ExpiredInKorean: Story = {
  args: { status: 'expired', onRefresh: fn() },
  render: args => (
    <Config locale={koKR}>
      <QRCode {...args} />
    </Config>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('만료된 QR 코드')).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: '새로고침' }),
    ).toBeVisible();
  },
};
