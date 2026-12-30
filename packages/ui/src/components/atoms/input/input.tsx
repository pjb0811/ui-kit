'use client';

import { type ComponentSize, useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { input } from '../../../core';
import { CONTROL_HEIGHT, INPUT_TEXT } from '../../../lib/control-size';

const { Input: Core } = input;

export interface Props extends Omit<
  React.ComponentPropsWithRef<'input'>,
  'size'
> {
  /**
   * Control size, falling back to the nearest `Config`'s `componentSize`, then
   * `middle`. A number sets the native `size` attribute (the width in
   * characters) instead.
   */
  size?: ComponentSize | number;
}

const Input = ({ ref, size, className, ...props }: Props) => {
  const { componentSize } = useConfig();
  const nativeSize = typeof size === 'number' ? size : undefined;
  const ownSize = typeof size === 'number' ? undefined : size;
  const resolvedSize = ownSize ?? componentSize ?? 'middle';

  return (
    <Core
      {...props}
      ref={ref}
      size={nativeSize}
      className={cn(
        CONTROL_HEIGHT[resolvedSize],
        INPUT_TEXT[resolvedSize],
        className, //
      )}
    />
  );
};

export { Input };
