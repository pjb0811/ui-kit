import { useRef, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button, Modal } from '@repo/ui';

const meta: Meta<typeof Modal> = {
  title: 'Feedback/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    open: {
      control: { type: 'boolean' },
    },
    maskClosable: {
      control: { type: 'boolean' },
    },
    closable: {
      control: { type: 'boolean' },
    },
    okText: {
      control: { type: 'text' },
    },
    cancelText: {
      control: { type: 'text' },
    },
    onOk: {
      action: 'onOk',
    },
    onCancel: {
      action: 'onCancel',
    },
  },
  render: function Render(props) {
    const [open, setOpen] = useState(false);

    return (
      <div>
        <Button onClick={() => setOpen(true)}>모달 열기</Button>
        <Modal
          {...props}
          open={open}
          onCancel={() => setOpen(false)}
          onOk={() => setOpen(false)}
        >
          <p>모달 내용입니다.</p>
        </Modal>
      </div>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    open: false,
    maskClosable: true,
    closable: true,
    okText: '확인',
    cancelText: '취소',
  },
};

export const StaticModal: Story = {
  render: () => {
    const showInfo = () => {
      Modal.info({
        title: '정보',
        content: '이것은 정보 모달입니다.',
      });
    };

    const showSuccess = () => {
      Modal.success({
        title: '성공',
        content: '작업이 성공적으로 완료되었습니다.',
      });
    };

    const showError = () => {
      Modal.error({
        title: '오류',
        content: '오류가 발생했습니다.',
      });
    };

    const showWarning = () => {
      Modal.warning({
        title: '경고',
        content: '주의가 필요한 작업입니다.',
      });
    };

    const showConfirm = () => {
      Modal.confirm({
        title: '확인',
        content: '정말로 실행하시겠습니까?',
        onOk: () => console.log('확인됨'),
        onCancel: () => console.log('취소됨'),
      });
    };

    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={showInfo} variant="outlined">
          Info
        </Button>
        <Button onClick={showSuccess} variant="outlined">
          Success
        </Button>
        <Button onClick={showError} variant="outlined">
          Error
        </Button>
        <Button onClick={showWarning} variant="outlined">
          Warning
        </Button>
        <Button onClick={showConfirm} variant="outlined">
          Confirm
        </Button>
      </div>
    );
  },
};

