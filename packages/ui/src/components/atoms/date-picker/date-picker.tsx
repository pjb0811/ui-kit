'use client';

import { useState } from 'react';

import { useControllableState } from '@jbpark/use-hooks';
import { format } from 'date-fns';

import {
  type DateLimits,
  createIsDateDisabled,
  findSelectableMonth,
} from '../../../lib/date-limits';
import { useLocale } from '../../../providers/config';
import { Button } from '../button';
import { TimePicker } from '../time-picker';
import { PickerCalendar } from './calendar';
import { Picker, type PickerProps } from './picker';

interface Props extends PickerProps, DateLimits {
  defaultValue?: Date;
  /** Shown as given, also outside the limits. */
  value?: Date;
  /**
   * Pick a local date and time together. Optionally configure the minute
   * interval. The limits apply to the day and not to the time.
   */
  showTime?: boolean | { minuteStep?: number };
  /**
   * Submits the value under this name with the surrounding form, in local time:
   * `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `showTime`. An empty value is left out.
   */
  name?: string;
  onChange?: (date: Date | undefined) => void;
}

const toTimeValue = (date?: Date) =>
  date
    ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    : '00:00';

const DatePicker = ({
  defaultValue,
  value: _value,
  placeholder,
  minDate,
  maxDate,
  disabledDate,
  showTime = false,
  onChange: _onChange = () => {},
  ...props
}: Props) => {
  const localeText = useLocale();
  const [value, onChange] = useControllableState<Date | undefined>({
    value: _value,
    defaultValue,
    onChange: _onChange,
  });
  const [open, setOpen] = useState(false);
  const [draftDate, setDraftDate] = useState<Date | undefined>(value);
  const [draftTime, setDraftTime] = useState(toTimeValue(value));
  const minuteStep =
    typeof showTime === 'object' ? showTime.minuteStep : undefined;
  const limits = { minDate, maxDate, disabledDate };
  const isDateDisabled = createIsDateDisabled(limits);
  const canConfirm = draftDate && draftTime && !isDateDisabled(draftDate);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && showTime) {
      setDraftDate(value);
      setDraftTime(toTimeValue(value));
    }

    setOpen(nextOpen);
  };

  const handleConfirm = () => {
    if (!canConfirm) {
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
    <Picker
      {...props}
      fieldValue={formValue}
      formValues={formValue ? [formValue] : []}
      placeholder={placeholder ?? localeText.DatePicker.placeholder}
      text={
        value &&
        format(value, showTime ? 'PPP HH:mm' : 'PPP', {
          locale: localeText.DatePicker.dateLocale,
        })
      }
      open={open}
      onOpenChange={handleOpenChange}
    >
      <PickerCalendar
        mode="single"
        getOpeningMonth={() =>
          findSelectableMonth(value ?? new Date(), limits, isDateDisabled)
        }
        isDateDisabled={isDateDisabled}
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
        <div className="flex flex-col gap-3 border-t border-border p-3">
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
              disabled={!canConfirm}
              onClick={handleConfirm}
            >
              {localeText.ok}
            </Button>
          </div>
        </div>
      )}
    </Picker>
  );
};

export { DatePicker };
export type { Props };
