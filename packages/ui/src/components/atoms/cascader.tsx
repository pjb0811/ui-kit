'use client';

import { type ComponentPropsWithRef, useId, useRef, useState } from 'react';

import { DirectionProvider } from '@base-ui/react/direction-provider';
import { ChevronDown, X } from 'lucide-react';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { formField } from '../../core';
import { TRIGGER_TEXT } from '../../lib/control-size';
import { useLocale } from '../../providers/config';
import { Button } from './button';
import { Popover } from './popover';
import { Select } from './select';

export interface Option {
  /** Unique among siblings. Values can repeat under different parents. */
  value: string;
  label: string;
  disabled?: boolean;
  /** Missing or empty children make this option a selectable leaf. */
  children?: readonly Option[];
}

export interface Props extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'value' | 'defaultValue' | 'onChange'
> {
  options: readonly Option[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (path: string[]) => void;
  disabled?: boolean;
  /** Needs a choice inside a `Form.Field`, falling back to the Field's `required`. */
  required?: boolean;
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`.
   */
  size?: ComponentSize;
  allowClear?: boolean;
  placeholder?: string;
  backLabel?: string;
  clearLabel?: string;
  emptyText?: string;
  getLevelLabel?: (level: number) => string;
  /**
   * Submits the selected path under this name with the surrounding form, as one
   * entry per level from the root down. Read it with `formData.getAll(name)`.
   */
  name?: string;
  /** The id of the form to submit with, when the control is outside it. */
  form?: string;
  classNames?: {
    trigger?: string;
    popup?: string;
    breadcrumb?: string;
    select?: string;
    clear?: string;
  };
}

const resolvePath = (options: readonly Option[], path: readonly string[]) => {
  const result: Option[] = [];
  let siblings = options;

  for (const value of path) {
    const option = siblings.find(
      item => item.value === value && !item.disabled,
    );

    if (!option) {
      break;
    }

    result.push(option);
    siblings = option.children ?? [];
  }

  return result;
};

const Cascader = ({
  options,
  value,
  defaultValue = [],
  onChange,
  disabled = false,
  required,
  size,
  allowClear = true,
  placeholder: placeholderProp,
  backLabel: backLabelProp,
  clearLabel: clearLabelProp,
  emptyText: emptyTextProp,
  getLevelLabel = level => `Level ${level}`,
  name,
  form,
  className,
  classNames,
  dir,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: Props) => {
  const localeText = useLocale();
  const placeholder = placeholderProp ?? localeText.Cascader.placeholder;
  const backLabel = backLabelProp ?? localeText.back;
  const clearLabel = clearLabelProp ?? localeText.Cascader.clear;
  const emptyText = emptyTextProp ?? localeText.Cascader.empty;
  const [internalValue, setInternalValue] =
    useState<readonly string[]>(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [browsePath, setBrowsePath] = useState<string[]>([]);
  const selectedPath = value ?? internalValue;
  const selectedNodes = resolvePath(options, selectedPath);
  const lastSelected = selectedNodes.at(-1);
  const hasSelection =
    selectedPath.length > 0 &&
    selectedNodes.length === selectedPath.length &&
    !lastSelected?.children?.length;
  const selectedText = hasSelection
    ? selectedNodes.map(node => node.label).join(' / ')
    : placeholder;
  const resolvedBrowse = resolvePath(options, browsePath);
  const activeNodes =
    resolvedBrowse.length === browsePath.length &&
    (browsePath.length === 0 || resolvedBrowse.at(-1)?.children?.length)
      ? resolvedBrowse
      : [];
  const activePath = activeNodes.map(node => node.value);
  const currentOptions = activeNodes.at(-1)?.children ?? options;
  const level = activePath.length + 1;
  const { componentSize, direction } = useConfig();
  const resolvedSize = size ?? componentSize ?? 'middle';
  const resolvedDirection = dir === 'ltr' || dir === 'rtl' ? dir : direction;
  const statusId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  const commit = (path: string[]) => {
    if (disabled) {
      return;
    }

    if (value === undefined) {
      setInternalValue(path);
    }

    if (
      path.length !== selectedPath.length ||
      path.some((part, index) => part !== selectedPath[index])
    ) {
      onChange?.(path);
    }

    setIsOpen(false);
  };

  const changeOpen = (open: boolean) => {
    if (open && disabled) {
      return;
    }

    if (open) {
      setBrowsePath(hasSelection ? [...selectedPath.slice(0, -1)] : []);
    }

    setIsOpen(open);
  };

  return (
    <formField.FieldControl
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      value={hasSelection ? JSON.stringify(selectedPath) : ''}
      name={name}
      required={required}
      disabled={disabled}
      open={isOpen}
      focusControl={() => trigger.current?.focus()}
    >
      {({ controlProps, ...field }) => (
        <DirectionProvider direction={resolvedDirection}>
          <div
            {...props}
            data-slot="cascader"
            dir={dir ?? resolvedDirection}
            className={cn(
              'flex w-full min-w-0 items-center gap-1',
              className, //
            )}
          >
            {field.name &&
              hasSelection &&
              selectedPath.map((part, index) => (
                <input
                  key={index}
                  type="hidden"
                  name={field.name}
                  form={form}
                  disabled={field.disabled}
                  value={part}
                />
              ))}
            <Popover
              open={isOpen && !field.disabled}
              onOpenChange={changeOpen}
              placement="bottomLeft"
              title={ariaLabel ?? placeholder}
              dir={resolvedDirection}
              className={cn(
                'w-72 max-w-[calc(100vw-2rem)] p-3',
                classNames?.popup, //
              )}
              content={
                <formField.DetachedField>
                  <div data-slot="cascader-panel" className="min-w-0 space-y-3">
                    <div
                      data-slot="cascader-breadcrumb"
                      aria-live="polite"
                      className={cn(
                        'text-sm [overflow-wrap:anywhere] text-muted-foreground',
                        classNames?.breadcrumb, //
                      )}
                    >
                      {activeNodes.length
                        ? activeNodes.map(node => node.label).join(' / ')
                        : getLevelLabel(1)}
                    </div>
                    {activePath.length > 0 && (
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => setBrowsePath(activePath.slice(0, -1))}
                      >
                        {backLabel}
                      </Button>
                    )}
                    {currentOptions.length ? (
                      <Select
                        value={null}
                        dir={resolvedDirection}
                        aria-label={getLevelLabel(level)}
                        placeholder={getLevelLabel(level)}
                        className={cn(
                          'w-full max-w-full',
                          classNames?.select, //
                        )}
                        options={currentOptions.map(option => ({
                          label: option.label,
                          value: option.value,
                          disabled: option.disabled,
                        }))}
                        onChange={next => {
                          const option = currentOptions.find(
                            item => item.value === next && !item.disabled,
                          );

                          if (!option) {
                            return;
                          }

                          const path = [...activePath, option.value];

                          if (option.children?.length) {
                            setBrowsePath(path);
                          } else {
                            commit(path);
                          }
                        }}
                      />
                    ) : (
                      <p className="m-0 text-sm text-muted-foreground">
                        {emptyText}
                      </p>
                    )}
                  </div>
                </formField.DetachedField>
              }
            >
              <Button
                size={resolvedSize}
                {...controlProps}
                ref={trigger}
                disabled={field.disabled}
                aria-describedby={[controlProps['aria-describedby'], statusId]
                  .filter(Boolean)
                  .join(' ')}
                className={cn(
                  'min-w-0 flex-1 justify-between',
                  TRIGGER_TEXT[resolvedSize],
                  classNames?.trigger, //
                )}
              >
                <span className="truncate">{selectedText}</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
              </Button>
            </Popover>
            {allowClear && selectedPath.length > 0 && (
              <Button
                variant="text"
                size="small"
                disabled={field.disabled}
                aria-label={clearLabel}
                icon={<X />}
                onClick={() => commit([])}
                className={cn(
                  'shrink-0',
                  classNames?.clear, //
                )}
              />
            )}
            <span
              id={statusId}
              data-slot="cascader-status"
              className="sr-only"
              aria-live="polite"
            >
              {selectedText}
            </span>
          </div>
        </DirectionProvider>
      )}
    </formField.FieldControl>
  );
};

export { Cascader };