export const ClosingLifecycle: Story = {
  render: function Render() {
    const container = useRef<HTMLDivElement>(null);
    const lastId = useRef<string | undefined>(undefined);
    const [actions, setActions] = useState(0);
    const [completed, setCompleted] = useState(0);

    const show = (duration: number, confirm = true) => {
      const create = confirm ? Modal.confirm : Modal.info;

      lastId.current = create({
        title: 'Closing lifecycle',
        content: 'The modal remains mounted until its transition finishes.',
        container: container.current!,
        closable: true,
        maskClosable: true,
        okText: 'Accept',
        cancelText: 'Dismiss',
        style: { transitionDuration: `${duration}ms` },
        classNames: { mask: 'transition-none' },
        onOk: () => setActions(value => value + 1),
        onCancel: () => setActions(value => value + 1),
        onOpenChangeComplete: open => {
          if (!open) {
            setCompleted(value => value + 1);
          }
        },
      });
    };

    return (
      <div>
        <Button onClick={() => show(1000)}>Open long transition</Button>
        <Button onClick={() => show(200)}>Open default transition</Button>
        <Button onClick={() => show(0, false)}>Open without animation</Button>
        <Button onClick={() => Modal.destroy(lastId.current)}>
          Destroy latest
        </Button>
        <Button onClick={() => Modal.destroyAll()}>Destroy all</Button>
        <output>
          Actions: {actions}; completed: {completed}
        </output>
        <div ref={container} data-modal-test-container="" />
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const container = canvasElement.querySelector(
      '[data-modal-test-container]',
    ) as HTMLElement;
    const portals = within(container);
    const delay = (ms: number) =>
      new Promise(resolve => setTimeout(resolve, ms));
    const open = async (label = 'Open long transition') => {
      canvas.getByText(label).click();
      await waitFor(() => {
        expect(
          portals.getAllByRole('dialog', { hidden: true }).length,
        ).toBeGreaterThan(0);
      });
      await waitFor(() => {
        expect(container.querySelector('[data-starting-style]')).toBeNull();
      });
      await delay(label === 'Open long transition' ? 1100 : 250);
    };
    const expectEmpty = async () => {
      await waitFor(() => expect(container.childElementCount).toBe(0), {
        timeout: 3000,
      });
    };

    try {
      for (const action of [
        'Accept',
        'Dismiss',
        'Escape',
        'Close',
        'Backdrop',
      ]) {
        await step(`Long transition: ${action}`, async () => {
          await open();

          if (action === 'Escape') {
            await userEvent.keyboard('{Escape}');
          } else if (action === 'Backdrop') {
            await userEvent.click(
              container.querySelector('[data-slot="dialog-overlay"]')!,
            );
          } else {
            const button = portals.getByRole('button', { name: action });

            await userEvent.click(button);

            if (action === 'Accept') {
              button.click();
            }
          }

          await waitFor(() => {
            expect(
              container.querySelector('[data-ending-style]'),
            ).not.toBeNull();
          });
          await delay(300);
          expect(container.querySelector('[role="dialog"]')).not.toBeNull();
          await expectEmpty();
        });
      }

      await step('Default and no-animation completion', async () => {
        await open('Open default transition');
        await userEvent.click(portals.getByRole('button', { name: 'Accept' }));
        await expectEmpty();
        await open('Open without animation');
        await userEvent.click(portals.getByRole('button', { name: 'Accept' }));
        await expectEmpty();
        expect(canvas.getByText('Actions: 7; completed: 7')).toBeVisible();
      });

      await step('Closing one entry preserves another', async () => {
        await open();
        await open();
        await userEvent.click(
          portals
            .getAllByRole('button', { name: 'Dismiss', hidden: true })
            .at(-1)!,
        );
        await waitFor(
          () =>
            expect(
              portals.getAllByRole('dialog', { hidden: true }),
            ).toHaveLength(1),
          { timeout: 3000 },
        );
        expect(container.childElementCount).toBe(2);
      });

      await step('Force removal during closing', async () => {
        await open();
        await userEvent.click(
          portals
            .getAllByRole('button', { name: 'Accept', hidden: true })
            .at(-1)!,
        );
        canvas.getByText('Destroy latest').click();
        await waitFor(() => {
          expect(portals.getAllByRole('dialog', { hidden: true })).toHaveLength(
            1,
          );
        });
        canvas.getByText('Destroy all').click();
        await expectEmpty();
        await delay(1200);
        expect(canvas.getByText('Actions: 9; completed: 8')).toBeVisible();

        await open();
        await userEvent.click(portals.getByRole('button', { name: 'Accept' }));
        canvas.getByText('Destroy all').click();
        await expectEmpty();
        await delay(1200);
        expect(canvas.getByText('Actions: 10; completed: 8')).toBeVisible();
      });

      canvasElement.dataset.modalLifecycle = 'passed';
    } finally {
      Modal.destroyAll();
    }
  },
};

const onAsyncOk = fn();
const onAsyncCancel = fn();
const onAsyncError = fn();

// A promise the story settles by hand, one per `onOk` call.
let settle: { resolve: () => void; reject: (error: Error) => void };

const showAsyncConfirm = () =>
  Modal.confirm({
    title: 'Delete the project?',
    okText: 'Delete',
    cancelText: 'Keep',
    closable: true,
    maskClosable: true,
    errorMessage: 'The project was not deleted.',
    onOk: () => {
      onAsyncOk();

      return new Promise<void>((resolve, reject) => {
        settle = { resolve, reject };
      });
    },
    onOkError: onAsyncError,
    onCancel: onAsyncCancel,
  });

export const AsyncConfirm: Story = {
  render: () => <Button onClick={showAsyncConfirm}>Delete project</Button>,
  beforeEach: () => {
    onAsyncOk.mockClear();
    onAsyncCancel.mockClear();
    onAsyncError.mockClear();

    return () => Modal.destroyAll();
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const openConfirm = async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Delete project' }),
      );

      return body.findByRole('dialog');
    };
    const expectClosed = () =>
      waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

    await step('Stays open and ignores presses while pending', async () => {
      const dialog = await openConfirm();
      const ok = within(dialog).getByRole('button', { name: 'Delete' });

      await userEvent.click(ok);
      await expect(ok).toHaveAttribute('aria-busy', 'true');
      await expect(
        within(dialog).getByRole('button', { name: 'Keep' }),
      ).toBeDisabled();

      ok.click();
      await userEvent.keyboard('{Escape}');
      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Close' }),
      );
      await expect(body.getByRole('dialog')).toBeInTheDocument();
      await expect(dialog).not.toHaveAttribute('data-ending-style');
      await expect(onAsyncOk).toHaveBeenCalledTimes(1);
      await expect(onAsyncCancel).not.toHaveBeenCalled();
    });

    await step('Shows a rejection and closes after a retry', async () => {
      const dialog = body.getByRole('dialog');
      const ok = within(dialog).getByRole('button', { name: 'Delete' });
      const error = new Error('offline');

      settle.reject(error);
      await expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        'The project was not deleted.',
      );
      await expect(onAsyncError).toHaveBeenCalledTimes(1);
      await expect(onAsyncError).toHaveBeenCalledWith(error);

      await userEvent.click(ok);
      await expect(within(dialog).queryByRole('alert')).toBeNull();
      await expect(onAsyncOk).toHaveBeenCalledTimes(2);
      settle.resolve();
      await expectClosed();
      await expect(onAsyncCancel).not.toHaveBeenCalled();
    });

    await step('Cancels after a rejection', async () => {
      const dialog = await openConfirm();
      const ok = within(dialog).getByRole('button', { name: 'Delete' });

      await userEvent.click(ok);
      settle.reject(new Error('offline'));
      await within(dialog).findByRole('alert');
      // Focus stays on the button through the loading state, ready to retry.
      await expect(ok).toHaveFocus();
      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Keep' }),
      );
      await expectClosed();
      await expect(onAsyncCancel).toHaveBeenCalledTimes(1);
    });

    await step('Ignores a promise that settles after destroy', async () => {
      const dialog = await openConfirm();

      onAsyncError.mockClear();
      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Delete' }),
      );
      Modal.destroyAll();
      await expectClosed();
      settle.reject(new Error('too late'));
      await new Promise(resolve => setTimeout(resolve, 50));
      await expect(onAsyncError).not.toHaveBeenCalled();
      await expect(body.queryByRole('dialog')).toBeNull();
    });
  },
};

