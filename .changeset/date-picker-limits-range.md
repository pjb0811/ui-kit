---
'@repo/ui': minor
---

DatePicker accepts `minDate`, `maxDate` and `disabledDate`, with the same meaning as on Calendar. They compare local calendar days. A value outside the limits is still shown, and the popup opens on the nearest month that has a day to choose. With `showTime` the limits apply to the day and not to the time.

Add `DatePicker.Range`, which picks a start and an end date. Its value is `{ start, end }`, and `onChange` is called only with a complete range. The same limits apply, and a range never contains a day ruled out by `disabledDate`. In a form it submits two `YYYY-MM-DD` entries under its `name`.

DatePicker's calendar now follows `Config`: its month names, weekday names, labels and first day of the week come from the `locale`, and it follows `direction`. Before, they were always English. The `DatePicker` locale group has new keys for this text.
