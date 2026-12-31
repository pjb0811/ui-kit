'use client';

import { useEffect, useId, useMemo, useState } from 'react';

import { useControllableState } from '@jbpark/use-hooks';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { sortByValue } from '../../lib/sort-values';
import { useLocale } from '../../providers/config';
import { Button } from '../atoms/button';
import { Checkbox } from '../atoms/checkbox';
import { Skeleton } from '../atoms/skeleton';
import { Empty } from '../molecules/empty';
import {
  Pagination,
  type Props as PaginationProps,
} from '../molecules/pagination';

declare const process: { env: { NODE_ENV?: string } };

// Server mode keeps `total` required so it is not forgotten, but it may be
// `undefined` while the count is still loading.
export type PaginationOptions = Omit<PaginationProps, 'total'> &
  (
    | { mode?: 'client'; total?: never }
    | { mode: 'server'; total: number | undefined }
  );

export interface Column<T> {
  key: React.Key;
  title: React.ReactNode;
  /** Field displayed when render is omitted. */
  dataIndex?: keyof T;
  render?: (record: T, index: number) => React.ReactNode;
  /**
   * Puts a sort button in the header. `true` compares the `dataIndex` field,
   * with empty values last. Pass a compare function, written for ascending
   * order, for any other order; it is given empty values too.
   */
  sortable?: boolean | ((a: T, b: T) => number);
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  className?: string;
  headerClassName?: string;
}

export interface Sort {
  /** The `key` of the sorted column. */
  key: React.Key;
  direction: 'asc' | 'desc';
}

export interface Selection<T> {
  selectedKeys?: React.Key[];
  defaultSelectedKeys?: React.Key[];
  /**
   * Receives every selected key, including those of rows on other pages and of
   * rows that are no longer in `data`.
   */
  onChange?: (selectedKeys: React.Key[]) => void;
  /** Return `false` for a row whose checkbox is disabled. */
  isSelectable?: (record: T) => boolean;
}

export interface Props<T> extends Omit<
  React.ComponentPropsWithoutRef<'table'>,
  'children'
> {
  columns: Column<T>[];
  data?: T[];
  /** Use a stable key when rows may be reordered or paged. */
  rowKey?: (record: T, index: number) => React.Key;
  caption?: React.ReactNode;
  loading?: boolean;
  empty?: React.ReactNode;
  size?: 'small' | 'middle' | 'large';
  bordered?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  /** The sorted column. `null` is controlled and unsorted. */
  sort?: Sort | null;
  defaultSort?: Sort | null;
  /**
   * Called with the next sort: ascending, descending, then `null`. With server
   * pagination Table leaves the order of `data` to the caller.
   */
  onSortChange?: (sort: Sort | null) => void;
  /** Adds a checkbox to each row. Needs `rowKey`. */
  selection?: Selection<T>;
  /**
   * Height at which the rows start to scroll under a header that stays in
   * place. A number is in pixels.
   */
  maxHeight?: number | string;
  /** true paginates data locally; server mode expects current-page data. */
  pagination?: boolean | PaginationOptions;
  classNames?: {
    container?: string;
    header?: string;
    body?: string;
    row?: string;
    cell?: string;
    empty?: string;
    pagination?: string;
  };
}

const clampPage = (page: number, pageCount: number) =>
  Math.min(
    Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1),
    Math.max(1, pageCount),
  );

const normalizePageSize = (value: number) =>
  Number.isFinite(value) && value >= 1 ? Math.floor(value) : 10;

const SORT_ICON = { asc: ArrowUp, desc: ArrowDown };
const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

const nextSort = (sort: Sort | null, key: React.Key): Sort | null => {
  if (sort?.key !== key) {
    return { key, direction: 'asc' };
  }

  return sort.direction === 'asc' ? { key, direction: 'desc' } : null;
};

