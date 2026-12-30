import { type ReactNode, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import {
  AutoComplete,
  Button,
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  Mentions,
  Radio,
  Rate,
  Segmented,
  Select,
  Slider,
  Switch,
  TimePicker,
  TreeSelect,
} from '@repo/ui';

const meta: Meta<typeof Form> = {
  title: 'Data Entry/Form/Controls',
  component: Form,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof meta>;

const DESCRIPTION = 'Shown to your team.';
const ERROR = 'Pick another value.';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'pear', label: 'Pear' },
];
const regions = [
  {
    value: 'asia',
    label: 'Asia',
    children: [{ value: 'seoul', label: 'Seoul' }],
  },
];

interface CaseProps {
  /** An empty control. It takes `required` from its Field. */
  empty: ReactNode;
  /** The same control with a value. */
  filled: ReactNode;
}

function FieldStates({ empty, filled }: CaseProps) {
  const [submitted, setSubmitted] = useState('');

  return (
    <div className="flex max-w-sm flex-col gap-5">
      <Form
        onSubmit={event => {
          event.preventDefault();
          setSubmitted(
            JSON.stringify([...new FormData(event.currentTarget).entries()]),
          );
        }}
      >
        <Form.Field
          name="value"
          label="Value"
          description={DESCRIPTION}
          required
        >
          {empty}
        </Form.Field>
        <Form.Field name="locked" label="Locked" disabled>
          {filled}
        </Form.Field>
        <Button htmlType="submit">Submit</Button>
        <output aria-label="Submitted values">{submitted}</output>
      </Form>
      <Form>
        <Form.Field name="broken" label="Broken" error={ERROR}>
          {filled}
        </Form.Field>
      </Form>
    </div>
  );
}

interface Case extends CaseProps {
  /** Role of the element that the Field's label names. */
  role?: string;
  /** Finds the labelled element when it has no role. */
  find?: (canvas: ReturnType<typeof within>, label: string) => HTMLElement;
  /** Gives the empty control a value. `body` also holds open popups. */
  fill: (control: HTMLElement, body: ReturnType<typeof within>) => unknown;
  /** The submitted entries for the filled control. */
  entries: string[];
  /** A group takes its name from the label, but a click on it focuses nothing. */
  isGroup?: boolean;
  /** A click on the label also toggles the control, as on a native checkbox. */
  isToggle?: boolean;
  /** The control always has a value, so `required` never blocks it. */
  hasValue?: boolean;
}

const fieldStory = ({
  empty,
  filled,
  role = '',
  find: findControl,
  fill,
  entries,
  isGroup = false,
  isToggle = false,
  hasValue = false,
}: Case): Story => ({
  render: () => <FieldStates empty={empty} filled={filled} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const find = (label: string) =>
      findControl?.(canvas, label) ??
      canvas.getByRole(role, { name: new RegExp(`^${label}`) });
    const isInvalid = (label: string) =>
      find(label).matches(
        '[aria-invalid="true"], :has([role]:not([role="alert"])[aria-invalid="true"], input[aria-invalid="true"])',
      );
    const output = canvas.getByLabelText('Submitted values');
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: 'Submit' }));

    // The label names the control, and the messages describe it.
    await expect(find('Value')).toHaveAccessibleDescription(
      expect.stringContaining(DESCRIPTION),
    );
    await expect(find('Broken')).toHaveAccessibleDescription(
      expect.stringContaining(ERROR),
    );
    await expect(isInvalid('Broken')).toBe(true);

    // A label also opens the popup of a Select, which then takes the focus.
    if (!isGroup) {
      await userEvent.click(canvas.getByText('Value'));
      await waitFor(() =>
        expect(find('Value').matches(':focus, [aria-expanded="true"]')).toBe(
          true,
        ),
      );
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(find('Value')).not.toHaveAttribute('aria-expanded', 'true'),
      );
    }

    if (isToggle) {
      await userEvent.click(canvas.getByText('Value'));
    }

    // `disabled` reaches the control or every option in it.
    const locked = find('Locked');
    const targets = isGroup
      ? locked.querySelectorAll(
          '[role="radio"], [role="checkbox"], button, input',
        )
      : [locked];

    await expect(targets.length).toBeGreaterThan(0);

    for (const target of targets) {
      await expect(
        target.matches(':disabled, [aria-disabled="true"], [data-disabled]'),
      ).toBe(true);
    }

    if (!hasValue) {
      await submit();
      await expect(output).toBeEmptyDOMElement();
      await waitFor(() => expect(isInvalid('Value')).toBe(true));
      await expect(canvas.getAllByRole('alert')).toHaveLength(2);
      await waitFor(() =>
        expect(
          find('Value').contains(canvasElement.ownerDocument.activeElement),
        ).toBe(true),
      );
    }

    await fill(find('Value'), body);
    await waitFor(async () => {
      await submit();
      await expect(output).toHaveTextContent(
        JSON.stringify(entries.map(entry => ['value', entry])),
      );
    });
    await expect(isInvalid('Value')).toBe(false);
  },
});

