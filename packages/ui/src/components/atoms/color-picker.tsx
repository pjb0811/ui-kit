'use client';

import { HexColorPicker } from 'react-colorful';

import { useControllableState } from '@jbpark/use-hooks';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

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

  const onChange = (color: string) => {
    if (disabled) {
      return;
    }
    setValue(color);
  };

  return (
    <>
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={disabled}
          value={value}
        />
      )}
      <Popover
        placement="bottomLeft"
        open={open}
        disabled={disabled}
        onOpenChange={setOpen}
        content={<HexColorPicker color={value} onChange={onChange} />}
      >
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          className={cn(
            'inline-flex items-center',
            'rounded border p-0.5',
            CONTROL_HEIGHT[resolvedSize],
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          {...props}
          onKeyDown={e => {
            if (disabled) {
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
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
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
  );
};

export { ColorPicker };
