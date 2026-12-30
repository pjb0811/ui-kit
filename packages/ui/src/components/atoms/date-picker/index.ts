import { DatePicker as DatePickerImpl, type Props } from './date-picker';
import { type DateRange, Range, type Props as RangeProps } from './range';

type DatePickerComponent = typeof DatePickerImpl & { Range: typeof Range };

const DatePicker = DatePickerImpl as DatePickerComponent;

DatePicker.Range = Range;

export { DatePicker };
export type { DateRange, Props, RangeProps };
