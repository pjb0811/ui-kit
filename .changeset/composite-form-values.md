---
'@repo/ui': minor
---

DatePicker, ColorPicker, Cascader and Segmented accept `name` and `form`, so their values are submitted with a form instead of being left out of its `FormData`. DatePicker submits local `YYYY-MM-DD` (`YYYY-MM-DDTHH:mm` with `showTime`), Cascader one entry per level, ColorPicker the color string and Segmented the selected value. Disabled controls, an empty DatePicker or Cascader, and a Segmented value that matches no option are left out.
