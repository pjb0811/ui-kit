'use client';

import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  expect,
  fireEvent,
  fn,
  spyOn,
  userEvent,
  waitFor,
  within,
} from 'storybook/test';

import { Config, Upload, type UploadFile, koKR } from '@repo/ui';
import { cn } from '@repo/ui/utils';

const meta: Meta<typeof Upload> = {
  title: 'Data Entry/Upload',
  component: Upload,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    multiple: {
      description: '여러 파일 업로드 허용 여부',
    },
    maxCount: {
      description: '최대 업로드 파일 수 (생략 시 무제한)',
    },
    maxSize: {
      description: '파일 하나의 최대 크기(바이트). 넘는 파일은 읽지 않고 거부',
    },
    accept: {
      description: '업로드 허용 MIME 타입',
    },
    onRetry: {
      description: '실패한 파일에 다시 시도 버튼을 추가',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
};

export const SingleFile: Story = {
  args: {
    multiple: false,
    maxCount: 1,
  },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
};

export const Controlled: Story = {
  render: function Render() {
    const [files, setFiles] = useState<UploadFile[]>([]);

    return (
      <div className={cn('w-96')}>
        <Upload value={files} onChange={setFiles} />
      </div>
    );
  },
};

const pngFile = (name: string, size: number) =>
  new File([new Uint8Array(size)], name, { type: 'image/png' });

// Fires the input's change event without awaiting anything in between, so
// each batch is added while the batches before it are still being read.
const addBatches = (input: HTMLInputElement, batches: File[][]) => {
  for (const batch of batches) {
    const transfer = new DataTransfer();

    batch.forEach(file => transfer.items.add(file));
    input.files = transfer.files;
    fireEvent.change(input);
  }
};

const listedNames = (canvasElement: HTMLElement) =>
  Array.from(
    canvasElement.querySelectorAll('[data-slot="upload"] li span'),
    span => span.textContent,
  );

export const OverlappingReads: Story = {
  name: 'Overlapping reads keep every file',
  render: () => (
    <div className={cn('w-96')}>
      <Upload />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;

    addBatches(input, [
      [pngFile('big.png', 8 * 1024 * 1024)],
      [pngFile('small.png', 8)],
    ]);

    await waitFor(() =>
      expect(listedNames(canvasElement)).toEqual(['big.png', 'small.png']),
    );

    // Removing a file while another read is in flight keeps the removal.
    addBatches(input, [[pngFile('late.png', 8 * 1024 * 1024)]]);
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Remove big.png' }),
    );
    await waitFor(() =>
      expect(listedNames(canvasElement)).toEqual(['small.png', 'late.png']),
    );
  },
};

export const OverlappingMaxCount: Story = {
  name: 'Overlapping reads respect maxCount',
  args: { maxCount: 3, onReject: fn() },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;

    addBatches(input, [
      [pngFile('a.png', 1024 * 1024), pngFile('b.png', 8)],
      [pngFile('c.png', 8), pngFile('d.png', 8)],
    ]);

    await waitFor(() =>
      expect(listedNames(canvasElement)).toEqual(['a.png', 'b.png', 'c.png']),
    );
    await expect(args.onReject).toHaveBeenCalledTimes(1);
    await expect(args.onReject).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'max-count' }),
    );
  },
};

export const Keyboard: Story = {
  name: 'Keyboard reaches the dropzone',
  render: () => (
    <div className={cn('w-96')}>
      <button type="button">Before</button>
      <Upload />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector('input[type="file"]')!;

    await userEvent.click(canvas.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).display).not.toBe('none');
  },
};

export const Disabled: Story = {
  name: 'Disabled blocks removal',
  args: {
    disabled: true,
    defaultValue: [{ uid: '1', name: 'a.png', url: '' }],
  },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Remove a.png' }),
    ).toBeDisabled();
  },
};

export const ExposesFile: Story = {
  name: 'Entries carry the original File',
  args: {
    onChange: fn(),
    defaultValue: [{ uid: 'existing', name: 'existing.png', url: '' }],
  },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    const picked = pngFile('picked.png', 8);

    addBatches(input, [[picked]]);
    await waitFor(() => expect(args.onChange).toHaveBeenCalledTimes(1));

    const [files] = (args.onChange as ReturnType<typeof fn>).mock.calls[0]!;

    await expect(files).toHaveLength(2);
    await expect(files[0].file).toBeUndefined();
    await expect(files[1].file).toBe(picked);

    // An entry without a file still renders and can be removed.
    await userEvent.click(
      within(canvasElement).getByRole('button', {
        name: 'Remove existing.png',
      }),
    );
    await expect(listedNames(canvasElement)).toEqual(['picked.png']);
  },
};

const thumbnails = (canvasElement: HTMLElement) =>
  Array.from(
    canvasElement.querySelectorAll<HTMLImageElement>(
      '[data-slot="upload"] img',
    ),
    img => img.src,
  );

