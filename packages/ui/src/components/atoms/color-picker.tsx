'use client';

import { useRef } from 'react';
import { HexColorPicker } from 'react-colorful';

import { useControllableState } from '@jbpark/use-hooks';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField } from '../../core';
import { CONTROL_HEIGHT } from '../../lib/control-size';
import { Popover } from './popover';

// The control height minus the trigger's border and padding.
const swatchClasses: Record<ComponentSize, string> = {
  small: 'size-4.5',
  middle: 'size-6.5',
  large: 'size-8.5',
};

export interface Props extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue' | 'value' | 'onClick' | 'onKeyDown' | 'open'
> {
  defaultValue?: string;
  value?: string;
  showText?: boolean;
  disabled?: boolean;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  onChange?: (color: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Submits the value under this name with the surrounding form. */
  name?: string;
  /** The id of the form to submit with, when the control is outside it. */
  form?: string;
}

const ColorPicker = ({
  defaultValue,
  value: _value,
  showText,
  disabled,
  size,
  className,
  onChange: _onChange = () => {},
  open: _open,
  defaultOpen,
  onOpenChange,
  name,
  form,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  onFocus,
  onBlur,
  ...props
}: Props) => {
  const { componentSize } = useConfig();
  const resolvedSize = size ?? componentSize ?? 'middle';
  const [value, setValue] = useControllableState<string>({
    value: _value,
    defaultValue: defaultValue ?? '#fff',
    onChange: _onChange,
  });
  const [open, setOpen] = useControllableState<boolean>({
    value: _open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const trigger = useRef<HTMLDivElement>(null);

  const onChange = (color: string) => {
    if (disabled) {
      return;
    }
    setValue(color);
  };

  return (
    <formField.FieldControl
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      onFocus={onFocus}
      onBlur={onBlur}
      value={value}
      name={name}
      disabled={disabled}
      open={open}
      isNamedByContent={showText}
      focusControl={() => trigger.current?.focus()}
    >
      {({ controlProps, ...field }) => (
        <>
          {field.name && (
            <input
              type="hidden"
              name={field.name}
              form={form}
              disabled={field.disabled}
              value={value}
            />
          )}
          <Popover
            placement="bottomLeft"
            open={open}
            disabled={field.disabled}
            onOpenChange={setOpen}
            content={<HexColorPicker color={value} onChange={onChange} />}
          >
            <div
              ref={trigger}
              role="button"
              tabIndex={field.disabled ? -1 : 0}
              aria-disabled={field.disabled}
              className={cn(
                'inline-flex items-center',
                'rounded border p-0.5 aria-invalid:border-destructive',
                CONTROL_HEIGHT[resolvedSize],
                field.disabled && 'cursor-not-allowed opacity-50',
                className,
              )}
              {...props}
              {...controlProps}
              onKeyDown={e => {
                if (field.disabled) {
                  return;
                }
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.currentTarget.click();
                }
              }}
            >
              <div
                className={cn(
                  'rounded border',
                  swatchClasses[resolvedSize],
                  'shadow-sm',
                  field.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                )}
                style={{ backgroundColor: value }}
              />
              {showText && (
                <span
                  className={cn(
                    'px-1 font-mono font-medium',
                    resolvedSize === 'large' ? 'text-base' : 'text-sm',
                    //
                  )}
                >
                  {value.toUpperCase()}
                </span>
              )}
            </div>
          </Popover>
        </>
      )}
    </formField.FieldControl>
  );
};

export { ColorPicker };
