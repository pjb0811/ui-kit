'use client';

import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  Check,
  CircleQuestionMark,
  Info,
  OctagonAlert,
  OctagonX,
} from 'lucide-react';

import { DEFAULT_LOCALE, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { dialog } from '../../core';
import { useAsyncConfirm } from '../../lib/use-async-confirm';
import { useLocale } from '../../providers/config';
import { Button } from '../atoms/button';
import {
  type ImperativeStack,
  createImperativeStack,
  isBrowser,
} from './imperative-stack';

const {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} = dialog;

export interface Props {
  open?: boolean;
  maskClosable?: boolean;
  closable?:
    | boolean
    | {
        closeIcon?: React.ReactNode;
        disabled?: boolean;
      };
  closeIcon?: React.ReactNode;
  title?: React.ReactNode;
  content?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  classNames?: {
    mask?: string;
    header?: string;
    body?: string;
    footer?: string;
  };
  style?: React.CSSProperties;
  okText?: string;
  cancelText?: string;
  container?: HTMLElement;
  children?: React.ReactNode;
  onOk?: () => void;
  onCancel?: () => void;
  /** Called after the opening or closing animations finish. */
  onOpenChangeComplete?: (open: boolean) => void;
}

type ModalStatus = 'info' | 'success' | 'error' | 'warning';

interface StaticProps extends Props {
  status?: ModalStatus;
  /**
   * Interaction mode set by `Modal.confirm()` to request the two-button
   * footer. `confirm` is a mode, not a status, so it rides its own axis rather
   * than `status` — call `Modal.confirm()` rather than setting this directly.
   */
  mode?: 'confirm';
  id?: string;
  icon?: React.ReactNode;
  container?: HTMLElement;
  /**
   * Return a promise to keep the modal open while it is pending: it closes
   * once the promise resolves, and stays open with `errorMessage` if it
   * rejects. Without a promise the modal closes right away.
   */
  onOk?: (() => void) | (() => Promise<void>);
  /** Called with the rejection when the promise from `onOk` rejects. */
  onOkError?: (error: unknown) => void;
  /** Shown after the promise from `onOk` rejects. */
  errorMessage?: React.ReactNode;
}

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | undefined)?.then === 'function';