export const ObjectUrlPreview: Story = {
  name: 'Object URL previews are revoked on removal and unmount',
  render: function Render() {
    const [isMounted, setIsMounted] = useState(true);

    return (
      <div className={cn('flex w-96 flex-col gap-2')}>
        <button type="button" onClick={() => setIsMounted(false)}>
          Unmount
        </button>
        {isMounted && <Upload preview="object-url" />}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const revoke = spyOn(URL, 'revokeObjectURL');

    try {
      const input =
        canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;

      addBatches(input, [[pngFile('a.png', 8), pngFile('b.png', 8)]]);
      await waitFor(() =>
        expect(listedNames(canvasElement)).toEqual(['a.png', 'b.png']),
      );

      const [urlA, urlB] = thumbnails(canvasElement);

      await expect(urlA).toMatch(/^blob:/);
      await expect(urlB).toMatch(/^blob:/);

      await userEvent.click(
        within(canvasElement).getByRole('button', { name: 'Remove a.png' }),
      );
      await expect(revoke).toHaveBeenCalledWith(urlA);
      await expect(revoke).not.toHaveBeenCalledWith(urlB);

      await userEvent.click(
        within(canvasElement).getByRole('button', { name: 'Unmount' }),
      );
      await waitFor(() => expect(revoke).toHaveBeenCalledWith(urlB));
      await expect(revoke).toHaveBeenCalledTimes(2);
    } finally {
      revoke.mockRestore();
    }
  },
};

export const NoPreview: Story = {
  name: 'preview={false} skips reading the file',
  args: { preview: false, onChange: fn() },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const read = spyOn(FileReader.prototype, 'readAsDataURL');

    try {
      const input =
        canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
      const picked = pngFile('picked.png', 8);

      addBatches(input, [[picked]]);
      await waitFor(() => expect(args.onChange).toHaveBeenCalledTimes(1));

      const [files] = (args.onChange as ReturnType<typeof fn>).mock.calls[0]!;

      await expect(files[0].file).toBe(picked);
      await expect(files[0].url).toBe('');
      await expect(read).not.toHaveBeenCalled();
      await expect(listedNames(canvasElement)).toEqual(['picked.png']);
      await expect(thumbnails(canvasElement)).toEqual([]);
    } finally {
      read.mockRestore();
    }
  },
};

const STATUS_FILES: UploadFile[] = [
  { uid: '1', name: 'half.png', url: '', status: 'uploading', percent: 42.7 },
  { uid: '2', name: 'unknown.png', url: '', status: 'uploading' },
  { uid: '3', name: 'done.png', url: '', status: 'done' },
  {
    uid: '4',
    name: 'failed.png',
    url: '',
    status: 'error',
    error: 'The server did not respond.',
  },
  { uid: '5', name: 'failed-again.png', url: '', status: 'error' },
  { uid: '6', name: 'plain.png', url: '' },
];

export const Status: Story = {
  name: 'Upload status',
  args: { defaultValue: STATUS_FILES, onRetry: fn() },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const item = (name: string) =>
      within(canvas.getByText(name).closest('li')!);

    await expect(
      item('half.png').getByRole('progressbar', {
        name: 'Uploading half.png',
      }),
    ).toHaveAttribute('aria-valuenow', '42');
    await expect(item('half.png').getByText('42%')).toBeVisible();

    const unknown = item('unknown.png').getByRole('progressbar');

    await expect(unknown).not.toHaveAttribute('aria-valuenow');
    await expect(unknown).toHaveAttribute('aria-valuetext', 'In progress');

    await expect(
      item('done.png').getByRole('img', { name: 'Uploaded' }),
    ).toBeVisible();
    await expect(
      item('failed.png').getByText('The server did not respond.'),
    ).toBeVisible();
    await expect(
      item('failed-again.png').getByText('Upload failed'),
    ).toBeVisible();

    // An entry without a status has only its name and the remove button.
    await expect(item('plain.png').getAllByRole('button')).toHaveLength(1);
    await expect(item('plain.png').queryByRole('progressbar')).toBeNull();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Retry failed.png' }),
    );
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
    await expect(args.onRetry).toHaveBeenCalledWith(STATUS_FILES[3]);
    await expect(
      canvas.getAllByRole('button', { name: /^Retry/ }),
    ).toHaveLength(2);
    // Entries that were there from the start are not announced.
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

export const StatusWithoutRetry: Story = {
  name: 'Failed entries without onRetry',
  // Storybook adds an action for `onRetry` to the args, so they are not used.
  render: () => (
    <div className={cn('w-96')}>
      <Upload defaultValue={STATUS_FILES.slice(3, 4)} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole('button', { name: /^Retry/ }),
    ).toBeNull();
  },
};

