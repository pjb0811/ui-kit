'use client';

import { type ReactNode, useMemo } from 'react';

import { ChevronDownIcon, XIcon } from 'lucide-react';

import {
  type ComponentSize,
  DEFAULT_LOCALE,
  useConfig,
} from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { combobox, formField, select } from '../../../core';
import { CONTROL_MIN_HEIGHT, TRIGGER_TEXT } from '../../../lib/control-size';
import { useLocale } from '../../../providers/config';
import { Button } from '../button';
import { Input } from '../input';
import {
  type AriaProps,
  type ClassNames,
  type Option,
  type OptionGroup,
  SearchableOptions,
  useSelectItems,
} from './searchable-options';

const {
  Combobox: Core,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxTrigger,
  ComboboxValue,
} = combobox;

// With the border and one row of content (20px at `small`, 24px above it), the
// padding adds up to the shared control height.
const paddingClasses: Record<ComponentSize, string> = {
  small: 'py-px',
  middle: 'py-0.75',
  large: 'py-1.75',
};

export interface Props
  extends
    Omit<
      combobox.RootProps<string, Option, true>,
      | 'children'
      | 'items'
      | 'filteredItems'
      | 'onValueChange'
      | 'itemToStringLabel'
      | 'itemToStringValue'
      | 'isItemEqualToValue'
    >,
    AriaProps {
  searchable: true;
  multiple: true;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  /** Accessible name for the multi-select input. */
  label: string;
  options: (Option | OptionGroup)[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  allowClear?: boolean;
  /** Instructions announced when a selected chip receives focus. */
  chipDescription?: string;
  /** Instructions announced on the input when chips are selected. */
  inputDescription?: (selectedCount: number) => string;
  className?: string;
  classNames?: ClassNames & {
    chips?: string;
    chip?: string;
  };
  onChange?: (values: string[]) => void;
}

const MultipleSelect = ({
  label,
  options,
  placeholder: placeholderProp,
  searchPlaceholder: searchPlaceholderProp,
  emptyText: emptyTextProp,
  allowClear = true,
  size,
  required,
  chipDescription = 'Press Backspace or Delete to remove',
  inputDescription = count =>
    `${count} selected. From the start of the input, press Left Arrow to focus selected options`,
  className,
  classNames,
  onChange,
  onOpenChange,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Do not forward the public mode switch to Base UI.
  searchable: _searchable,
  multiple,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: Props) => {
  const localeText = useLocale();
  const placeholder = placeholderProp ?? localeText.Select.placeholder;
  const searchPlaceholder =
    searchPlaceholderProp ?? localeText.searchPlaceholder;
  const emptyText = emptyTextProp ?? localeText.noResults;
  const { componentSize, locale } = useConfig();
  const resolvedRequired = formField.useFieldRequired(required);
  const resolvedSize = size ?? componentSize ?? 'middle';
  const iconButtonClassName = resolvedSize === 'small' ? 'size-5' : undefined;
  const items = useSelectItems(options);
  const labels = useMemo(() => {
    const result = new Map<string, string>();

    options.forEach(option => {
      if ('options' in option) {
        option.options.forEach(item => result.set(item.value, item.label));
      } else {
        result.set(option.value, option.label);
      }
    });

    return result;
  }, [options]);

  return (
    <Core
      items={items}
      multiple={multiple}
      required={resolvedRequired}
      onValueChange={values => onChange?.(values)}
      onOpenChange={(open, details) => {
        if (!open && details.reason === 'item-press') {
          details.cancel();
        }

        onOpenChange?.(open, details);
      }}
      {...props}
    >
      <ComboboxInputGroup
        data-slot="select-multiple-input-group"
        className={cn(
          select.selectTriggerStyles,
          TRIGGER_TEXT[resolvedSize],
          CONTROL_MIN_HEIGHT[resolvedSize],
          paddingClasses[resolvedSize],
          'w-full max-w-64 flex-wrap gap-1',
          `has-[input[aria-invalid=true]]:border-destructive
          has-[input[aria-invalid=true]]:ring-destructive/20`,
          className,
        )}
      >
        <ComboboxValue>
          {(values: string[]) => (
            <ComboboxChips
              aria-label={
                values.length > 0 ? `${label} selected options` : undefined
              }
              className={cn(
                'flex min-w-0 flex-1 flex-wrap items-center gap-1',
                classNames?.chips,
              )}
            >
              {values.map(value => {
                const name = labels.get(value) ?? value;

                return (
                  <ComboboxChip
                    key={value}
                    data-slot="select-chip"
                    aria-label={name}
                    aria-description={chipDescription}
                    className={cn(
                      `flex min-w-0 items-center gap-1 rounded-sm bg-accent ps-2
                      pe-1 text-xs text-accent-foreground outline-none`,
                      'focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      classNames?.chip,
                    )}
                  >
                    <span className="max-w-40 truncate">{name}</span>
                    <ComboboxChipRemove
                      data-slot="select-chip-remove"
                      aria-label={`${locale.clear ?? DEFAULT_LOCALE.clear} ${name}`}
                      className="flex size-5 shrink-0 items-center
                        justify-center rounded-sm hover:bg-background/70"
                    >
                      <XIcon className="size-3" />
                    </ComboboxChipRemove>
                  </ComboboxChip>
                );
              })}
              <ComboboxInput
                aria-label={label}
                {...formField.definedProps({
                  'aria-labelledby': ariaLabelledBy,
                  'aria-describedby': ariaDescribedBy,
                  'aria-invalid': ariaInvalid,
                })}
                render={
                  <Input
                    size={resolvedSize}
                    aria-description={
                      values.length > 0
                        ? inputDescription(values.length)
                        : undefined
                    }
                    placeholder={
                      values.length > 0 ? searchPlaceholder : placeholder
                    }
                    className={cn(
                      `min-w-16 flex-1 border-0 bg-transparent px-0 py-0
                      shadow-none focus-visible:border-0 focus-visible:ring-0`,
                      resolvedSize === 'small' ? 'h-5' : 'h-6',
                      classNames?.input,
                    )}
                  />
                }
              />
            </ComboboxChips>
          )}
        </ComboboxValue>
        {allowClear && (
          <ComboboxClear
            data-slot="select-multiple-clear"
            render={
              <Button
                variant="text"
                size="icon-sm"
                icon={<XIcon />}
                aria-label={locale.clear ?? DEFAULT_LOCALE.clear}
                className={iconButtonClassName}
              />
            }
          >
            {null}
          </ComboboxClear>
        )}
        <ComboboxTrigger
          render={
            <Button
              variant="text"
              size="icon-sm"
              icon={<ChevronDownIcon />}
              aria-label={locale.expand ?? DEFAULT_LOCALE.expand}
              className={iconButtonClassName}
            />
          }
        />
      </ComboboxInputGroup>
      <ComboboxContent aria-label={label} className={classNames?.content}>
        <SearchableOptions emptyText={emptyText} classNames={classNames} />
      </ComboboxContent>
    </Core>
  );
};

export { MultipleSelect };