// Escape closes the suggestions, which cover the rest of the page.
const type = (text: string) => (control: HTMLElement) =>
  userEvent.type(control, `${text}{Escape}`);

const pick =
  (role: string, ...names: string[]) =>
  async (control: HTMLElement, body: ReturnType<typeof within>) => {
    await userEvent.click(control);

    for (const name of names) {
      await userEvent.click(await body.findByRole(role, { name }));
    }

    if (names.length > 1) {
      await userEvent.keyboard('{Escape}');
    }
  };

const pickInside = (role: string, name: string) => (control: HTMLElement) =>
  userEvent.click(within(control).getByRole(role, { name }));

export const InputControl: Story = fieldStory({
  empty: <Form.Control />,
  filled: <Form.Control defaultValue="ui" />,
  role: 'textbox',
  fill: type('ui'),
  entries: ['ui'],
});

export const InputSearch: Story = fieldStory({
  empty: <Form.Control render={<Input.Search />} />,
  filled: <Form.Control render={<Input.Search />} defaultValue="ui" />,
  role: 'searchbox',
  fill: type('ui'),
  entries: ['ui'],
});

export const InputTextArea: Story = fieldStory({
  empty: <Form.Control render={<Input.TextArea />} />,
  filled: <Form.Control render={<Input.TextArea />} defaultValue="ui" />,
  role: 'textbox',
  fill: type('ui'),
  entries: ['ui'],
});

export const InputNumber: Story = fieldStory({
  empty: <Input.Number />,
  filled: <Input.Number defaultValue={3} />,
  role: 'textbox',
  fill: type('3'),
  entries: ['3'],
});

export const InputOTP: Story = fieldStory({
  empty: <Input.OTP length={4} />,
  filled: <Input.OTP length={4} defaultValue="1234" />,
  role: 'group',
  isGroup: true,
  fill: async control => {
    await userEvent.click(within(control).getAllByRole('textbox')[0]!);
    await userEvent.keyboard('1234');
  },
  entries: ['1234'],
});

export const AutoCompleteControl: Story = fieldStory({
  empty: <AutoComplete options={fruits} />,
  filled: <AutoComplete options={fruits} defaultValue="apple" />,
  role: 'combobox',
  fill: type('apple'),
  entries: ['apple'],
});

export const MentionsControl: Story = fieldStory({
  empty: <Mentions options={fruits} />,
  filled: <Mentions options={fruits} defaultValue="Hello" />,
  role: 'textbox',
  fill: type('Hello'),
  entries: ['Hello'],
});

export const SelectControl: Story = fieldStory({
  empty: <Select options={fruits} />,
  filled: <Select options={fruits} defaultValue="apple" />,
  role: 'combobox',
  fill: pick('option', 'Apple'),
  entries: ['apple'],
});

