'use client';

import { type ComponentProps, type ReactNode, useRef } from 'react';

import { CalendarIcon } from 'lucide-react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField } from '../../../core';
import { TRIGGER_TEXT } from '../../../lib/control-size';
import { Button } from '../button';
import { Popover } from '../popover';

/** What every date picker's trigger and form value accept. */
export interface PickerProps extends Pick<
  ComponentProps<'button'>,
  'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
> {
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Needs a value inside a `Form.Field`, falling back to the Field's `required`. */
  required?: boolean;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  /** The id of the form to submit with, when the control is outside it. */
  form?: string;
}

interface Props extends PickerProps {
  name?: string;
  /** The entries to submit under `name`. Empty without a value. */
  formValues: readonly string[];
  /** The value as one string for `Form.Field` to validate. */
  fieldValue: string;
  /** The value as shown on the trigger. */
  text?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The popup's content. */
  children: ReactNode;
}

/** The trigger, popup and form wiring that the date pickers share. */
const Picker = ({
  name,
  form,
  formValues,
  fieldValue,
  text,
  placeholder,
  className,
  disabled,
  required,
  size,
  open,
  onOpenChange,
  children,
  ...triggerProps
}: Props) => {
  const { componentSize } = useConfig();
  const resolvedSize = size ?? componentSize ?? 'middle';
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <formField.FieldControl
      {...triggerProps}
      value={fieldValue}
      name={name}
      required={required}
      disabled={disabled}
      open={open}
      isNamedByContent
      focusControl={() => trigger.current?.focus()}
    >
      {field => (
        <>
          {field.name &&
            formValues.map((value, index) => (
              <input
                key={index}
                type="hidden"
                name={field.name}
                form={form}
                disabled={field.disabled}
                value={value}
              />
            ))}
          <Popover
            placement="bottomLeft"
            open={open}
            onOpenChange={onOpenChange}
            content={
              <formField.DetachedField>{children}</formField.DetachedField>
            }
          >
            <Button
              {...field.controlProps}
              ref={trigger}
              size={resolvedSize}
              icon={<CalendarIcon />}
              data-empty={!text}
              disabled={field.disabled}
              className={cn(
                'w-full justify-start text-left font-normal',
                TRIGGER_TEXT[resolvedSize],
                'data-[empty=true]:text-muted-foreground',
                className,
                //
              )}
            >
              {text ?? placeholder}
            </Button>
          </Popover>
        </>
      )}
    </formField.FieldControl>
  );
};

export { Picker };
