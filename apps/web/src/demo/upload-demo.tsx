import { useEffect, useRef, useState } from 'react';

import { Toast, Upload, type UploadFile } from '@repo/ui';

const STEP_MS = 400;

// Nothing is sent: a timer stands in for the request, and the first try of a
// file whose name contains "fail" ends in an error.
export default function UploadDemo() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setInterval>>());

  useEffect(() => {
    const running = timers.current;

    return () => running.forEach(timer => clearInterval(timer));
  }, []);

  const update = (uid: string, patch: Partial<UploadFile>) =>
    setFiles(current =>
      current.map(file => (file.uid === uid ? { ...file, ...patch } : file)),
    );

  const send = ({ uid, name, status }: UploadFile) => {
    const willFail = status !== 'error' && name.includes('fail');
    let percent = 0;

    update(uid, { status: 'uploading', percent });

    const timer = setInterval(() => {
      percent += 20;

      if (percent < 100) {
        update(uid, { percent });
        return;
      }

      clearInterval(timer);
      timers.current.delete(timer);
      update(
        uid,
        willFail
          ? { status: 'error', error: 'The connection was lost.' }
          : { status: 'done' },
      );
    }, STEP_MS);

    timers.current.add(timer);
  };

  return (
    <div className="w-full max-w-80">
      <Upload
        accept="image/*"
        maxCount={3}
        maxSize={5 * 1024 * 1024}
        value={files}
        onChange={next => {
          setFiles(next);
          next.filter(({ file, status }) => file && !status).forEach(send);
        }}
        onReject={({ file, reason }) => {
          if (reason === 'max-size') {
            Toast.error(`${file.name} is larger than 5 MB.`);
          }
        }}
        onRetry={send}
      />
    </div>
  );
}
