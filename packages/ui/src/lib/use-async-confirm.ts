'use client';

import { useEffect, useRef, useState } from 'react';

interface Options {
  /** Whether the popup is showing; a result that settles after it hides is ignored. */
  isActive: boolean;
  /** Called when the action succeeds, to close the popup. */
  onSuccess: () => void;
  /** Called with a thrown error or a rejection. */
  onError?: (error: unknown) => void;
}

/**
 * The pending and failed states of a confirm button whose action may be
 * asynchronous, shared by Popconfirm and the imperative modals. One action
 * runs at a time, and a result that settles after the popup is hidden or
 * unmounted changes nothing.
 */
export const useAsyncConfirm = ({ isActive, onSuccess, onError }: Options) => {
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  // Updated synchronously, so a second press in the same tick is ignored too.
  const busy = useRef(false);
  const mounted = useRef(false);
  const generation = useRef(0);

  const isBusy = () => busy.current;

  const run = async (action?: () => unknown) => {
    if (busy.current) {
      return;
    }

    busy.current = true;
    setIsPending(true);
    setHasFailed(false);
    const request = generation.current;

    try {
      await action?.();

      if (mounted.current && request === generation.current) {
        onSuccess();
      }
    } catch (error) {
      if (mounted.current && request === generation.current) {
        setHasFailed(true);
        onError?.(error);
      }
    } finally {
      busy.current = false;

      if (mounted.current) {
        setIsPending(false);
      }
    }
  };

  const clearFailure = () => setHasFailed(false);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      generation.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      generation.current += 1;
    }
  }, [isActive]);

  return { isPending, hasFailed, isBusy, run, clearFailure };
};
