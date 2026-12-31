'use client';

import { cn } from '@repo/ui/utils';

import { progress } from '../../core';
import { useLocale } from '../../providers/config';

const { Progress: Core } = progress;

const INDETERMINATE_BAR = cn(
  'absolute',
  // Without motion a part-filled bar would read as a value, so it fills the
  // track in a lighter shade.
  'motion-reduce:animate-none motion-reduce:opacity-50',
  //
);

export interface Props extends React.ComponentPropsWithoutRef<'div'> {
  /** From 0 to 100, or `null` while the progress is unknown. */
  value: number | null;
  orientation?: 'horizontal' | 'vertical';
  /** @deprecated Use `orientation`. */
  direction?: 'horizontal' | 'vertical';
  classNames?: {
    background?: string;
    bar?: string;
  };
}

const Progress = ({
  value,
  className,
  orientation,
  direction = 'horizontal',
  classNames,
  ...props
}: Props) => {
  const localeText = useLocale();
  const isHorizontal = (orientation ?? direction) === 'horizontal';

  if (value === null) {
    return (
      <Core
        aria-valuetext={localeText.Progress.indeterminate}
        {...props}
        value={null}
        className={cn(
          isHorizontal ? 'h-4 w-full' : 'h-full w-4',
          className,
          classNames?.background,
          //
        )}
        barClassName={cn(
          INDETERMINATE_BAR,
          isHorizontal
            ? 'w-2/5 animate-progress-inline motion-reduce:w-full'
            : 'h-2/5 animate-progress-block motion-reduce:h-full',
          classNames?.bar,
          //
        )}
      />
    );
  }

  const normalizedValue = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;

  return (
    <Core
      {...props}
      value={normalizedValue}
      className={cn(
        isHorizontal ? 'h-4 w-full' : 'flex h-full w-4 flex-col justify-end',
        className,
        classNames?.background,
        //
      )}
      barClassName={cn('flex-none', classNames?.bar)}
      barStyle={
        isHorizontal
          ? { width: `${normalizedValue}%` }
          : { width: '100%', height: `${normalizedValue}%` }
      }
    />
  );
};

export { Progress };
