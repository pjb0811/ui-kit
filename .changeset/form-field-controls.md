---
'@repo/ui': minor
---

`Form.Field` now works with every form control below, placed directly inside it: Input.Number, Input.OTP, AutoComplete, Mentions, Select with `searchable` or `multiple`, TreeSelect, Cascader, DatePicker, TimePicker, ColorPicker, Checkbox.Group, Radio.Group, Switch, Segmented, Slider and Rate. Input.Search works through `Form.Control`. The Field's label, description, error, `invalid`, `disabled` and `name` reach the control, and a failed submission focuses the first invalid one.

**`required` on a `Form.Field` now applies to every supported control.** Before, a Select or Checkbox inside a required Field showed the marker but still submitted while empty, unless it had its own `required`. Set `required={false}` on the control to keep that.

Checkbox, Checkbox.Group, Radio.Group, Switch, Rate, DatePicker, Cascader and TreeSelect accept `required`, and the types of Switch and Slider now include `name`.
