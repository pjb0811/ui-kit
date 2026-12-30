'use client';

import { useRef, useState } from 'react';

import { useMergedRef } from '@jbpark/use-hooks';
import { CircleX, Search as SearchOutlined } from 'lucide-react';

import {
  type ComponentSize,
  DEFAULT_LOCALE,
  useConfig,
} from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { useLocale } from '../../../providers/config';
import { Button } from '../button';
import { Input } from './input';

export interface Props extends Omit<
  React.ComponentPropsWithRef<'input'>,
  'size'
> {
  /**
   * Size of the input and its button, falling back to the nearest `Config`'s
   * `componentSize`, then `middle`. A number sets the native `size` attribute
   * of the input instead.
   */
  size?: ComponentSize | number;
  allowClear?: boolean;
  /** Accessible name of the search button. Defaults to the locale's `search`. */
  searchLabel?: string;
  onSearch?: (value: string) => void;
}

const Search = ({
  ref,
  size,
  className,
  defaultValue,
  value,
  disabled,
  allowClear = true,
  searchLabel,
  onChange,
  onKeyDown: _onKeyDown,
  onSearch: _onSearch,
  ...props
}: Props) => {
  const { locale } = useConfig();
  const localeText = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);

  const mergedRef = useMergedRef(inputRef, ref);

  const [uncontrolledHasValue, setUncontrolledHasValue] =
    useState(!!defaultValue);
  const hasValue = value !== undefined ? !!value : uncontrolledHasValue;

  const onClear = () => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    // Use the native setter so React detects the value change and emits the
    // same ChangeEvent as typing, including for controlled inputs.
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(input),
      'value',
    )?.set;

    setter?.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const onSearch = () => {
    if (disabled) {
      return;
    }
    if (inputRef.current) {
      _onSearch?.(inputRef.current.value);
    }
  };

  return (
    <div
      data-slot="input-search"
      className={cn(
        'flex items-center',
        'rounded-md',
        className,
        //
      )}
    >
      <div
        className={cn(
          'relative grow',
          'inline-flex items-center',
          //
        )}
      >
        <Input
          {...props}
          size={size}
          ref={mergedRef}
          inputMode="search"
          type="search"
          enterKeyHint="search"
          disabled={disabled}
          className={cn(
            'rounded-r-none',
            '[&::-webkit-search-cancel-button]:hidden',
            '[&::-webkit-search-decoration]:hidden',
            //
          )}
          value={value}
          defaultValue={defaultValue}
          onChange={e => {
            if (value === undefined) {
              setUncontrolledHasValue(!!e.target.value);
            }
            onChange?.(e);
          }}
          onKeyDown={e => {
            _onKeyDown?.(e);

            // Enter that confirms an IME composition (keyCode 229 in browsers
            // that do not set isComposing) is not a search.
            if (
              e.key !== 'Enter' ||
              e.defaultPrevented ||
              e.nativeEvent.isComposing ||
              e.keyCode === 229
            ) {
              return;
            }

            onSearch();
          }}
        />
        <button
          type="button"
          data-slot="input-search-clear"
          aria-label={locale.clear ?? DEFAULT_LOCALE.clear}
          disabled={disabled}
          className={cn(
            'absolute right-2',
            'shrink-0 cursor-pointer',
            'disabled:cursor-not-allowed disabled:opacity-50',
            (!allowClear || !hasValue) && 'hidden',
          )}
          onClick={onClear}
        >
          <CircleX className="size-4" />
        </button>
      </div>
      <Button
        icon={<SearchOutlined />}
        aria-label={searchLabel ?? localeText.search}
        disabled={disabled}
        size={typeof size === 'number' ? undefined : size}
        className="rounded-l-none"
        onClick={onSearch}
      />
    </div>
  );
};

Search.displayName = 'Search';

export { Search };