const Table = <T,>({
  columns,
  data = [],
  rowKey,
  loading = false,
  empty,
  size,
  bordered = false,
  striped = false,
  hoverable = true,
  sort: _sort,
  defaultSort = null,
  onSortChange,
  selection,
  maxHeight,
  pagination = false,
  caption,
  className,
  classNames,
  ...props
}: Props<T>) => {
  const { componentSize } = useConfig();
  const localeText = useLocale();
  const id = useId();
  const [sort, setSort] = useControllableState<Sort | null>({
    value: _sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
  const [selectedKeys, setSelectedKeys] = useControllableState<React.Key[]>({
    value: selection?.selectedKeys,
    defaultValue: selection?.defaultSelectedKeys ?? [],
    onChange: selection?.onChange,
  });
  const paginationOptions: PaginationOptions =
    typeof pagination === 'object' ? pagination : {};
  const {
    mode = 'client',
    total: serverTotal,
    page: controlledPage,
    defaultPage = 1,
    pageSize: controlledPageSize,
    defaultPageSize = 10,
    onChange,
    onPageSizeChange,
    ...paginationProps
  } = paginationOptions;
  const [internal, setInternal] = useState(() => ({
    page: defaultPage,
    pageSize: normalizePageSize(defaultPageSize),
    pageCount: 0,
  }));
  const pageSize = normalizePageSize(controlledPageSize ?? internal.pageSize);
  const total = mode === 'server' ? (serverTotal ?? 0) : data.length;
  const pageCount = Math.ceil(total / pageSize);

  // An empty range (no rows or no total while data loads) keeps the stored
  // page, so it is back once the rows return; `page` below is still clamped.
  if (
    pagination &&
    controlledPage === undefined &&
    pageCount > 0 &&
    internal.pageCount !== pageCount
  ) {
    setInternal(current => ({
      ...current,
      page: clampPage(current.page, pageCount),
      pageCount,
    }));
  }

  const page = clampPage(controlledPage ?? internal.page, pageCount);
  const isServer = Boolean(pagination) && mode === 'server';
  // A fixed language, because the server and the browser can have different
  // defaults and would then render the rows in a different order.
  const language = localeText.DatePicker.dateLocale?.code ?? 'en';
  const sortedData = useMemo(() => {
    const column = sort && columns.find(({ key }) => key === sort.key);

    if (isServer || !column?.sortable) {
      return data;
    }

    const { dataIndex, sortable } = column;
    const isDescending = sort?.direction === 'desc';

    if (typeof sortable === 'function') {
      return [...data].sort((a, b) =>
        isDescending ? sortable(b, a) : sortable(a, b),
      );
    }

    return dataIndex === undefined
      ? data
      : sortByValue(data, record => record[dataIndex], isDescending, language);
  }, [columns, data, isServer, language, sort]);
  const visibleData =
    pagination && !isServer
      ? sortedData.slice((page - 1) * pageSize, page * pageSize)
      : sortedData;

  // Without `rowKey` a row is known only by its position, and sorting or paging
  // would move the selection to another row.
  const canSelect = selection !== undefined && rowKey !== undefined;
  const isMissingRowKey = selection !== undefined && rowKey === undefined;
  const selected = new Set(selectedKeys);
  const isSelectable = (record: T) => selection?.isSelectable?.(record) ?? true;
  const pageKeys: React.Key[] =
    canSelect && !loading
      ? visibleData.flatMap((record, index) =>
          isSelectable(record) ? [rowKey(record, index)] : [],
        )
      : [];
  const selectedOnPage = pageKeys.filter(key => selected.has(key)).length;
  const isPageSelected =
    pageKeys.length > 0 && selectedOnPage === pageKeys.length;
  const columnCount = Math.max(columns.length + Number(canSelect), 1);
  const isScrollable = maxHeight !== undefined;

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && isMissingRowKey) {
      console.warn('[Table] `selection` needs `rowKey`. No checkboxes shown.');
    }
  }, [isMissingRowKey]);

  const resolvedSize = size ?? componentSize ?? 'middle';
  const cellPadding = {
    small: 'px-3 py-2',
    middle: 'px-4 py-3',
    large: 'px-5 py-4',
  }[resolvedSize];

  const handlePageChange = (next: number) => {
    if (controlledPage === undefined) {
      setInternal(current => ({ ...current, page: next }));
    }

    onChange?.(next);
  };

  const handleSort = (key: React.Key) => {
    setSort(nextSort(sort, key));

    // The rows on this page change with the order, so start from the first.
    if (pagination && page !== 1) {
      handlePageChange(1);
    }
  };

  const toggleKeys = (keys: React.Key[], isSelected: boolean) => {
    const changed = new Set(keys);

    setSelectedKeys(
      isSelected
        ? [...selectedKeys, ...keys.filter(key => !selected.has(key))]
        : selectedKeys.filter(key => !changed.has(key)),
    );
  };

  const renderTitle = (column: Column<T>) => {
    if (!column.sortable) {
      return column.title;
    }

    const direction = sort?.key === column.key ? sort.direction : undefined;
    const Icon = direction ? SORT_ICON[direction] : ChevronsUpDown;

    return (
      <Button
        variant="text"
        size="small"
        // The negative margin lines the title up with the cells below it.
        className="-mx-2 -my-0.5 gap-1 px-2 text-sm has-[>svg]:px-2"
        onClick={() => handleSort(column.key)}
      >
        {column.title}
        <Icon
          aria-hidden="true"
          className={cn(
            'size-3.5',
            !direction && 'text-muted-foreground',
            //
          )}
        />
      </Button>
    );
  };

  const captionId = `${id}-caption`;
  const selectRowId = `${id}-select-row`;
  const labelledBy =
    props['aria-labelledby'] ??
    (caption && !props['aria-label'] ? captionId : undefined);
  const isNamed = Boolean(labelledBy || props['aria-label']);
  // Lets the keyboard scroll the rows; a region needs a name to be useful.
  const scrollProps = isScrollable && {
    tabIndex: 0,
    role: isNamed ? 'region' : undefined,
    'aria-label': props['aria-label'],
    'aria-labelledby': labelledBy,
    style: { maxHeight },
  };
  const selectionCellClassName = cn(
    cellPadding,
    'w-px',
    bordered && 'border-e',
    classNames?.cell,
    //
  );

  const handlePageSizeChange = (next: number) => {
    if (controlledPageSize === undefined || controlledPage === undefined) {
      setInternal(current => ({
        ...current,
        page: controlledPage === undefined ? 1 : current.page,
        pageSize: controlledPageSize === undefined ? next : current.pageSize,
        pageCount: Math.ceil(total / next),
      }));
    }

    onPageSizeChange?.(next);
  };

  return (
    <>
      <div
        data-slot="table-container"
        {...scrollProps}
        className={cn(
          'w-full overflow-x-auto',
          bordered && 'rounded-md border',
          // The scroll padding keeps a focused row clear of the header.
          isScrollable && [
            'isolate scroll-pt-14 overflow-y-auto',
            // An outline, because the cells would cover an inset ring.
            `focus-visible:outline-[3px] focus-visible:-outline-offset-3
            focus-visible:outline-ring/50 focus-visible:outline-solid`,
          ],
          classNames?.container,
          //
        )}
      >
        <table
          {...props}
          data-slot="table"
          aria-busy={loading || undefined}
          className={cn(
            'w-full min-w-max border-collapse text-sm',
            // Collapsed borders scroll away from a sticky header, so each cell
            // draws its own.
            isScrollable && 'border-separate border-spacing-0',
            className,
            //
          )}
        >
          {caption && (
            <caption
              id={isScrollable ? captionId : undefined}
              className="mb-2 text-start"
            >
              {caption}
            </caption>
          )}
          <thead
            data-slot="table-header"
            className={cn(
              'border-b bg-muted/50',
              // The same color as above, but opaque: rows pass under it.
              isScrollable && [
                'sticky top-0 z-10 [&_th]:border-b',
                'bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]',
              ],
              classNames?.header,
              //
            )}
          >
            <tr>
              {canSelect && (
                <th scope="col" className={selectionCellClassName}>
                  <Checkbox
                    aria-label={localeText.Table.selectAll}
                    checked={isPageSelected}
                    indeterminate={selectedOnPage > 0 && !isPageSelected}
                    disabled={pageKeys.length === 0}
                    onChange={() => toggleKeys(pageKeys, !isPageSelected)}
                  />
                  <span id={selectRowId} hidden>
                    {localeText.Table.selectRow}
                  </span>
                </th>
              )}
              {columns.map(column => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    column.sortable && sort?.key === column.key
                      ? ARIA_SORT[sort.direction]
                      : undefined
                  }
                  style={{ width: column.width }}
                  className={cn(
                    'font-medium text-foreground',
                    cellPadding,
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                    column.align === undefined && 'text-start',
                    bordered && 'border-e last:border-e-0',
                    classNames?.cell,
                    column.headerClassName,
                    //
                  )}
                >
                  {renderTitle(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody data-slot="table-body" className={classNames?.body}>
            {loading && (
              <tr>
                <td colSpan={columnCount} className={cellPadding}>
                  <Skeleton count={3} className="py-2" />
                </td>
              </tr>
            )}
            {!loading && visibleData.length === 0 && (
              <tr>
                <td
                  colSpan={columnCount}
                  className={cn(cellPadding, classNames?.empty)}
                >
                  {empty ?? <Empty />}
                </td>
              </tr>
            )}
            {!loading &&
              visibleData.map((record, index) => {
                const key = rowKey?.(record, index) ?? index;
                const isSelected = canSelect && selected.has(key);

                return (
                  <tr
                    key={key}
                    data-slot="table-row"
                    data-selected={isSelected || undefined}
                    className={cn(
                      'border-b last:border-b-0',
                      striped && 'even:bg-muted/30',
                      hoverable && 'hover:bg-muted/50',
                      isSelected && 'bg-muted even:bg-muted hover:bg-muted',
                      isScrollable && '[&:not(:last-child)>td]:border-b',
                      classNames?.row,
                      //
                    )}
                  >
                    {canSelect && (
                      <td className={selectionCellClassName}>
                        <Checkbox
                          aria-labelledby={`${selectRowId} ${id}-row-${index}`}
                          checked={isSelected}
                          disabled={!isSelectable(record)}
                          onChange={next => toggleKeys([key], next)}
                        />
                      </td>
                    )}
                    {columns.map((column, columnIndex) => {
                      const value =
                        column.dataIndex === undefined
                          ? undefined
                          : record[column.dataIndex];
                      const text = value == null ? null : String(value);

                      return (
                        <td
                          key={column.key}
                          id={
                            canSelect && columnIndex === 0
                              ? `${id}-row-${index}`
                              : undefined
                          }
                          data-slot="table-cell"
                          className={cn(
                            cellPadding,
                            column.align === 'center' && 'text-center',
                            column.align === 'right' && 'text-right',
                            bordered && 'border-e last:border-e-0',
                            classNames?.cell,
                            column.className,
                            //
                          )}
                        >
                          {column.render ? column.render(record, index) : text}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div
          data-slot="table-pagination"
          className={cn(
            'mt-4 flex justify-end',
            classNames?.pagination,
            //
          )}
        >
          <Pagination
            {...paginationProps}
            total={total}
            page={page}
            pageSize={pageSize}
            onChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}
    </>
  );
};

export { Table };