export const SelectSearchable: Story = fieldStory({
  empty: <Select searchable label="Fruit" options={fruits} />,
  filled: (
    <Select searchable label="Fruit" options={fruits} defaultValue="apple" />
  ),
  role: 'combobox',
  fill: pick('option', 'Apple'),
  entries: ['apple'],
});

export const SelectMultiple: Story = fieldStory({
  empty: <Select searchable multiple label="Fruit" options={fruits} />,
  filled: (
    <Select
      searchable
      multiple
      label="Fruit"
      options={fruits}
      defaultValue={['apple']}
    />
  ),
  role: 'combobox',
  fill: pick('option', 'Apple', 'Pear'),
  entries: ['apple', 'pear'],
});

export const TreeSelectControl: Story = fieldStory({
  empty: <TreeSelect nodes={[{ key: 'a', label: 'Apple' }]} />,
  filled: (
    <TreeSelect nodes={[{ key: 'a', label: 'Apple' }]} defaultValue="a" />
  ),
  role: 'button',
  fill: async (control, body) => {
    await userEvent.click(control);

    const node = await body.findByRole('treeitem', { name: 'Apple' });

    await userEvent.click(within(node).getByText('Apple'));
  },
  entries: ['a'],
});

export const CascaderControl: Story = fieldStory({
  empty: <Cascader options={regions} />,
  filled: <Cascader options={regions} defaultValue={['asia', 'seoul']} />,
  role: 'button',
  fill: async (control, body) => {
    await userEvent.click(control);
    await userEvent.click(
      await body.findByRole('combobox', { name: 'Level 1' }),
    );
    await userEvent.click(await body.findByRole('option', { name: 'Asia' }));
    await userEvent.click(
      await body.findByRole('combobox', { name: 'Level 2' }),
    );
    await userEvent.click(await body.findByRole('option', { name: 'Seoul' }));
  },
  entries: ['asia', 'seoul'],
});

