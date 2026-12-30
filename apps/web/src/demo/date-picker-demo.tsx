import { useState } from 'react';

import { format } from 'date-fns';

import { DatePicker, type DateRange, Space, Typography } from '@repo/ui';

export default function DatePickerDemo() {
  const [date, setDate] = useState<Date>();
  const [range, setRange] = useState<DateRange>();
  const [dateTime, setDateTime] = useState<Date>();

  return (
    <Space orientation="vertical" align="start" size="middle">
      <DatePicker onChange={setDate} />
      <Typography.Text className="text-sm text-muted-foreground">
        Selected: {date ? format(date, 'PPP') : 'none'}
      </Typography.Text>
      <DatePicker
        showTime={{ minuteStep: 15 }}
        onChange={setDateTime}
        placeholder="Pick a date and time"
      />
      <Typography.Text className="text-sm text-muted-foreground">
        Date and time: {dateTime ? format(dateTime, 'PPP HH:mm') : 'none'}
      </Typography.Text>
      <DatePicker.Range minDate={new Date()} onChange={setRange} />
      <Typography.Text className="text-sm text-muted-foreground">
        From today on:{' '}
        {range
          ? `${format(range.start, 'PP')} – ${format(range.end, 'PP')}`
          : 'none'}
      </Typography.Text>
    </Space>
  );
}