export const RetryAndAnnounce: Story = {
  name: 'Retry keeps focus and announces status',
  render: function Render() {
    const [files, setFiles] = useState<UploadFile[]>([
      { uid: '1', name: 'a.png', url: '', status: 'error', error: 'Offline' },
    ]);
    const update = (patch: Partial<UploadFile>) =>
      setFiles(current => current.map(file => ({ ...file, ...patch })));

    return (
      <div className={cn('flex w-96 flex-col gap-2')}>
        <Upload
          value={files}
          onChange={setFiles}
          onRetry={() => update({ status: 'uploading', percent: 0 })}
        />
        <button type="button" onClick={() => update({ percent: 50 })}>
          Half
        </button>
        <button type="button" onClick={() => update({ status: 'done' })}>
          Finish
        </button>
        <button
          type="button"
          onClick={() => update({ status: 'error', error: 'Offline' })}
        >
          Fail
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole('status');

    canvas.getByRole('button', { name: 'Retry a.png' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('listitem')).toHaveFocus());
    await expect(status).toHaveTextContent('Uploading a.png');

    await userEvent.click(canvas.getByRole('button', { name: 'Half' }));
    await expect(canvas.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '50',
    );
    await expect(status).toHaveTextContent(/^Uploading a\.png$/);

    await userEvent.click(canvas.getByRole('button', { name: 'Fail' }));
    await expect(status).toHaveTextContent('a.png: Offline');

    await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
    await expect(status).toHaveTextContent('a.png uploaded');
  },
};

export const ProgressDuringChanges: Story = {
  name: 'Progress updates survive adding and removing files',
  render: function Render() {
    const [files, setFiles] = useState<UploadFile[]>([
      { uid: '1', name: 'a.png', url: '', status: 'uploading' },
      { uid: '2', name: 'b.png', url: '', status: 'uploading' },
      { uid: '3', name: 'c.png', url: '' },
    ]);
    const finish = (uid: string) =>
      setFiles(current =>
        current.map(file =>
          file.uid === uid ? { ...file, status: 'done' } : file,
        ),
      );

    // The list changes right after a status update from a timer, before React
    // renders that update.
    return (
      <div id="upload-race" className={cn('flex w-96 flex-col gap-2')}>
        <Upload preview={false} value={files} onChange={setFiles} />
        <button
          type="button"
          onClick={() =>
            setTimeout(() => {
              finish('1');
              addBatches(
                document.querySelector<HTMLInputElement>(
                  '#upload-race input[type="file"]',
                )!,
                [[pngFile('d.png', 8)]],
              );
            })
          }
        >
          Finish a and add
        </button>
        <button
          type="button"
          onClick={() =>
            setTimeout(() => {
              finish('2');
              document
                .querySelector<HTMLButtonElement>(
                  '#upload-race [aria-label="Remove c.png"]',
                )!
                .click();
            })
          }
        >
          Finish b and remove
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Finish a and add' }),
    );
    await canvas.findByText('d.png');
    await expect(canvas.getAllByRole('img', { name: 'Uploaded' })).toHaveLength(
      1,
    );

    await userEvent.click(
      canvas.getByRole('button', { name: 'Finish b and remove' }),
    );
    await waitFor(() => expect(canvas.queryByText('c.png')).toBeNull());
    await expect(canvas.getAllByRole('img', { name: 'Uploaded' })).toHaveLength(
      2,
    );
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
};

export const MaxSize: Story = {
  name: 'maxSize rejects a file without reading it',
  args: { maxSize: 100, maxCount: 2, onReject: fn(), onChange: fn() },
  render: props => (
    <div className={cn('w-96')}>
      <Upload {...props} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const read = spyOn(FileReader.prototype, 'readAsDataURL');

    try {
      const input =
        canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
      const big = pngFile('big.png', 101);

      // The large file does not use up one of the two places.
      addBatches(input, [
        [big, pngFile('exact.png', 100), pngFile('small.png', 8)],
      ]);

      await waitFor(() =>
        expect(listedNames(canvasElement)).toEqual(['exact.png', 'small.png']),
      );
      await expect(args.onReject).toHaveBeenCalledTimes(1);

      const [info] = (args.onReject as ReturnType<typeof fn>).mock.calls[0]!;

      await expect(info.reason).toBe('max-size');
      await expect(info.file).toBe(big);
      await expect(read).toHaveBeenCalledTimes(2);
      // By identity: `toHaveBeenCalledWith` finds any two files equal.
      await expect(read.mock.calls.some(([file]) => file === big)).toBe(false);
    } finally {
      read.mockRestore();
    }
  },
};

export const StatusInKorean: Story = {
  args: { defaultValue: STATUS_FILES, onRetry: fn() },
  render: props => (
    <Config locale={koKR}>
      <div className={cn('w-96')}>
        <Upload {...props} />
      </div>
    </Config>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('progressbar', { name: 'unknown.png 업로드 중' }),
    ).toHaveAttribute('aria-valuetext', '진행 중');
    await expect(canvas.getByRole('img', { name: '업로드됨' })).toBeVisible();
    await expect(canvas.getByText('업로드 실패')).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'failed.png 다시 시도' }),
    ).toBeVisible();
  },
};
