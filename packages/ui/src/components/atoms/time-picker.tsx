'use client';

import * as React from 'react';

import { useMergedRef } from '@jbpark/use-hooks';
import { CircleX } from 'lucide-react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { form, formField } from '../../core';
import { useLocale } from '../../providers/config';
import { Button } from './button';
import { Input } from './input';

export interface Props extends Omit<
  React.ComponentPropsWithRef<'input'>,
  'children' | 'defaultValue' | 'onChange' | 'size' | 'step' | 'type' | 'value'
> {
  /** Visible label. An external label or aria-label can be used instead. */
  label?: string;
  /** A local time in 24-hour HH:mm form; null keeps a controlled field empty. */
  value?: string | null;
  defaultValue?: string;
  /** Called with HH:mm, or null when the field is cleared. */
  onChange?: (value: string | null) => void;
  /** Positive whole-minute interval. Native time inputs use seconds for step. */
  minuteStep?: number;
  allowClear?: boolean;
  clearLabel?: string;
  size?: ComponentSize;
  classNames?: {
    label?: string;
    input?: string;
    clear?: string;
  };
}

const TimePicker = ({
  ref,
  id,
  label,
  value,
  defaultValue,
  onChange,
  minuteStep = 1,
  allowClear = true,
  clearLabel: clearLabelProp,
  size,
  disabled,
  readOnly,
  required,
  className,
  classNames,
  ...props
}: Props) => {
  const localeText = useLocale();
  const clearLabel = clearLabelProp ?? localeText.TimePicker.clear;
  const resolvedRequired = formField.useFieldRequired(required);
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRef(inputRef, ref);
  const { componentSize } = useConfig();
  const resolvedSize = size ?? componentSize ?? 'middle';
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    defaultValue ?? '',
  );
  const currentValue = isControlled ? (value ?? '') : uncontrolledValue;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.currentTarget.value;

    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }

    onChange?.(nextValue || null);
  };

  const handleClear = () => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    // Use the native setter so React detects the value change and emits the
    // same ChangeEvent as typing, including for controlled inputs.
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(input),
      'value',
    )?.set;

    setter?.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  };

  return (
    <div data-slot="time-picker" className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn('mb-1.5 block text-sm font-medium', classNames?.label)}
        >
          {label}
        </label>
      )}
      <div className="flex items-center gap-1">
        <form.Field.Control
          {...props}
          ref={mergedRef}
          id={inputId}
          render={<Input size={resolvedSize} />}
          type="time"
          step={minuteStep * 60}
          required={resolvedRequired}
          disabled={disabled}
          readOnly={readOnly}
          value={isControlled ? (value ?? '') : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          onChange={handleChange}
          className={cn(
            'min-w-0 flex-1',
            classNames?.input,
            //
          )}
        />
        {allowClear && currentValue && !disabled && !readOnly && (
          <Button
            htmlType="button"
            variant="text"
            shape="circle"
            size={resolvedSize}
            icon={<CircleX />}
            aria-label={clearLabel}
            data-time-picker-clear=""
            className={cn(classNames?.clear)}
            onClick={handleClear}
          />
        )}
      </div>
    </div>
  );
};

export { TimePicker };
