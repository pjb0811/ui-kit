'use client';

import {
  type AriaAttributes,
  type ComponentPropsWithRef,
  type FocusEvent,
  type ReactNode,
  createContext,
  useContext,
  useId,
  useRef,
} from 'react';

import { Field } from '@base-ui/react/field';

interface FormField {
  required: boolean;
  hasLabel: boolean;
}

/** What the surrounding `Form.Field` tells its control, or `null` outside one. */
export const FormFieldContext = createContext<FormField | null>(null);

export const useFormField = () => useContext(FormFieldContext);

/** The control's own `required`, falling back to the surrounding `Form.Field`. */
export const useFieldRequired = (required?: boolean) => {
  const field = useFormField();

  return required ?? field?.required;
};

/**
 * Leaves out undefined entries. Base UI lets an explicit `undefined` replace the
 * label and message ids it would otherwise set.
 */
export const definedProps = <T extends object>(props: T) =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

/**
 * Keeps controls inside a popup from registering with the `Form.Field` around
 * the control that owns the popup.
 */
export const DetachedField = ({ children }: { children: ReactNode }) => {
  const field = useFormField();

  if (!field) {
    return children;
  }

  return (
    <FormFieldContext.Provider value={null}>
      <Field.Root className="contents">{children}</Field.Root>
    </FormFieldContext.Provider>
  );
};

type ItemProps = Omit<ComponentPropsWithRef<'li'>, 'ref'>;

/**
 * One option of a group. In a `Form.Field` it gets its own label scope, so that
 * the Field's label names the group and not the option.
 */
export const OptionItem = (props: ItemProps) => {
  const field = useFormField();

  return field ? <Field.Item render={<li {...props} />} /> : <li {...props} />;
};

/** Like `OptionItem`, for an option that has no element of its own around it. */
export const OptionScope = ({ children }: { children: ReactNode }) => {
  const field = useFormField();

  return field ? (
    <Field.Item className="contents">{children}</Field.Item>
  ) : (
    children
  );
};

interface ControlProps extends Pick<
  AriaAttributes,
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
> {
  id?: string;
  // Bivariant, so that a handler for a specific element fits.
  onFocus?: React.FocusEventHandler;
  onBlur?: React.FocusEventHandler;
}

interface FieldControlRenderProps {
  /** The Field's name, or the control's own name without one. */
  name?: string;
  disabled?: boolean;
  /** Put these on the element that receives focus, or on the group around it. */
  controlProps: ControlProps;
}

interface FieldControlProps extends ControlProps {
  /** The value to validate. An empty string is an empty control. */
  value: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** Leaving the control for its open popup does not count as a blur. */
  open?: boolean;
  /**
   * Set when the control shows its value as text. The text then stays in the
   * accessible name, after the Field's label.
   */
  isNamedByContent?: boolean;
  /** Moves focus to the visible control. */
  focusControl: () => void;
  children: (props: FieldControlRenderProps) => ReactNode;
}

/**
 * Connects a control that has no native input to the surrounding `Form.Field`.
 *
 * A visually hidden input holds the value, so that Base UI can validate it, and
 * passes focus on to the visible control. It never submits: the control renders
 * its own hidden inputs for that. Outside a `Form.Field` only `children` render.
 */
export const FieldControl = ({
  value,
  name,
  required,
  disabled,
  open = false,
  isNamedByContent = false,
  focusControl,
  children,
  ...ownProps
}: FieldControlProps) => {
  const field = useFormField();
  const resolvedRequired = useFieldRequired(required);
  const generatedId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  if (!field) {
    return children({ name, disabled, controlProps: definedProps(ownProps) });
  }

  const id = ownProps.id ?? generatedId;
  const { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy } =
    ownProps;

  return (
    <Field.Control
      ref={inputRef}
      name={name}
      value={value}
      required={resolvedRequired}
      disabled={disabled}
      {...definedProps({
        'aria-describedby': ownProps['aria-describedby'],
        'aria-invalid': ownProps['aria-invalid'],
      })}
      render={inputProps => {
        const {
          name: fieldName,
          disabled: isDisabled,
          onFocus,
          onBlur,
          'aria-labelledby': fieldLabelId,
          'aria-describedby': describedBy,
          'aria-invalid': invalid,
          ...hiddenProps
        } = inputProps as ComponentPropsWithRef<'input'>;
        const labelId = ariaLabel ? undefined : fieldLabelId;
        const nameFromLabel =
          labelId && isNamedByContent ? `${labelId} ${id}` : labelId;

        return (
          <>
            <input
              {...hiddenProps}
              type="text"
              disabled={isDisabled}
              aria-hidden="true"
              tabIndex={-1}
              className="sr-only"
              onFocus={focusControl}
            />
            {children({
              name: fieldName,
              disabled: isDisabled,
              controlProps: definedProps({
                id,
                'aria-label': ariaLabel,
                'aria-labelledby': ariaLabelledBy ?? nameFromLabel,
                'aria-describedby': describedBy,
                'aria-invalid': invalid,
                onFocus: (event: FocusEvent<HTMLInputElement>) => {
                  ownProps.onFocus?.(event);
                  onFocus?.(event);
                },
                onBlur: (event: FocusEvent) => {
                  ownProps.onBlur?.(event);

                  const input = inputRef.current;

                  if (
                    !input ||
                    open ||
                    event.currentTarget.contains(event.relatedTarget)
                  ) {
                    return;
                  }

                  // Base UI validates the value of the event's target.
                  onBlur?.({ ...event, currentTarget: input, target: input });
                },
              }),
            })}
          </>
        );
      }}
    />
  );
};
