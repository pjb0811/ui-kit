'use client';

import { useRef, useState } from 'react';

import { useControllableState } from '@jbpark/use-hooks';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { calendar, formField } from '../../core';
import { TRIGGER_TEXT } from '../../lib/control-size';
import { useLocale } from '../../providers/config';
import { Button } from './button';
import { Popover } from './popover';
import { TimePicker } from './time-picker';

const { Calendar } = calendar;

interface Props extends Pick<
  React.ComponentProps<'button'>,
  'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
> {
  defaultValue?: Date;
  value?: Date;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Needs a date inside a `Form.Field`, falling back to the Field's `required`. */
  required?: boolean;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  /** Pick a local date and time together. Optionally configure the minute interval. */
  showTime?: boolean | { minuteStep?: number };
  /**
   * Submits the value under this name with the surrounding form, in local time:
   * `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `showTime`. An empty value is left out.
   */
  name?: string;
  /** The id of the form to submit with, when the control is outside it. */
  form?: string;
  onChange?: (date: Date | undefined) => void;
}

const toTimeValue = (date?: Date) =>
  date
    ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    : '00:00';

const DatePicker = ({
  defaultValue,
  value: _value,
  placeholder: placeholderProp,
  className,
  disabled,
  required,
  size,
  showTime = false,
  name,
  form,
  onChange: _onChange = () => {},
  ...triggerProps
}: Props) => {
  const localeText = useLocale();
  const { componentSize } = useConfig();
  const resolvedSize = size ?? componentSize ?? 'middle';
  const placeholder = placeholderProp ?? localeText.DatePicker.placeholder;
  const [value, onChange] = useControllableState<Date | undefined>({
    value: _value,
    defaultValue,
    onChange: _onChange,
  });
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [draftDate, setDraftDate] = useState<Date | undefined>(value);
  const [draftTime, setDraftTime] = useState(toTimeValue(value));
  const minuteStep =
    typeof showTime === 'object' ? showTime.minuteStep : undefined;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && showTime) {
      setDraftDate(value);
      setDraftTime(toTimeValue(value));
    }

    setOpen(nextOpen);
  };

  const handleConfirm = () => {
    if (!draftDate || !draftTime) {
      return;
    }

    const [hours, minutes] = draftTime.split(':').map(Number);

    onChange(
      new Date(
        draftDate.getFullYear(),
        draftDate.getMonth(),
        draftDate.getDate(),
        hours,
        minutes,
      ),
    );
    setOpen(false);
  };

  const formValue = value
    ? format(value, showTime ? "yyyy-MM-dd'T'HH:mm" : 'yyyy-MM-dd')
    : '';

  return (
    <formField.FieldControl
      {...triggerProps}
      value={formValue}
      name={name}
      required={required}
      disabled={disabled}
      open={open}
      isNamedByContent
      focusControl={() => trigger.current?.focus()}
    >
      {field => (
        <>
          {field.name && value && (
            <input
              type="hidden"
              name={field.name}
              form={form}
              disabled={field.disabled}
              value={formValue}
            />
          )}
          <Popover
            placement="bottomLeft"
            open={open}
            onOpenChange={handleOpenChange}
            content={
              <formField.DetachedField>
                <Calendar
                  mode="single"
                  selected={showTime ? draftDate : value}
                  onSelect={date => {
                    if (showTime) {
                      setDraftDate(date);
                    } else {
                      onChange(date);
                      setOpen(false);
                    }
                  }}
                />
                {showTime && (
                  <div
                    className="flex flex-col gap-3 border-t border-border p-3"
                  >
                    <TimePicker
                      label={localeText.DatePicker.time}
                      value={draftTime}
                      onChange={time => setDraftTime(time ?? '')}
                      minuteStep={minuteStep}
                      allowClear={false}
                      size="small"
                    />
                    <div className="flex justify-end gap-2">
                      <Button size="small" onClick={() => setOpen(false)}>
                        {localeText.cancel}
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        disabled={!draftDate || !draftTime}
                        onClick={handleConfirm}
                      >
                        {localeText.ok}
                      </Button>
                    </div>
                  </div>
                )}
              </formField.DetachedField>
            }
          >
            <Button
              {...field.controlProps}
              ref={trigger}
              size={resolvedSize}
              icon={<CalendarIcon />}
              data-empty={!value}
              disabled={field.disabled}
              className={cn(
                'w-full justify-start text-left font-normal',
                TRIGGER_TEXT[resolvedSize],
                'data-[empty=true]:text-muted-foreground',
                className,
                //
              )}
            >
              {value
                ? format(value, showTime ? 'PPP HH:mm' : 'PPP', {
                    locale: localeText.DatePicker.dateLocale,
                  })
                : placeholder}
            </Button>
          </Popover>
        </>
      )}
    </formField.FieldControl>
  );
};

export { DatePicker };
export type { Props };
