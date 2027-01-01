import { useState } from 'react';

import { Input, QRCode, Space } from '@repo/ui';

export default function QRCodeDemo() {
  const [value, setValue] = useState('https://ui-kit.example.com');

  return (
    <Space orientation="vertical" align="start" size="middle">
      <Input
        aria-label="Value"
        value={value}
        onChange={event => setValue(event.target.value)}
      />
      <Space align="start" size="middle">
        <QRCode value={value} fallback={value} className="max-w-40" />
        <QRCode value={value} status="expired" onRefresh={() => {}} />
      </Space>
    </Space>
  );
}