// A synchronous `onOk` closes its modal right away, also when it opens the next one.
export const SyncConfirmChain: Story = {
  render: () => (
    <Button
      onClick={() =>
        Modal.confirm({
          title: 'Step one',
          okText: 'Next',
          // Returns the new modal's id, which is not a promise to wait for.
          onOk: () => Modal.info({ title: 'Step two', okText: 'Finish' }),
        })
      }
    >
      Start
    </Button>
  ),
  beforeEach: () => () => Modal.destroyAll(),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Start' }),
    );
    await userEvent.click(await body.findByRole('button', { name: 'Next' }));
    await waitFor(() => expect(body.queryByText('Step one')).toBeNull());
    await userEvent.click(await body.findByRole('button', { name: 'Finish' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};

// The title must stay clear of the close button on both sides (#586).
export const LongTitle: Story = {
  args: {
    closable: true,
    title:
      'Quarterly revenue report for the platform team and the finance group',
  },
  render: function Render(props) {
    const [open, setOpen] = useState(false);
    const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
    const [container, setContainer] = useState<HTMLDivElement | null>(null);

    return (
      <div className="flex gap-2">
        <Button
          onClick={() => {
            setDir('ltr');
            setOpen(true);
          }}
        >
          Open LTR
        </Button>
        <Button
          onClick={() => {
            setDir('rtl');
            setOpen(true);
          }}
        >
          Open RTL
        </Button>
        <div ref={setContainer} dir={dir} />
        {container && (
          <Modal
            {...props}
            open={open}
            container={container}
            footer={null}
            onCancel={() => setOpen(false)}
          >
            <p>Revenue grew in every region this quarter.</p>
          </Modal>
        )}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    for (const label of ['Open LTR', 'Open RTL']) {
      await userEvent.click(canvas.getByRole('button', { name: label }));

      const dialog = await body.findByRole('dialog');
      const title = dialog
        .querySelector('[data-slot="dialog-title"]')!
        .getBoundingClientRect();
      const close = within(dialog)
        .getByRole('button', { name: 'Close' })
        .getBoundingClientRect();
      const overlaps =
        title.left < close.right &&
        close.left < title.right &&
        title.top < close.bottom &&
        close.top < title.bottom;

      await expect(overlaps).toBe(false);

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    }
  },
};

// Splits a text node into its rendered lines and reports breaks that fall
// between two non-space characters.
const midWordBreaks = (element: Element) => {
  const node = Array.from(element.childNodes).find(
    child => child.nodeType === Node.TEXT_NODE,
  )!;
  const text = node.textContent ?? '';
  const range = document.createRange();
  const breaks: string[] = [];
  let lastTop: number | null = null;

  for (let index = 0; index < text.length; index += 1) {
    range.setStart(node, index);
    range.setEnd(node, index + 1);

    const top = Math.round(range.getBoundingClientRect().top);

    if (
      lastTop !== null &&
      top !== lastTop &&
      /\S/.test(text[index - 1] ?? '') &&
      /\S/.test(text[index] ?? '')
    ) {
      breaks.push(
        `${text.slice(index - 6, index)}|${text.slice(index, index + 6)}`,
      );
    }

    lastTop = top;
  }

  return breaks;
};

export const BodyWrapping: Story = {
  args: { title: 'Wrapping', footer: null, open: true, style: { width: 240 } },
  render: props => (
    <Modal {...props}>
      A controlled modal driven by open / onOk / onCancel, with ordinary words
      that should wrap between words.
      <span data-testid="token">
        https://example.com/a-very-long-path-without-any-spaces-that-cannot-fit
      </span>
    </Modal>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole('dialog');
    const body = page.getByTestId('token').parentElement!;

    await expect(midWordBreaks(body)).toEqual([]);
    // A token wider than the body still breaks instead of overflowing.
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  },
};
