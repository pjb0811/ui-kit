'use client';

import * as React from 'react';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { useMergedRef } from '@jbpark/use-hooks';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField } from '../../core';

export interface Option {
  label: string;
  value: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

// Each item is the shared control height minus the group's 2px padding on both
// sides, so the whole group lines up with other controls.
const sizeClasses: Record<ComponentSize, string> = {
  small: 'min-h-5 px-2 text-xs',
  middle: 'min-h-7 px-3 text-sm',
  large: 'min-h-9 px-4 text-base',
};

export interface Props extends Omit<
  ToggleGroup.Props,
  | 'children'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onChange'
  | 'multiple'
> {
  options: readonly (string | Option)[];
  value?: string;
  defaultValue?: string;
  /** Clicking the selected item keeps it selected. */
  onChange?: (value: string) => void;
  size?: ComponentSize;
  /**
   * Submits the selected option's value under this name with the surrounding
   * form. A value that matches no option is left out.
   */
  name?: string;
  /** The id of the form to submit with, when the control is outside it. */
  form?: string;
  classNames?: {
    item?: string;
    activeItem?: string;
  };
}

const Segmented = ({
  options,
  value,
  defaultValue,
  onChange,
  size,
  name,
  form,
  className,
  classNames,
  disabled,
  orientation = 'horizontal',
  ref,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  onFocus,
  onBlur,
  ...props
}: Props) => {
  const normalizedOptions = options.map(option =>
    typeof option === 'string'
      ? { label: option, value: option, disabled: false, icon: null }
      : option,
  );
  const firstEnabled = normalizedOptions.find(
    option => !option.disabled,
  )?.value;
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? firstEnabled,
  );
  const selectedValue = value !== undefined ? value : internalValue;
  const selectedOption = normalizedOptions.find(
    option => option.value === selectedValue,
  );
  const { componentSize } = useConfig();
  const group = React.useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(group, ref);
  const resolvedSize = size ?? componentSize ?? 'middle';

  const handleValueChange = (values: string[]) => {
    const nextValue = values[0];

    if (nextValue === undefined || nextValue === selectedValue) {
      return;
    }

    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onChange?.(nextValue);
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
      value={
        selectedOption && !selectedOption.disabled ? selectedOption.value : ''
      }
      name={name}
      disabled={disabled}
      focusControl={() =>
        group.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
      }
    >
      {({ controlProps, ...field }) => (
        <>
          {field.name && selectedOption && (
            <input
              type="hidden"
              name={field.name}
              form={form}
              disabled={field.disabled || selectedOption.disabled}
              value={selectedOption.value}
            />
          )}
          <ToggleGroup
            {...props}
            {...controlProps}
            ref={mergedRef}
            data-slot="segmented"
            disabled={field.disabled}
            orientation={orientation}
            value={selectedValue === undefined ? [] : [selectedValue]}
            onValueChange={handleValueChange}
            className={cn(
              `inline-flex w-fit gap-0.5 rounded-lg bg-muted p-0.5
              aria-invalid:ring-1 aria-invalid:ring-destructive
              data-[orientation=vertical]:flex-col`,
              className,
              //
            )}
          >
            {normalizedOptions.map(option => (
              <Toggle
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  `inline-flex items-center justify-center gap-1.5 rounded-md
                  font-medium whitespace-nowrap text-muted-foreground
                  outline-none hover:text-foreground focus-visible:ring-[3px]
                  focus-visible:ring-ring/50 disabled:cursor-not-allowed
                  disabled:opacity-50 data-pressed:bg-background
                  data-pressed:text-foreground data-pressed:shadow-xs`,
                  sizeClasses[resolvedSize],
                  classNames?.item,
                  selectedValue === option.value && classNames?.activeItem,
                  //
                )}
              >
                {option.icon}
                {option.label}
              </Toggle>
            ))}
          </ToggleGroup>
        </>
      )}
    </formField.FieldControl>
  );
};

export { Segmented };
