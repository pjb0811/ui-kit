'use client';

import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useControllableState } from '@jbpark/use-hooks';
import { Loader2, Search, X } from 'lucide-react';

import { DEFAULT_LOCALE, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { autocomplete, dialog, formField } from '../../core';
import { useLocale } from '../../providers/config';
import { Button } from '../atoms/button';
import { Input } from '../atoms/input';
import { ScrollArea } from '../molecules/scroll-area';

const { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } =
  dialog;
const {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  useAutocompleteFilter,
} = autocomplete;

export interface Item {
  /** Unique among `items`. */
  key: string;
  label: string;
  /** Extra words that find the command. They are not shown. */
  keywords?: readonly string[];
  /** Heading the command is listed under. */
  group?: string;
  icon?: ReactNode;
  /** Shortcut hint, display only. The caller registers the actual shortcut. */
  shortcut?: string;
  disabled?: boolean;
}

export interface Props {
  items: readonly Item[];
  /** Called once when an enabled command is activated, before the palette closes. */
  onSelect?: (key: string, item: Item) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  query?: string;
  /** Search text each opening starts with while `query` is not controlled. */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /**
   * Replaces the built-in search over labels and keywords. `false` shows
   * `items` as given, for a caller that filters them itself.
   */
  filterItem?: false | ((query: string, item: Item) => boolean);
  /** A `Button` that opens the palette. */
  trigger?: ReactElement;
  /** Accessible name of the dialog. */
  title?: string;
  /** Accessible name of the search input. */
  searchLabel?: string;
  placeholder?: string;
  /** Marks the results as loading. Commands already in `items` stay usable. */
  loading?: boolean;
  /** Shown while loading with no results. */
  loadingText?: ReactNode;
  /** Shown when nothing matches. */
  emptyText?: ReactNode;
  /** Message shown above the results, such as a warning that they are partial. */
  notice?: ReactNode;
  container?: HTMLElement;
  className?: string;
  classNames?: {
    mask?: string;
    header?: string;
    input?: string;
    close?: string;
    notice?: string;
    list?: string;
    group?: string;
    groupLabel?: string;
    item?: string;
    icon?: string;
    shortcut?: string;
    empty?: string;
  };
  style?: CSSProperties;
}

interface Group {
  label?: string;
  items: Item[];
}

/** Groups commands in order of first appearance. */
const groupItems = (items: readonly Item[]) => {
  const groups = new Map<string | undefined, Group>();

  for (const item of items) {
    const label = item.group || undefined;
    const group = groups.get(label);

    if (group) {
      group.items.push(item);
    } else {
      groups.set(label, { label, items: [item] });
    }
  }

  return [...groups.values()];
};

const CommandPalette = ({
  items,
  onSelect,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  filterItem,
  trigger,
  title,
  searchLabel,
  placeholder,
  loading = false,
  loadingText,
  emptyText,
  notice,
  container,
  className,
  classNames,
  style,
}: Props) => {
  const { direction, locale } = useConfig();
  const localeText = useLocale();
  const { contains } = useAutocompleteFilter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
  });
  const groups = useMemo(() => groupItems(items), [items]);
  const wasOpen = useRef(open);

  // Each opening of an uncontrolled query starts at `defaultQuery`. The reset
  // happens as the palette opens, before paint, so the closing one keeps its
  // results.
  useLayoutEffect(() => {
    if (
      open &&
      !wasOpen.current &&
      queryProp === undefined &&
      query !== defaultQuery
    ) {
      setQuery(defaultQuery);
    }

    wasOpen.current = open;
  }, [open, queryProp, query, defaultQuery, setQuery]);

  const matches = (item: Item, text: string) =>
    filterItem
      ? filterItem(text, item)
      : [item.label, ...(item.keywords ?? [])].some(word =>
          contains(word, text),
        );

  const select = (item: Item) => {
    // The list stays mounted during the closing transition.
    if (!open || item.disabled) {
      return;
    }

    onSelect?.(item.key, item);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={next => setOpen(next)}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent
        data-slot="command-palette"
        dir={direction}
        container={container}
        initialFocus={inputRef}
        classNames={{ mask: classNames?.mask ?? '' }}
        style={style}
        className={cn(
          // Anchored to the top, so the input stays put as results change.
          `top-[10dvh] flex max-h-[min(32rem,80dvh)] translate-y-0 flex-col
          gap-0 overflow-hidden bg-popover p-0 text-popover-foreground
          sm:max-w-xl`,
          className, //
        )}
      >
        <DialogTitle className="sr-only">
          {title ?? localeText.CommandPalette.title}
        </DialogTitle>
        <formField.DetachedField>
          <Autocomplete
            open
            inline
            items={groups}
            filter={filterItem === false ? null : matches}
            value={query}
            onValueChange={(next, details) => {
              // Activating a command also writes its label to the input.
              if (details.reason === 'input-change') {
                setQuery(next);
              }
            }}
            itemToStringValue={(item: Item) => item.label}
            autoHighlight="always"
            keepHighlight
          >
            <div
              data-slot="command-palette-header"
              className={cn(
                'flex shrink-0 items-center gap-2 border-b px-3 py-2',
                classNames?.header, //
              )}
            >
              {loading ? (
                <Loader2
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin text-muted-foreground"
                />
              ) : (
                <Search
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              )}
              <AutocompleteInput
                ref={inputRef}
                aria-label={searchLabel ?? localeText.CommandPalette.search}
                placeholder={
                  placeholder ?? localeText.CommandPalette.placeholder
                }
                onKeyDown={event => {
                  // Enter never submits a form around the palette, also when
                  // no command is highlighted.
                  if (event.key === 'Enter') {
                    event.preventDefault();
                  }
                }}
                render={
                  <Input
                    size="large"
                    className={cn(
                      `flex-1 border-0 px-0 shadow-none focus-visible:ring-0
                      dark:bg-transparent`,
                      classNames?.input, //
                    )}
                  />
                }
              />
              <DialogClose
                aria-label={locale.close ?? DEFAULT_LOCALE.close}
                render={
                  <Button
                    type="text"
                    size="small"
                    shape="circle"
                    icon={<X />}
                    className={classNames?.close}
                  />
                }
              />
            </div>
            <div
              data-slot="command-palette-notice"
              role="status"
              className={cn(
                notice &&
                  `shrink-0 border-b bg-muted px-3 py-2 text-xs
                  text-muted-foreground`,
                notice && classNames?.notice, //
              )}
            >
              {notice}
            </div>
            <ScrollArea
              className="flex min-h-0 flex-col"
              classNames={{ viewport: 'h-auto min-h-0 flex-1', content: 'p-0' }}
              viewportProps={{
                tabIndex: -1,
                // Pressing a heading or a gap keeps focus in the input.
                onMouseDown: event => event.preventDefault(),
              }}
            >
              <AutocompleteEmpty>
                <div
                  data-slot="command-palette-empty"
                  className={cn(
                    'px-3 py-8 text-center text-sm text-muted-foreground',
                    classNames?.empty, //
                  )}
                >
                  {loading
                    ? (loadingText ?? localeText.loading)
                    : (emptyText ?? localeText.noResults)}
                </div>
              </AutocompleteEmpty>
              <AutocompleteList
                data-slot="command-palette-list"
                aria-busy={loading || undefined}
                className={cn(
                  'p-2 empty:p-0',
                  classNames?.list, //
                )}
              >
                {(group: Group) => (
                  <AutocompleteGroup
                    key={group.label ?? ''}
                    items={group.items}
                    className={cn(
                      'not-last:mb-2',
                      classNames?.group, //
                    )}
                  >
                    {group.label && (
                      <AutocompleteGroupLabel
                        className={cn(
                          `px-2 py-1.5 text-xs font-medium text-muted-foreground
                          select-none`,
                          classNames?.groupLabel, //
                        )}
                      >
                        {group.label}
                      </AutocompleteGroupLabel>
                    )}
                    <AutocompleteCollection>
                      {(item: Item) => (
                        <AutocompleteItem
                          key={item.key}
                          value={item}
                          disabled={item.disabled}
                          onClick={() => select(item)}
                          className={cn(
                            `flex min-h-9 cursor-default scroll-my-2
                            items-center gap-2 rounded-sm px-2 py-1.5 text-sm
                            outline-none select-none data-disabled:opacity-50
                            data-highlighted:bg-accent
                            data-highlighted:text-accent-foreground`,
                            classNames?.item, //
                          )}
                        >
                          {item.icon && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                `flex shrink-0 text-muted-foreground
                                [&_svg]:size-4`,
                                classNames?.icon, //
                              )}
                            >
                              {item.icon}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 wrap-anywhere">
                            {item.label}
                          </span>
                          {item.shortcut && (
                            <kbd
                              className={cn(
                                `shrink-0 font-sans text-xs
                                text-muted-foreground`,
                                classNames?.shortcut, //
                              )}
                            >
                              {item.shortcut}
                            </kbd>
                          )}
                        </AutocompleteItem>
                      )}
                    </AutocompleteCollection>
                  </AutocompleteGroup>
                )}
              </AutocompleteList>
            </ScrollArea>
          </Autocomplete>
        </formField.DetachedField>
      </DialogContent>
    </Dialog>
  );
};

export { CommandPalette };
