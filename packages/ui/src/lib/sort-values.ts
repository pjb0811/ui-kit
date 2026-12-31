// NaN and invalid dates have no place in an order, so they count as empty.
const isEmptyValue = (value: unknown) =>
  value == null ||
  value === '' ||
  Number.isNaN(value instanceof Date ? value.getTime() : value);

const compareValues = (a: unknown, b: unknown, collator: Intl.Collator) => {
  const isText = typeof a === 'string' || typeof b === 'string';

  if (!isText) {
    const left = a instanceof Date ? a.getTime() : a;
    const right = b instanceof Date ? b.getTime() : b;
    const isOrdered = [left, right].every(value =>
      ['number', 'bigint', 'boolean'].includes(typeof value),
    );

    if (isOrdered) {
      return Number(left! > right!) - Number(left! < right!);
    }
  }

  return collator.compare(String(a), String(b));
};

/**
 * Sorts a copy of `items` by the value `getValue` returns: numbers, dates and
 * booleans by size, the rest as text in the order of `language`. Empty values
 * go last in both directions, and equal ones keep their order.
 */
export const sortByValue = <T>(
  items: T[],
  getValue: (item: T) => unknown,
  isDescending: boolean,
  language: string,
) => {
  const collator = new Intl.Collator(language, { numeric: true });

  return [...items].sort((a, b) => {
    const left = getValue(a);
    const right = getValue(b);
    const isLeftEmpty = isEmptyValue(left);
    const isRightEmpty = isEmptyValue(right);

    if (isLeftEmpty || isRightEmpty) {
      return Number(isLeftEmpty) - Number(isRightEmpty);
    }

    const order = compareValues(left, right, collator);

    return isDescending ? -order : order;
  });
};