const today = new Date();
const pad = (value: number) => String(value).padStart(2, '0');
const middleOfMonth = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-15`;

export const DatePickerControl: Story = fieldStory({
  empty: <DatePicker />,
  filled: <DatePicker defaultValue={new Date(2026, 0, 5)} />,
  role: 'button',
  fill: async (control, body) => {
    await userEvent.click(control);
    await userEvent.click(await body.findByRole('button', { name: / 15th,/ }));
  },
  entries: [middleOfMonth],
});

export const DateRangeControl: Story = fieldStory({
  empty: <DatePicker.Range />,
  filled: (
    <DatePicker.Range
      defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) }}
    />
  ),
  role: 'button',
  fill: async (control, body) => {
    await userEvent.click(control);
    await userEvent.click(await body.findByRole('button', { name: / 15th,/ }));
    await userEvent.click(await body.findByRole('button', { name: / 15th,/ }));
  },
  entries: [middleOfMonth, middleOfMonth],
});

/** The time field in the popup belongs to the picker, not to the Field. */
export const DatePickerWithTime: Story = fieldStory({
  empty: <DatePicker showTime />,
  filled: <DatePicker showTime defaultValue={new Date(2026, 0, 5, 9, 30)} />,
  role: 'button',
  fill: async (control, body) => {
    await userEvent.click(control);
    await userEvent.click(await body.findByRole('button', { name: / 15th,/ }));
    await userEvent.click(body.getByRole('button', { name: 'OK' }));
  },
  entries: [`${middleOfMonth}T00:00`],
});

export const TimePickerControl: Story = fieldStory({
  empty: <TimePicker />,
  filled: <TimePicker defaultValue="09:30" />,
  // A time input has no role of its own.
  find: (canvas, label) => canvas.getByLabelText(new RegExp(`^${label}`)),
  fill: control => userEvent.type(control, '09:30'),
  entries: ['09:30'],
});

export const RadioGroup: Story = fieldStory({
  empty: <Radio.Group options={fruits} />,
  filled: <Radio.Group options={fruits} defaultValue="apple" />,
  role: 'radiogroup',
  fill: pickInside('radio', 'Apple'),
  entries: ['apple'],
  isGroup: true,
});

export const RadioGroupButtons: Story = fieldStory({
  empty: <Radio.Group optionType="button" options={fruits} />,
  filled: (
    <Radio.Group optionType="button" options={fruits} defaultValue="apple" />
  ),
  role: 'radiogroup',
  fill: pickInside('radio', 'Apple'),
  entries: ['apple'],
  isGroup: true,
});

export const CheckboxControl: Story = fieldStory({
  empty: <Checkbox value="yes" />,
  filled: <Checkbox value="yes" defaultChecked />,
  role: 'checkbox',
  isToggle: true,
  fill: control => userEvent.click(control),
  entries: ['yes'],
});

/** `required` asks for any one option. */
export const CheckboxGroup: Story = fieldStory({
  empty: <Checkbox.Group options={fruits} />,
  filled: <Checkbox.Group options={fruits} defaultValue={['apple']} />,
  role: 'group',
  fill: pickInside('checkbox', 'Pear'),
  entries: ['pear'],
  isGroup: true,
});

export const SwitchControl: Story = fieldStory({
  empty: <Switch />,
  filled: <Switch defaultChecked />,
  role: 'switch',
  isToggle: true,
  fill: control => userEvent.click(control),
  entries: ['on'],
});

export const RateControl: Story = fieldStory({
  empty: <Rate />,
  filled: <Rate defaultValue={3} />,
  role: 'radiogroup',
  fill: pickInside('radio', '3 of 5 stars'),
  entries: ['3'],
  isGroup: true,
});

export const SegmentedControl: Story = fieldStory({
  empty: <Segmented options={['List', 'Grid']} />,
  filled: <Segmented options={['List', 'Grid']} />,
  role: 'group',
  fill: pickInside('button', 'Grid'),
  entries: ['Grid'],
  hasValue: true,
  isGroup: true,
});

export const SliderControl: Story = fieldStory({
  empty: <Slider defaultValue={30} />,
  filled: <Slider defaultValue={30} />,
  role: 'slider',
  fill: async control => {
    control.focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  entries: ['31'],
  hasValue: true,
});

export const ColorPickerControl: Story = fieldStory({
  empty: <ColorPicker showText />,
  filled: <ColorPicker showText defaultValue="#336699" />,
  role: 'button',
  fill: () => undefined,
  entries: ['#fff'],
  hasValue: true,
});

/** Leaving a control for its own popup is not a blur, so no error shows yet. */
export const ValidateOnBlur: Story = {
  render: () => (
    <Form validationMode="onBlur" className="max-w-sm">
      <Form.Field name="date" label="Date" required>
        <DatePicker />
      </Form.Field>
      <Button>Next</Button>
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const date = () => canvas.getByRole('button', { name: /^Date/ });

    // An untouched field stays valid, so give it a value and take it away again.
    await userEvent.click(date());
    await userEvent.click(
      await body.findByRole('button', { name: /^(?!Date).* 15th,/ }),
    );
    await waitFor(() => expect(date()).toHaveFocus());
    await userEvent.click(date());
    await userEvent.click(
      await body.findByRole('button', { name: /^(?!Date).* 15th,/ }),
    );
    await waitFor(() => expect(date()).toHaveFocus());
    await expect(date()).not.toHaveAttribute('aria-invalid', 'true');

    await userEvent.tab();
    await waitFor(() => expect(date()).toHaveAttribute('aria-invalid', 'true'));
  },
};

/** `validate` and `onFormSubmit` get the value of a control without an input. */
export const ValidatedValue: Story = {
  render: function Render() {
    const [result, setResult] = useState('');

    return (
      <Form<{ region: string }>
        className="max-w-sm"
        onFormSubmit={values => setResult(values.region)}
      >
        <Form.Field
          name="region"
          label="Region"
          validate={value =>
            JSON.parse(String(value)).includes('seoul')
              ? 'Seoul is not available.'
              : null
          }
        >
          <Cascader
            name="ignored"
            options={[
              ...regions,
              { value: 'online', label: 'Online' }, //
            ]}
            defaultValue={['asia', 'seoul']}
          />
        </Form.Field>
        <Button htmlType="submit">Submit</Button>
        <output aria-label="Submitted values">{result}</output>
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: 'Submit' }));

    await submit();
    await expect(
      await canvas.findByText('Seoul is not available.'),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Region' }));
    await userEvent.click(await body.findByRole('button', { name: 'Back' }));
    await userEvent.click(
      await body.findByRole('combobox', { name: 'Level 1' }),
    );
    await userEvent.click(await body.findByRole('option', { name: 'Online' }));
    await waitFor(async () => {
      await submit();
      await expect(canvas.getByLabelText('Submitted values')).toHaveTextContent(
        '["online"]',
      );
    });
  },
};

/** `required={false}` on the control keeps the marker without the constraint. */
export const MarkerOnly: Story = {
  render: function Render() {
    const [submitted, setSubmitted] = useState(false);

    return (
      <Form
        className="max-w-sm"
        onSubmit={event => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <Form.Field name="fruit" label="Fruit" required>
          <Select required={false} options={fruits} />
        </Form.Field>
        <Form.Field name="agree" label="Agree" required>
          <Checkbox required={false} />
        </Form.Field>
        <Form.Field name="date" label="Date" required>
          <DatePicker required={false} />
        </Form.Field>
        <Button htmlType="submit">Submit</Button>
        <output>{submitted ? 'Submitted' : ''}</output>
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Submit' }));
    await expect(await canvas.findByText('Submitted')).toBeVisible();
  },
};

/** Submit the empty form to see the error state of every control. */
export const AllControls: Story = {
  render: () => {
    const controls: [string, ReactNode][] = [
      ['Input', <Form.Control key="input" />],
      ['Input.Search', <Form.Control key="search" render={<Input.Search />} />],
      ['Input.Number', <Input.Number key="number" />],
      ['Input.OTP', <Input.OTP key="otp" length={4} />],
      ['AutoComplete', <AutoComplete key="auto" options={fruits} />],
      ['Mentions', <Mentions key="mentions" options={fruits} />],
      ['Select', <Select key="select" options={fruits} />],
      [
        'Select, searchable',
        <Select key="searchable" searchable label="Fruit" options={fruits} />,
      ],
      [
        'Select, multiple',
        <Select
          key="multiple"
          searchable
          multiple
          label="Fruits"
          options={fruits}
        />,
      ],
      [
        'TreeSelect',
        <TreeSelect key="tree" nodes={[{ key: 'a', label: 'Apple' }]} />,
      ],
      ['Cascader', <Cascader key="cascader" options={regions} />],
      ['DatePicker', <DatePicker key="date" />],
      ['DatePicker.Range', <DatePicker.Range key="range" />],
      ['TimePicker', <TimePicker key="time" />],
      ['Radio.Group', <Radio.Group key="radio" options={fruits} />],
      ['Checkbox', <Checkbox key="checkbox" />],
      ['Checkbox.Group', <Checkbox.Group key="checks" options={fruits} />],
      ['Switch', <Switch key="switch" />],
      ['Rate', <Rate key="rate" />],
      ['Segmented', <Segmented key="segmented" options={['List', 'Grid']} />],
      ['Slider', <Slider key="slider" defaultValue={30} />],
      ['ColorPicker', <ColorPicker key="color" />],
    ];

    return (
      <Form
        className="grid grid-cols-3 items-start"
        onSubmit={event => event.preventDefault()}
      >
        {controls.map(([label, control]) => (
          <Form.Field key={label} name={label} label={label} required>
            {control}
          </Form.Field>
        ))}
        <Button htmlType="submit">Submit</Button>
      </Form>
    );
  },
};
