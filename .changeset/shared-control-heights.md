---
'@repo/ui': minor
---

Single-line form controls now share one height scale with Button: 24px for `small`, 32px for `middle` and 40px for `large`. **This changes how existing apps look.** At the default size, Input, Input.Search, Input.Number, Input.OTP, Select, TreeSelect, AutoComplete and TimePicker shrink from 36px to 32px, Segmented shrinks from 40px to 32px, and ColorPicker grows from 30px to 32px. DatePicker, Cascader and TreeSelect use the same 14px text as Select. Button does not change.

Input, Input.Search, Select, TreeSelect, AutoComplete, DatePicker, Cascader and ColorPicker accept `size` and follow `Config`'s `componentSize`, which they ignored or could not override before. A number passed as `size` to Input or Input.Search is still the native attribute. To keep the old height in one place, pass a class such as `className="h-9"`.
