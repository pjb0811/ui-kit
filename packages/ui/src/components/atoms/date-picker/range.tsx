'use client';

import { useState } from 'react';

import { useControllableState } from '@jbpark/use-hooks';
import { format } from 'date-fns';

import {
  type DateLimits,
  createIsDateDisabled,
  findSelectableMonth,
  hasDisabledDate,
} from '../../../lib/date-limits';
import { useLocale } from '../../../providers/config';
import { PickerCalendar } from './calendar';
import { Picker, type PickerProps } from './picker';

/** Two local dates, both included. They are equal for a one-day range. */
export interface DateRange {
  start: Date;
  end: Date;
}

export interface Props extends PickerProps, DateLimits {
  defaultValue?: DateRange;
  /**
   * Shown as given, also outside the limits. Pass null for an explicitly empty
   * controlled range.
   */
  value?: DateRange | null;
  /**
   * Submits the start and the end as two `YYYY-MM-DD` entries under this name,
   * in local time. An empty range is left out.
   */
  name?: string;
  /** Called with a complete range, and not when only its first day is chosen. */
  onChange?: (range: DateRange) => void;
}

const Range = ({
  defaultValue,
  value: valueProp,
  placeholder,
  minDate,
  maxDate,
  disabledDate,
  onChange,
  ...props
}: Props) => {
  const { DatePicker: text } = useLocale();
  const [value, setValue] = useControllableState<DateRange | null | undefined>({
    value: valueProp,
    defaultValue,
    onChange: range => range && onChange?.(range),
  });
  const [open, setOpen] = useState(false);
  // The first chosen day, until the second one completes the range.
  const [firstDay, setFirstDay] = useState<Date>();
  const limits = { minDate, maxDate, disabledDate };
  const isDateDisabled = createIsDateDisabled(limits);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setFirstDay(undefined);
    }

    setOpen(nextOpen);
  };

  const handleSelect = (day: Date) => {
    if (!firstDay) {
      setFirstDay(day);

      return;
    }

    const [start, end] = day < firstDay ? [day, firstDay] : [firstDay, day];

    if (hasDisabledDate(start, end, isDateDisabled)) {
      setFirstDay(day);

      return;
    }

    setValue({ start, end });
    setOpen(false);
  };

  const committed = value ? { from: value.start, to: value.end } : undefined;
  const shown = firstDay ? { from: firstDay, to: undefined } : committed;
  const formValues = value
    ? [value.start, value.end].map(date => format(date, 'yyyy-MM-dd'))
    : [];

  return (
    <Picker
      {...props}
      fieldValue={value ? JSON.stringify(formValues) : ''}
      formValues={formValues}
      placeholder={placeholder ?? text.rangePlaceholder}
      text={
        value
          ? [value.start, value.end]
              .map(date => format(date, 'PP', { locale: text.dateLocale }))
              .join(' – ')
          : undefined
      }
      open={open}
      onOpenChange={handleOpenChange}
    >
      <PickerCalendar
        mode="range"
        getOpeningMonth={() =>
          findSelectableMonth(
            value?.start ?? new Date(),
            limits,
            isDateDisabled,
          )
        }
        isDateDisabled={isDateDisabled}
        selected={shown}
        onSelect={(_, day) => handleSelect(day)}
        describeSelected={modifiers =>
          [
            (modifiers.range_start || firstDay) && text.rangeStart,
            modifiers.range_end && text.rangeEnd,
          ]
            .filter(Boolean)
            .join(', ') || text.inRange
        }
      />
      <p
        role="status"
        className="mt-3 text-center text-xs text-muted-foreground"
      >
        {firstDay ? text.chooseEnd : text.chooseStart}
      </p>
    </Picker>
  );
};

export { Range };