const Modal = ({
  open = false,
  maskClosable,
  closable = false,
  closeIcon,
  className,
  classNames,
  style,
  title,
  content,
  footer,
  container,
  children,
  okText,
  cancelText,
  onOk,
  onCancel,
  onOpenChangeComplete,
  ...props
}: Props) => {
  const { locale, defaultProps } = useConfig();
  const modalDefaults = defaultProps?.modal as
    Partial<Pick<Props, 'maskClosable'>> | undefined;
  // Explicit prop > `Config` default > built-in, matching Button/Tag.
  const resolvedMaskClosable =
    maskClosable ?? modalDefaults?.maskClosable ?? false;

  if (typeof window === 'undefined') {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChangeComplete={onOpenChangeComplete}
      onOpenChange={(open: boolean) => {
        if (!open) {
          onCancel?.();
        }
      }}
      // antd's `maskClosable` is a root-level dismissal concern in Base UI:
      // blocking the outside (mask) press keeps the dialog open on backdrop
      // click while Escape still closes it, matching the previous behaviour.
      disablePointerDismissal={!resolvedMaskClosable}
      {...props}
    >
      <DialogContent
        className={cn(
          'rounded-lg p-4 max-sm:max-w-[80%]',
          'border-none outline-none',
          className,
        )}
        classNames={{
          ...classNames,
          mask: cn('bg-black/60', classNames?.mask),
        }}
        style={style}
        closable={closable}
        closeIcon={closeIcon}
        container={container}
      >
        {/**
         * @todo [Dialog & AlertDialog] fix: can't get id correctly in shadow dom
         *
         * Filed while `core/dialog` was still Radix-based; the linked fix is
         * Radix's, and the repo no longer depends on it. Revalidate against
         * Base UI's Dialog before acting on this — the bug may already be gone.
         * @see https://github.com/radix-ui/primitives/pull/3384
         **/}
        <DialogHeader
          className={cn(
            // Keeps the title clear of the close button, which sits over the
            // header's end corner.
            closable && 'pe-8',
            classNames?.header,
            !title && 'hidden',
            //
          )}
        >
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="hidden" />
        </DialogHeader>
        <div className={cn('wrap-anywhere', classNames?.body)}>
          {children ?? content}
        </div>
        {footer !== null && (
          <DialogFooter
            className={cn('flex-row justify-end gap-x-2', classNames?.footer)}
          >
            {footer || (
              <>
                <Button variant="outlined" onClick={onCancel}>
                  {cancelText ?? locale.cancel ?? DEFAULT_LOCALE.cancel}
                </Button>
                <Button type="primary" onClick={onOk}>
                  {okText ?? locale.ok ?? DEFAULT_LOCALE.ok}
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

const STATIC_ICONS = {
  info: <Info className="text-blue-400" />,
  success: <Check className="text-green-400" />,
  error: <OctagonX className="text-red-400" />,
  warning: <OctagonAlert className="text-yellow-400" />,
  confirm: <CircleQuestionMark />,
};

const StaticModal = ({
  id,
  status,
  mode,
  title,
  content,
  okText,
  cancelText,
  container,
  icon,
  onOk,
  onOkError,
  errorMessage,
  onCancel,
  onOpenChangeComplete,
  ...props
}: StaticProps & { id: string }): React.ReactPortal | null => {
  const { locale } = useConfig();
  const localeText = useLocale();
  const [open, setOpen] = useState(true);
  const closing = useRef(false);
  const resolvedOkText = okText ?? locale.ok ?? DEFAULT_LOCALE.ok;
  const resolvedCancelText =
    cancelText ?? locale.cancel ?? DEFAULT_LOCALE.cancel;
  // `confirm` is an interaction mode (two-button footer), not a status; the
  // semantic state comes from `status`.
  const isConfirm = mode === 'confirm';

  const closeModal = () => {
    closing.current = true;
    setOpen(false);
  };

  const { isPending, hasFailed, isBusy, run } = useAsyncConfirm({
    isActive: open,
    onSuccess: closeModal,
    onError: onOkError,
  });

  const handleCancel = () => {
    if (closing.current || isBusy()) {
      return;
    }

    closeModal();
    onCancel?.();
  };

  const handleOk = () => {
    if (closing.current || isBusy()) {
      return;
    }

    // Closes before calling `onOk`, so a synchronous `onOk` that throws still
    // closes the modal. A returned promise reopens it in the same render.
    closeModal();

    const result: unknown = onOk?.();

    if (isPromiseLike(result)) {
      closing.current = false;
      setOpen(true);
      void run(() => result);
    }
  };

  const footer = isConfirm ? (
    <div className="grid w-full grid-cols-5 gap-x-2">
      <Button
        variant="outlined"
        className="col-span-2"
        disabled={isPending}
        onClick={handleCancel}
      >
        {resolvedCancelText}
      </Button>
      <Button
        type="primary"
        className="col-span-3"
        loading={isPending}
        onClick={handleOk}
      >
        {resolvedOkText}
      </Button>
    </div>
  ) : (
    <Button
      type="primary"
      className={cn(
        'grow',
        //
      )}
      loading={isPending}
      onClick={handleOk}
    >
      {resolvedOkText}
    </Button>
  );

  if (!isBrowser) {
    return null;
  }

  return createPortal(
    <Modal
      open={open}
      footer={footer}
      className={cn(
        'z-10000',
        'box-content w-100',
        'rounded-3xl p-4',
        'gap-y-0',
      )}
      classNames={{
        mask: 'z-10000 bg-black/[.6]',
        body: cn('text-center whitespace-pre-wrap', content && 'mt-3'),
        footer: 'mt-9',
      }}
      title={
        <p
          className={cn(
            'text-center text-lg leading-normal whitespace-pre-wrap',
            'flex items-center justify-center gap-x-2',
            //
          )}
        >
          {icon ||
            (isConfirm ? STATIC_ICONS.confirm : status && STATIC_ICONS[status])}
          {title}
        </p>
      }
      container={container}
      onCancel={handleCancel}
      {...props}
      onOpenChangeComplete={open => {
        if (!open) {
          modalStack.destroy(id);
        }

        onOpenChangeComplete?.(open);
      }}
    >
      {content}
      {hasFailed && (
        <div role="alert" className="mt-3 text-sm text-destructive">
          {errorMessage ?? localeText.Popconfirm.error}
        </div>
      )}
    </Modal>,
    modalStack.getRootElement(container)!,
  );
};

// No `role`/`aria-modal` here — this element is only a mount point for the
// imperative stack, not the dialog itself. Base UI already renders its own
// `role="dialog"`/`aria-modal="true"` on the actual `DialogContent` via
// portal once a modal is open. Setting it here as well would (a) leave
// `aria-modal="true"` on the page permanently, even with zero modals open,
// hiding the rest of the document from screen readers, and (b) duplicate
// Base UI's own dialog role once one is open.
const modalStack: ImperativeStack<StaticProps> =
  createImperativeStack<StaticProps>({
    createRootElement: () => {
      const el = document.createElement('div');
      el.style.zIndex = '10000';
      el.style.position = 'absolute';
      return el;
    },
    StackItem: StaticModal,
  });

/** Immediately removes a modal without waiting for its closing animation. */
Modal.destroy = modalStack.destroy;

/** Immediately removes all modals, including those currently closing. */
Modal.destroyAll = () => {
  modalStack.destroy();
};

Modal.info = (props: StaticProps) =>
  modalStack.render({ status: 'info', ...props });
Modal.success = (props: StaticProps) =>
  modalStack.render({ status: 'success', ...props });
Modal.error = (props: StaticProps) =>
  modalStack.render({ status: 'error', ...props });
Modal.warning = (props: StaticProps) =>
  modalStack.render({ status: 'warning', ...props });
// `confirm` is a mode, not a status, so it rides its own `mode` axis rather
// than `status`.
Modal.confirm = (props: StaticProps) =>
  modalStack.render({ mode: 'confirm', ...props });

export { Modal };
