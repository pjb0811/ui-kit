'use client';

import * as React from 'react';

import { useControllableState } from '@jbpark/use-hooks';

import { cn } from '@repo/ui/utils';

import { useAsyncConfirm } from '../../lib/use-async-confirm';
import { useLocale } from '../../providers/config';
import { Button, type Props as ButtonProps } from '../atoms/button';
import { Popover, type Props as PopoverProps } from '../atoms/popover';
import { Typography } from '../atoms/typography';

type ActionProps = Omit<
  ButtonProps,
  'children' | 'onClick' | 'loading' | 'disabled'
>;

export interface Props extends Omit<
  PopoverProps,
  'content' | 'title' | 'children'
> {
  children: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A fulfilled promise closes the popup; a thrown error keeps it open. */
  onConfirm?: () => void | Promise<void>;
  /** Only the Cancel button invokes this callback. */
  onCancel?: () => void;
  onConfirmError?: (error: unknown) => void;
  errorMessage?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  disabled?: boolean;
  confirmButtonProps?: ActionProps;
  cancelButtonProps?: ActionProps;
  classNames?: {
    title?: string;
    description?: string;
    actions?: string;
    confirm?: string;
    cancel?: string;
    error?: string;
  };
}

const Popconfirm = ({
  children,
  title,
  description,
  onConfirm,
  onCancel,
  onConfirmError,
  errorMessage: errorMessageProp,
  confirmText: confirmTextProp,
  cancelText: cancelTextProp,
  disabled = false,
  confirmButtonProps,
  cancelButtonProps,
  className,
  classNames,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  ...props
}: Props) => {
  const localeText = useLocale();
  const errorMessage = errorMessageProp ?? localeText.Popconfirm.error;
  const confirmText = confirmTextProp ?? localeText.Popconfirm.confirm;
  const cancelText = cancelTextProp ?? localeText.cancel;
  const [open, setOpen] = useControllableState<boolean>({
    value: controlledOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const { isPending, hasFailed, isBusy, run, clearFailure } = useAsyncConfirm({
    isActive: open && !disabled,
    onSuccess: () => setOpen(false),
    onError: onConfirmError,
  });
  const descriptionId = React.useId();
  const titleId = React.useId();

  const handleOpenChange = (nextOpen: boolean) => {
    if (isBusy() || (disabled && nextOpen)) {
      return;
    }

    clearFailure();
    setOpen(nextOpen);
  };

  const handleConfirm = () => {
    if (!disabled) {
      void run(onConfirm);
    }
  };

  return (
    <Popover
      {...props}
      open={open && !disabled}
      onOpenChange={handleOpenChange}
      className={cn(
        'max-w-[calc(100vw-2rem)]',
        className, //
      )}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      content={
        <div data-slot="popconfirm" aria-busy={isPending} className="space-y-3">
          <Typography.Title
            level={6}
            id={titleId}
            className={classNames?.title}
          >
            {title}
          </Typography.Title>
          {description && (
            <div
              id={descriptionId}
              className={cn(
                'text-sm text-muted-foreground',
                classNames?.description, //
              )}
            >
              {description}
            </div>
          )}
          {hasFailed && (
            <div
              role="alert"
              className={cn(
                'text-sm text-destructive',
                classNames?.error, //
              )}
            >
              {errorMessage}
            </div>
          )}
          <div
            className={cn(
              'flex justify-end gap-2',
              classNames?.actions, //
            )}
          >
            <Button
              size="small"
              {...cancelButtonProps}
              htmlType="button"
              disabled={isPending}
              className={cn(
                cancelButtonProps?.className,
                classNames?.cancel, //
              )}
              onClick={() => {
                if (isBusy()) {
                  return;
                }

                clearFailure();
                setOpen(false);
                onCancel?.();
              }}
            >
              {cancelText}
            </Button>
            <Button
              size="small"
              type="primary"
              {...confirmButtonProps}
              htmlType="button"
              loading={isPending}
              className={cn(
                confirmButtonProps?.className,
                classNames?.confirm, //
              )}
              onClick={handleConfirm}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      }
    >
      {children}
    </Popover>
  );
};

export { Popconfirm };
