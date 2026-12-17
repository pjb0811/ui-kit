'use client';

import { Children } from 'react';

import { useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import Skeleton from '../atoms/skeleton';

export interface Props extends React.ComponentPropsWithRef<'div'> {
  loading?: boolean;
  loader?: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  size?: 'small' | 'middle' | 'large' | number | number[];
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  justify?:
    | 'start'
    | 'end'
    | 'center'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  wrap?: boolean;
  split?: React.ReactNode;
  grid?: {
    rows?: number;
    cols?: number;
  };
}

const sizes: Record<string, number[]> = {
  small: [4, 4],
  middle: [8, 8],
  large: [16, 16],
};

const toGap = (size: NonNullable<Props['size']>) => {
  if (typeof size === 'string') {
    return sizes[size] || [0, 0];
  }

  return Array.isArray(size) ? size : [size, size];
};

const aligns: Record<string, string> = {
  start: 'items-start text-start',
  end: 'items-end text-end',
  center: 'items-center text-center',
  baseline: 'items-baseline text-baseline',
  stretch: 'items-stretch',
};

const justifies: Record<NonNullable<Props['justify']>, string> = {
  start: 'justify-start',
  end: 'justify-end',
  center: 'justify-center',
  'space-between': 'justify-between',
  'space-around': 'justify-around',
  'space-evenly': 'justify-evenly',
};

const Space = ({
  loading,
  loader,
  children,
  size,
  orientation = 'horizontal',
  align = 'center',
  justify,
  wrap = false,
  split,
  className,
  grid,
  hidden,
  style,
  ...props
}: Props) => {
  const { componentSize } = useConfig();
  // `size` overrides the global `componentSize` from `Config`, which in turn
  // falls back to `middle` — the same resolution order `Button` uses so a single
  // `<Config componentSize>` sizes both. Numeric/array gaps bypass the token.
  const resolvedSize = size ?? componentSize ?? 'middle';
  const [x, y] = toGap(resolvedSize);
  const count = Children.count(children);

  if (loading) {
    return (
      <div
        className={cn(hidden && 'hidden', className)}
        style={style}
        hidden={hidden}
        {...props}
      >
        {loader || <Skeleton />}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-nowrap',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        wrap && 'flex-wrap',
        aligns[align],
        justify && justifies[justify],
        grid && 'grid',
        hidden && 'hidden',
        className,
      )}
      style={{
        columnGap: x,
        rowGap: y,
        gridTemplateRows: grid?.rows
          ? `repeat(${grid.rows}, minmax(0, 1fr))`
          : undefined,
        gridTemplateColumns: grid?.cols
          ? `repeat(${grid.cols}, minmax(0, 1fr))`
          : undefined,
        ...style,
      }}
      hidden={hidden}
      {...props}
    >
      {Children.map(children, (child, i) => (
        <>
          {child}
          {split && i < count - 1 && split}
        </>
      ))}
    </div>
  );
};

export default Space;
