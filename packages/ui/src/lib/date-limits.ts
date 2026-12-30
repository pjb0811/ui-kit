/** Which dates can be chosen. Only the local calendar day of each date counts. */
export interface DateLimits {
  /** The first day that can be chosen. */
  minDate?: Date;
  /** The last day that can be chosen. */
  maxDate?: Date;
  /** Returns true for a day that cannot be chosen. It gets local midnight. */
  disabledDate?: (date: Date) => boolean;
}

export type IsDateDisabled = (date: Date) => boolean;

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Combines the limits into one check. */
export const createIsDateDisabled = ({
  minDate,
  maxDate,
  disabledDate,
}: DateLimits): IsDateDisabled => {
  const min = minDate && startOfDay(minDate);
  const max = maxDate && startOfDay(maxDate);

  return date => {
    const day = startOfDay(date);

    return Boolean(
      (min && day < min) || (max && day > max) || disabledDate?.(day),
    );
  };
};

/** Whether any day from `start` to `end`, both included, cannot be chosen. */
export const hasDisabledDate = (
  start: Date,
  end: Date,
  isDateDisabled: IsDateDisabled,
) => {
  const day = startOfDay(start);

  while (day <= end) {
    if (isDateDisabled(day)) {
      return true;
    }

    day.setDate(day.getDate() + 1);
  }

  return false;
};

const MONTHS_TO_SEARCH = 12;

/**
 * Finds the month to open a calendar on: the month of `date`, or the nearest
 * one within a year of it, and of the limits, that has a day to choose.
 */
export const findSelectableMonth = (
  date: Date,
  { minDate, maxDate }: DateLimits,
  isDateDisabled: IsDateDisabled,
) => {
  let nearest = date;

  if (minDate && date < minDate) {
    nearest = minDate;
  } else if (maxDate && date > maxDate) {
    nearest = maxDate;
  }

  const monthAt = (offset: number) =>
    new Date(nearest.getFullYear(), nearest.getMonth() + offset, 1);

  for (let distance = 0; distance <= MONTHS_TO_SEARCH; distance += 1) {
    for (const offset of [distance, -distance]) {
      const month = monthAt(offset);
      const days = new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        0,
      ).getDate();
      const hasSelectableDay = Array.from(
        { length: days },
        (_, index) =>
          new Date(month.getFullYear(), month.getMonth(), index + 1),
      ).some(day => !isDateDisabled(day));

      if (hasSelectableDay) {
        return month;
      }
    }
  }

  return monthAt(0);
};
