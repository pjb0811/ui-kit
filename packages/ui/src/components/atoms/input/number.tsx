'use client';

import * as React from 'react';

import { NumberField, type NumberFieldRoot } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField } from '../../../core';
import { CONTROL_HEIGHT } from '../../../lib/control-size';
import { useLocale } from '../../../providers/config';
import { Button } from '../button';
import { Input } from './input';

export interface Props extends Omit<
  React.ComponentProps<typeof NumberField.Root>,
  'children' | 'onValueChange'
> {
  /** Visible input label. Alternatively, pair `id` with an external label. */
  label?: string;
  /** Called with the numeric value (or null when cleared). */
  onChange?: (
    value: number | null,
    eventDetails: NumberFieldRoot.ChangeEventDetails,
  ) => void;
  placeholder?: string;
  size?: ComponentSize;
  classNames?: {
    label?: string;
    group?: string;
    input?: string;
    decrement?: string;
    increment?: string;
  };
}

const Number = ({
  ref,
  id,
  label,
  onChange,
  placeholder,
  size,
  required,
  className,
  classNames,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}: Props) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const { componentSize } = useConfig();
  const localeText = useLocale();
  const resolvedRequired = formField.useFieldRequired(required);
  const resolvedSize = size ?? componentSize ?? 'middle';

  return (
    <NumberField.Root
      {...props}
      ref={ref}
      id={inputId}
      required={resolvedRequired}
      onValueChange={onChange}
      data-slot="input-number"
      className={cn('w-full', className)}
    >
      {label && (
        <label
          htmlFor={inputId}
          className={cn('mb-1.5 block text-sm font-medium', classNames?.label)}
        >
          {label}
        </label>
      )}
      <NumberField.Group
        className={cn(
          `flex w-full items-stretch overflow-hidden rounded-md border
          border-input shadow-xs focus-within:border-ring
          focus-within:ring-[3px] focus-within:ring-ring/50
          has-[input[aria-invalid=true]]:border-destructive
          has-[input[aria-invalid=true]]:ring-destructive/20`,
          CONTROL_HEIGHT[resolvedSize],
          classNames?.group,
          //
        )}
      >
        <NumberField.Decrement
          aria-label={localeText.InputNumber.decrease}
          render={
            <Button
              variant="text"
              size="small"
              icon={<Minus />}
              className={cn(
                'h-full! rounded-none px-2!',
                classNames?.decrement,
              )}
            />
          }
        />
        <NumberField.Input
          render={<Input size={resolvedSize} />}
          placeholder={placeholder}
          {...formField.definedProps({
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledBy,
            'aria-describedby': ariaDescribedBy,
          })}
          className={cn(
            `h-full min-w-0 flex-1 rounded-none border-0 text-center shadow-none
            focus-visible:ring-0`,
            classNames?.input,
            //
          )}
        />
        <NumberField.Increment
          aria-label={localeText.InputNumber.increase}
          render={
            <Button
              variant="text"
              size="small"
              icon={<Plus />}
              className={cn(
                'h-full! rounded-none px-2!',
                classNames?.increment,
              )}
            />
          }
        />
      </NumberField.Group>
    </NumberField.Root>
  );
};

export { Number };
