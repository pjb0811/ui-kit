'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import {
  useControllableState,
  useFileDrop,
  useFileToDataUrl,
} from '@jbpark/use-hooks';
import {
  Check,
  CircleAlert,
  RotateCw,
  Upload as UploadIcon,
  X,
} from 'lucide-react';

import { cn } from '@repo/ui/utils';

import { formatLocale, useLocale } from '../../providers/config';
import { Button } from '../atoms/button';
import { Progress } from '../atoms/progress';

// Monotonic per-session counter used as a uniqueness tiebreaker for file
// uids. Guarantees a unique suffix even for the same file (identical
// name/lastModified/size) added twice, which name+lastModified+size alone
// can't. These uids are internal React keys, not cryptographic, so a plain
// counter is enough — and it avoids a runtime `uuid` dependency.
let uidCounter = 0;
const nextUid = () => (uidCounter += 1);

export interface UploadFile {
  uid: string;
  name: string;
  /**
   * The preview source: a data URL or a `blob:` URL depending on `preview`,
   * or `''` when `preview` is `false`.
   */
  url: string;
  /**
   * The picked or dropped file, for uploading it. Absent on entries the
   * caller passes in through `value` or `defaultValue`.
   */
  file?: File;
  /**
   * What the entry shows about its upload. Upload sends nothing itself: the
   * caller sets this and updates it. Without it the entry shows only its name.
   */
  status?: 'uploading' | 'done' | 'error';
  /**
   * Progress from 0 to 100 while `status` is `'uploading'`. Leave it out when
   * the progress is unknown.
   */
  percent?: number;
  /** The message shown while `status` is `'error'`. */
  error?: string;
}

type ListUpdate = (files: UploadFile[]) => UploadFile[];

export interface Props {
  defaultValue?: UploadFile[];
  value?: UploadFile[];
  multiple?: boolean;
  accept?: string;
  maxCount?: number;
  /**
   * The largest file accepted, in bytes. A larger one goes to `onReject`
   * without being read, and does not count against `maxCount`.
   */
  maxSize?: number;
  disabled?: boolean;
  /**
   * How `url` is made for a picked or dropped file. `'data-url'` reads the
   * file into a base64 string, `'object-url'` makes a `blob:` URL that the
   * component revokes when the entry is removed and on unmount, and `false`
   * makes none and shows no thumbnail.
   */
  preview?: 'data-url' | 'object-url' | false;
  className?: string;
  classNames?: {
    dropzone?: string;
    list?: string;
    item?: string;
  };
  onChange?: (files: UploadFile[]) => void;
  /**
   * Called once per file that didn't make it in: over `maxSize`, bumped by
   * `maxCount`, or failed to read.
   */
  onReject?: (info: {
    file: File;
    reason: 'max-size' | 'max-count' | 'read-error';
  }) => void;
  /** Adds a retry button to entries whose `status` is `'error'`. */
  onRetry?: (file: UploadFile) => void;
}

const isImage = (file: UploadFile) =>
  file.url !== '' &&
  (/^data:image\//.test(file.url) ||
    !!file.file?.type.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name));

interface ItemProps {
  file: UploadFile;
  disabled?: boolean;
  className?: string;
  onRemove: () => void;
  onRetry?: () => void;
}

