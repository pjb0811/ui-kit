'use client';

import React, { useEffect, useRef } from 'react';

import { useIntersectionObserver } from '@jbpark/use-hooks';

import { cn, renderConditional } from '@repo/ui/utils';

import { useLocale } from '../../../providers/config';
import { Button } from '../../atoms/button';
import { Skeleton } from '../../atoms/skeleton';
import { Title } from '../../atoms/typography';

export interface Props<T> extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'title'
> {
  loading?: boolean;
  loaderProps?: React.ComponentProps<typeof Skeleton>;
  loader?: React.ReactNode;
  title?: React.ReactNode;
  titleLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  header?: React.ReactNode;
  empty?: React.ReactNode;
  classNames?: {
    title?: string;
    header?: string;
    body?: string;
  };
  scroll?: {
    hasMore: boolean;
    loading: boolean;
    loader?: React.ReactNode;
    options?: IntersectionObserverInit;
    /**
     * Set when the last fetch failed, and clear it when the next one starts.
     * While it is set, `List` stops calling `next()` by itself and shows a
     * message with a retry button. A node other than `true` replaces that
     * row, so it has to offer its own way to retry.
     */
    error?: React.ReactNode;
    /**
     * Called when more items should be fetched: when the end of the list is
     * in view, and when the retry button is pressed. `List` tracks in-flight
     * requests via `loading`, so the caller MUST flip `loading` back to
     * `false` when the fetch settles, including on failure. `List` keeps
     * calling `next()` while the end stays in view, so a failed fetch must
     * also set `error`, or it is repeated right away.
     */
    next: () => void;
  };
  data?: T[];
  renderItem?: (item: T, index: number) => React.ReactNode;
  itemKey?: (item: T, index: number) => React.Key;
}

const List = <T,>({
  loading,
  loaderProps,
  loader,
  header,
  title,
  titleLevel = 2,
  empty,
  scroll,
  data,
  className,
  classNames,
  renderItem = () => null,
  itemKey,
  ...props
}: Props<T>) => {
  const localeText = useLocale();
  const [loaderRef, { isIntersecting }] = useIntersectionObserver({
    threshold: 0,
    root: null,
    rootMargin: '0px',
    ...scroll?.options,
  });

  // `scroll` is typically a new object identity every render, so this
  // effect re-runs often. Guard with a ref (updated synchronously, unlike
  // the `loading` prop which only reflects the caller's next state update)
  // to avoid firing `next()` again for the same in-flight request before
  // the caller's `loading` has had a chance to become true.
  const fetchingRef = useRef(false);
  const hasScrollError = Boolean(scroll?.error) && !scroll?.loading;

  const handleRetry = () => {
    fetchingRef.current = true;
    scroll?.next();
  };

  useEffect(() => {
    if (!scroll) {
      return;
    }

    if (scroll.loading || scroll.error) {
      fetchingRef.current = false;
      return;
    }

    if (isIntersecting && scroll.hasMore && !fetchingRef.current) {
      fetchingRef.current = true;
      scroll.next();
    }
  }, [isIntersecting, scroll]);

  if (loading) {
    return (
      <div className={cn(className)} {...props}>
        {loader ?? (
          <>
            <div className={cn(classNames?.title)}>{title && <Skeleton />}</div>
            <div className={cn(classNames?.header)}>
              {header && <Skeleton size="small" />}
            </div>
            <div className={cn('space-y-2', classNames?.body)}>
              <Skeleton.Node count={10} gap={10} {...loaderProps} />
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        className,
        //
      )}
      {...props}
    >
      {renderConditional(title, v => (
        <Title
          level={titleLevel}
          className={cn(
            'px-1.5 py-4',
            'text-lg leading-5.75 font-bold',
            classNames?.title,
            //
          )}
        >
          {v}
        </Title>
      ))}
      <div className={cn(classNames?.header)}>{header}</div>
      <div role="list" className={cn('space-y-2', classNames?.body)}>
        {!data?.length && empty && !hasScrollError
          ? empty
          : data?.map((item, i) => (
              <div role="listitem" key={itemKey ? itemKey(item, i) : i}>
                {renderItem(item, i)}
              </div>
            ))}
        {scroll?.loading && (
          <div role="presentation">
            {scroll?.loader ?? (
              <Skeleton.Node count={10} gap={10} {...loaderProps} />
            )}
          </div>
        )}
        {hasScrollError && (
          <div role="presentation" data-slot="list-error">
            {scroll?.error === true ? (
              <div className="flex items-center justify-center gap-3 p-2">
                <span role="alert" className="text-sm text-muted-foreground">
                  {localeText.loadFailed}
                </span>
                <Button size="small" variant="outlined" onClick={handleRetry}>
                  {localeText.retry}
                </Button>
              </div>
            ) : (
              scroll?.error
            )}
          </div>
        )}
        {scroll && <div ref={loaderRef} role="none" />}
      </div>
    </div>
  );
};

export { List };
