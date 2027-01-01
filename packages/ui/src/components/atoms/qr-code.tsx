'use client';

import { useEffect, useMemo, useRef } from 'react';

import { encode } from 'uqr';

import { cn } from '@repo/ui/utils';

import { useLocale } from '../../providers/config';
import { Button } from './button';
import { Spin } from './spin';

// The QR standard asks for four empty modules on every side. Scanners use them
// to find the code.
const QUIET_ZONE = 4;

export interface Props extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children'
> {
  /** The text or URL to encode. */
  value: string;
  /**
   * Width and height in pixels, with the empty margin around the code. A
   * narrower container shrinks it.
   */
  size?: number;
  /**
   * How much of the code can be damaged and still scan: about 7% (`L`), 15%
   * (`M`), 25% (`Q`) or 30% (`H`). A higher level makes the code denser.
   */
  errorCorrection?: 'L' | 'M' | 'Q' | 'H';
  /** `'loading'` and `'expired'` show a message in place of the code. */
  status?: 'active' | 'loading' | 'expired';
  /** Adds a refresh button while `status` is `'expired'`. */
  onRefresh?: () => void;
  /** Disables the refresh button. */
  disabled?: boolean;
  /** Names the image for screen readers. */
  label?: string;
  /**
   * The same information for people who cannot scan the code, such as a link
   * or the code as text. Shown below the code in every state.
   */
  fallback?: React.ReactNode;
  classNames?: {
    code?: string;
    message?: string;
    fallback?: string;
  };
}

// One path with a rectangle for each horizontal run of dark modules.
const toPath = (rows: boolean[][]) =>
  rows
    .flatMap((row, y) =>
      row.flatMap((isDark, x) => {
        if (!isDark || row[x - 1]) {
          return [];
        }

        const end = row.indexOf(false, x);
        const width = (end === -1 ? row.length : end) - x;

        return `M${x} ${y}h${width}v1h-${width}z`;
      }),
    )
    .join('');

const createCode = (value: string, ecc: Props['errorCorrection']) => {
  try {
    const { data, size } = encode(value, { ecc, border: QUIET_ZONE });

    return { path: toPath(data), size };
  } catch {
    // Too long for the largest code, or not valid Unicode.
    return null;
  }
};

const QRCode = ({
  value,
  size = 160,
  errorCorrection = 'M',
  status = 'active',
  onRefresh,
  disabled,
  label,
  fallback,
  className,
  classNames,
  ...props
}: Props) => {
  const text = useLocale().QRCode;
  const frameRef = useRef<HTMLDivElement>(null);
  const hasRefreshed = useRef(false);
  const isActive = status === 'active';
  const code = useMemo(
    () => (isActive && value ? createCode(value, errorCorrection) : null),
    [errorCorrection, isActive, value],
  );

  // The refresh button goes away with the expired state. Focus moves to the
  // frame, so keyboard users keep their place on the page.
  useEffect(() => {
    if (!hasRefreshed.current || status === 'expired') {
      return;
    }

    hasRefreshed.current = false;

    if (document.activeElement === document.body) {
      frameRef.current?.focus();
    }
  }, [status]);

  const getMessage = () => {
    if (status === 'expired') {
      return text.expired;
    }

    if (!isActive || code) {
      return null;
    }

    return value ? text.error : text.empty;
  };

  return (
    <div
      {...props}
      data-slot="qr-code"
      data-status={status}
      className={cn(
        'inline-flex max-w-full flex-col items-center gap-2',
        className,
        //
      )}
    >
      <div
        ref={frameRef}
        tabIndex={-1}
        style={{ width: size }}
        className={cn(
          'relative flex aspect-square max-w-full flex-col items-center',
          'justify-center gap-2 overflow-hidden rounded-md',
          'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          !code && 'bg-muted p-2 text-muted-foreground',
          classNames?.code,
          //
        )}
      >
        {code && (
          // Black on white in every theme: many scanners cannot read a light
          // code on a dark background.
          <svg
            role="img"
            aria-label={label ?? text.label}
            viewBox={`0 0 ${code.size} ${code.size}`}
            shapeRendering="crispEdges"
            className="absolute inset-0 size-full"
          >
            <path fill="#fff" d={`M0 0h${code.size}v${code.size}H0z`} />
            <path fill="#000" d={code.path} />
          </svg>
        )}
        {status === 'loading' && <Spin spinning />}
        {/* Always rendered, so that screen readers hear a new message. */}
        <p
          role="status"
          className={cn(
            'm-0 text-center text-xs wrap-anywhere',
            classNames?.message,
            //
          )}
        >
          {getMessage()}
        </p>
        {status === 'expired' && onRefresh && (
          <Button
            size="small"
            disabled={disabled}
            onClick={() => {
              hasRefreshed.current = true;
              onRefresh();
            }}
          >
            {text.refresh}
          </Button>
        )}
      </div>
      {fallback && (
        <div
          className={cn(
            'max-w-full text-center text-sm wrap-anywhere',
            classNames?.fallback,
            //
          )}
        >
          {fallback}
        </div>
      )}
    </div>
  );
};

export { QRCode };
