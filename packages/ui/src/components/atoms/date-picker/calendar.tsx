'use client';

import { type ComponentProps, useState } from 'react';

import { useConfig } from '@repo/ui/providers';

import { calendar } from '../../../core';
import { type IsDateDisabled } from '../../../lib/date-limits';
import { useLocale } from '../../../providers/config';

type CoreProps = ComponentProps<typeof calendar.Calendar>;
type Modifiers = Parameters<
  NonNullable<NonNullable<CoreProps['labels']>['labelDayButton']>
>[1];

type Props = CoreProps & {
  /** Returns the month to show first. It runs as the popup opens. */
  getOpeningMonth: () => Date;
  isDateDisabled: IsDateDisabled;
  /** Says what a selected day is, such as the start of a range. */
  describeSelected?: (modifiers: Modifiers) => string;
};

/** The calendar in a picker's popup, with text from `Config`'s locale. */
const PickerCalendar = ({
  getOpeningMonth,
  isDateDisabled,
  describeSelected,
  ...props
}: Props) => {
  const { direction } = useConfig();
  const { DatePicker: text } = useLocale();
  const [openingMonth] = useState(getOpeningMonth);

  return (
    <calendar.Calendar
      {...props}
      dir={direction}
      locale={text.dateLocale}
      defaultMonth={openingMonth}
      disabled={isDateDisabled}
      // All set here: DayPicker's own labels stay English with a date-fns locale.
      labels={{
        labelNav: () => text.navigation,
        labelGrid: (month, _options, dateLib) =>
          dateLib?.formatMonthYear(month) ?? month.toLocaleDateString(),
        labelPrevious: () => text.previousMonth,
        labelNext: () => text.nextMonth,
        labelDayButton: (date, modifiers, _options, dateLib) =>
          [
            modifiers.today && text.today,
            dateLib?.format(date, 'PPPP') ?? date.toLocaleDateString(),
            modifiers.selected &&
              (describeSelected?.(modifiers) ?? text.selected),
          ]
            .filter(Boolean)
            .join(', '),
      }}
    />
  );
};

export { PickerCalendar };