const Item = ({ file, disabled, className, onRemove, onRetry }: ItemProps) => {
  const localeText = useLocale();
  const itemRef = useRef<HTMLLIElement>(null);
  const hasRetried = useRef(false);
  const { name, status } = file;
  // Rounded down, so an unfinished upload never reads 100%.
  const percent =
    typeof file.percent === 'number' && Number.isFinite(file.percent)
      ? Math.floor(Math.min(100, Math.max(0, file.percent)))
      : null;

  // The retry button goes away once the upload restarts. Focus moves to the
  // entry, so keyboard users keep their place in the list.
  useEffect(() => {
    if (!hasRetried.current || status === 'error') {
      return;
    }

    hasRetried.current = false;

    if (document.activeElement === document.body) {
      itemRef.current?.focus();
    }
  }, [status]);

  return (
    <li
      ref={itemRef}
      tabIndex={-1}
      data-status={status}
      className={cn(
        // `m-0` completes the list reset the `ul` around it starts — see
        // Radio.Group for the host rule this guards against.
        'm-0 flex items-center gap-2 rounded-md border p-2',
        `outline-none focus-visible:border-ring focus-visible:ring-[3px]
        focus-visible:ring-ring/50`,
        status === 'error' && 'border-destructive',
        className,
        //
      )}
    >
      {isImage(file) && (
        <img
          src={file.url}
          alt=""
          className="size-10 shrink-0 rounded object-cover"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm">{name}</span>
        {status === 'uploading' && (
          <div className="flex items-center gap-2">
            <Progress
              value={percent}
              aria-label={formatLocale(localeText.Upload.uploading, { name })}
              className="h-1"
            />
            {percent !== null && (
              <span
                aria-hidden="true"
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {percent}%
              </span>
            )}
          </div>
        )}
        {status === 'error' && (
          <span
            className="flex items-start gap-1 text-xs wrap-anywhere
              text-destructive"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-px size-3.5 shrink-0"
            />
            {file.error || localeText.Upload.error}
          </span>
        )}
      </div>
      {status === 'done' && (
        <Check
          role="img"
          aria-label={localeText.Upload.done}
          className="size-4 shrink-0 text-green-600 dark:text-green-400"
        />
      )}
      {status === 'error' && onRetry && (
        <Button
          variant="text"
          shape="circle"
          size="small"
          icon={<RotateCw className="size-4" />}
          disabled={disabled}
          onClick={() => {
            hasRetried.current = true;
            onRetry();
          }}
          className="shrink-0 text-muted-foreground hover:text-foreground"
          aria-label={formatLocale(localeText.Upload.retry, { name })}
        />
      )}
      <Button
        variant="text"
        shape="circle"
        size="small"
        icon={<X className="size-4" />}
        disabled={disabled}
        onClick={onRemove}
        className="shrink-0 text-muted-foreground hover:text-foreground"
        aria-label={formatLocale(localeText.Upload.remove, { name })}
      />
    </li>
  );
};

const Upload = ({
  defaultValue = [],
  value: _value,
  multiple = true,
  accept = 'image/*',
  maxCount,
  maxSize,
  disabled,
  preview = 'data-url',
  className,
  classNames,
  onChange: _onChange = () => {},
  onReject,
  onRetry,
}: Props) => {
  const inputId = useId();
  const localeText = useLocale();
  const readAsDataUrl = useFileToDataUrl();
  const [files, setFiles] = useControllableState<UploadFile[]>({
    value: _value,
    defaultValue,
    onChange: _onChange,
  });
  // Reads finish after the render that started them, so the `maxCount` budget
  // comes from refs, not from this render's `files`.
  const filesRef = useRef(files);
  // Changes to the list, applied in the layout effect below.
  const updates = useRef<ListUpdate[]>([]);
  const [updateCount, setUpdateCount] = useState(0);
  // Files accepted by reads still in flight; they count against `maxCount`.
  const pendingCount = useRef(0);
  // Each batch commits after the batches added before it, so the list keeps
  // the order files were added in even when a later read finishes first.
  const commitQueue = useRef<Promise<void>>(Promise.resolve());
  // `blob:` URLs this component created and has not revoked yet.
  const objectUrls = useRef(new Set<string>());

  const statuses = useRef(
    new Map(files.map(file => [file.uid, file.status] as const)),
  );
  const [announcement, setAnnouncement] = useState('');

  const makeUrl = async (file: File) => {
    if (preview === false) {
      return '';
    }

    if (preview === 'object-url') {
      const url = URL.createObjectURL(file);

      objectUrls.current.add(url);

      return url;
    }

    return readAsDataUrl(file);
  };

  const revokeUrl = (url: string) => {
    if (objectUrls.current.delete(url)) {
      URL.revokeObjectURL(url);
    }
  };

  const updateFiles = (update: ListUpdate) => {
    updates.current.push(update);
    setUpdateCount(count => count + 1);
  };

  const addFiles = async (picked: File[]) => {
    const isTooLarge = (file: File) =>
      typeof maxSize === 'number' && file.size > maxSize;
    const incoming = picked.filter(file => !isTooLarge(file));

    picked
      .filter(isTooLarge)
      .forEach(file => onReject?.({ file, reason: 'max-size' }));

    const remaining =
      typeof maxCount === 'number'
        ? Math.max(0, maxCount - filesRef.current.length - pendingCount.current)
        : incoming.length;

    const accepted = incoming.slice(0, remaining);
    const rejected = incoming.slice(remaining);

    rejected.forEach(file => onReject?.({ file, reason: 'max-count' }));

    if (accepted.length === 0) {
      return;
    }

    pendingCount.current += accepted.length;

    const reads = Promise.all(
      accepted.map(async (file): Promise<UploadFile | null> => {
        try {
          return {
            // `nextUid()` guarantees uniqueness even for the same file
            // added twice (identical name/lastModified/size), which
            // name+lastModified+size alone can't — a collision there
            // corrupted React's item keys and made removeFile's
            // uid-based filter delete both copies at once.
            uid: `${file.name}-${file.lastModified}-${file.size}-${nextUid()}`,
            name: file.name,
            url: await makeUrl(file),
            file,
          };
        } catch {
          onReject?.({ file, reason: 'read-error' });
          return null;
        }
      }),
    );
    const commit = commitQueue.current.then(async () => {
      const uploaded = (await reads).filter(
        (file): file is UploadFile => file !== null,
      );

      updateFiles(current => {
        pendingCount.current -= accepted.length;

        return uploaded.length > 0 ? [...current, ...uploaded] : current;
      });
    });

    commitQueue.current = commit;
    await commit;
  };

  const removeFile = (uid: string) => {
    updateFiles(current => {
      const removed = current.find(file => file.uid === uid);

      if (removed) {
        revokeUrl(removed.url);
      }

      return current.filter(file => file.uid !== uid);
    });
  };

  useLayoutEffect(() => {
    filesRef.current = files;
  });

  // `onChange` replaces the caller's whole list, so an update has to start from
  // the newest one. Rendering first includes any `value` the caller has set but
  // React has not rendered yet, such as the progress of another entry.
  useLayoutEffect(() => {
    const pending = updates.current;

    updates.current = [];

    const next = pending.reduce((current, update) => update(current), files);

    if (next !== files) {
      setFiles(next);
    }
    // Only a new update runs this; `files` and `setFiles` are this render's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateCount]);

  useEffect(() => {
    const urls = objectUrls.current;

    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const statusMessage = (file: UploadFile) => {
    const { name } = file;

    switch (file.status) {
      case 'uploading':
        return formatLocale(localeText.Upload.uploading, { name });
      case 'done':
        return formatLocale(localeText.Upload.doneAnnouncement, { name });
      case 'error':
        return formatLocale(localeText.Upload.errorAnnouncement, {
          name,
          error: file.error || localeText.Upload.error,
        });
      default:
        return '';
    }
  };

  // Announces each change of status, but not every step of `percent`.
  useEffect(() => {
    const previous = statuses.current;
    const messages = files
      .filter(({ uid, status }) =>
        // Entries that arrive finished, such as files uploaded earlier, are
        // not news.
        previous.has(uid) ? previous.get(uid) !== status : status !== 'done',
      )
      .map(statusMessage)
      .filter(Boolean);

    statuses.current = new Map(files.map(file => [file.uid, file.status]));

    if (messages.length > 0) {
      setAnnouncement(messages.join(', '));
    }
    // The text follows the locale of the render that changed `files`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]);

  const { dropRef, isDragging } = useFileDrop<HTMLLabelElement>({
    accept,
    multiple,
    disabled,
    onDrop: addFiles,
  });

  return (
    <div
      data-slot="upload"
      className={cn(
        'flex flex-col gap-3',
        className,
        //
      )}
    >
      <label
        ref={dropRef}
        htmlFor={inputId}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2',
          'rounded-md border border-dashed p-6 text-center',
          'text-sm text-muted-foreground',
          'transition-colors',
          `has-focus-visible:border-ring has-focus-visible:ring-[3px]
          has-focus-visible:ring-ring/50`,
          isDragging && 'border-primary bg-accent',
          disabled && 'pointer-events-none cursor-not-allowed opacity-50',
          classNames?.dropzone,
          //
        )}
      >
        <UploadIcon className="size-6" />
        <span>
          {multiple ? localeText.Upload.hintMultiple : localeText.Upload.hint}
        </span>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          // `sr-only` keeps the input in the tab order, where it opens the
          // file dialog on Enter and Space; `display: none` would remove it.
          className="sr-only"
          onChange={e => {
            if (e.target.files?.length) {
              addFiles(Array.from(e.target.files));
            }
            e.target.value = '';
          }}
        />
      </label>

      {files.length > 0 && (
        <ul
          className={cn(
            'm-0 flex list-none flex-col gap-2 p-0',
            classNames?.list,
            //
          )}
        >
          {files.map(file => (
            <Item
              key={file.uid}
              file={file}
              disabled={disabled}
              className={classNames?.item}
              onRemove={() => removeFile(file.uid)}
              onRetry={onRetry && (() => onRetry(file))}
            />
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
};

export { Upload };
