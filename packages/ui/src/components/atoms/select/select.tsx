'use client';

import React from 'react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField, select } from '../../../core';
import { type Props as MultipleProps, MultipleSelect } from './multiple';
import { type Props as SearchableProps, SearchableSelect } from './searchable';
import { type AriaProps } from './searchable-options';

const {
  Select: Core,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} = select;

interface Option {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

interface OptionGroup {
  label: React.ReactNode;
  options: Option[];
}

const isGroup = (option: Option | OptionGroup): option is OptionGroup => {
  return 'options' in option && Array.isArray(option.options);
};

interface StaticProps
  extends
    Omit<React.ComponentProps<typeof Core>, 'onValueChange' | 'items'>,
    AriaProps {
  searchable?: false;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  placeholder?: string;
  className?: string;
  options?: (Option | OptionGroup)[];
  onChange?: (value: string) => void;
  'aria-label'?: string;
}

export type Props = StaticProps | SearchableProps | MultipleProps;

const StaticSelect = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Do not forward the public mode switch to Base UI.
  searchable: _searchable,
  size,
  required,
  className,
  placeholder,
  options,
  onChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: StaticProps) => {
  const { componentSize } = useConfig();
  const resolvedRequired = formField.useFieldRequired(required);
  const items = options?.flatMap(option =>
    isGroup(option) ? option.options : option,
  );

  return (
    <Core
      {...props}
      required={resolvedRequired}
      items={items}
      onValueChange={value => {
        if (value !== null) {
          onChange?.(value);
        }
      }}
    >
      <SelectTrigger
        size={size ?? componentSize ?? 'middle'}
        {...formField.definedProps({
          'aria-label': ariaLabel,
          'aria-labelledby': ariaLabelledBy,
          'aria-describedby': ariaDescribedBy,
          'aria-invalid': ariaInvalid,
        })}
        className={cn('w-full max-w-48', className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options?.map((option, index) =>
          isGroup(option) ? (
            <SelectGroup key={index}>
              <SelectLabel>{option.label}</SelectLabel>
              {option.options.map(item => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ) : (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ),
        )}
      </SelectContent>
    </Core>
  );
};

const Select = (props: Props) => {
  if (props.multiple) {
    return <MultipleSelect {...props} />;
  }

  if (props.searchable) {
    return <SearchableSelect {...props} />;
  }

  return <StaticSelect {...props} />;
};

export { Select };
