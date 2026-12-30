'use client';

import type { ComponentPropsWithRef } from 'react';

import { form, formField } from '../../../core';
import { Input } from '../../atoms/input';

export interface Props extends Omit<
  ComponentPropsWithRef<typeof form.Field.Control>,
  'className'
> {
  className?: string;
}

const Control = ({ required, render = <Input />, ...props }: Props) => {
  const resolvedRequired = formField.useFieldRequired(required);

  return (
    <form.Field.Control
      {...props}
      required={resolvedRequired}
      render={render}
    />
  );
};

export { Control };
