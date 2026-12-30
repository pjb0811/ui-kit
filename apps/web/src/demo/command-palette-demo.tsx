import { useEffect, useState } from 'react';

import { Button, CommandPalette, type CommandPaletteItem } from '@repo/ui';

const items: CommandPaletteItem[] = [
  { key: 'new', label: 'New file', group: 'File', shortcut: 'Ctrl+N' },
  {
    key: 'open',
    label: 'Open file',
    group: 'File',
    keywords: ['browse'],
    shortcut: 'Ctrl+O',
  },
  { key: 'save', label: 'Save all', group: 'File', disabled: true },
  {
    key: 'theme',
    label: 'Change theme',
    group: 'View',
    keywords: ['dark', 'light'],
  },
  { key: 'sidebar', label: 'Toggle sidebar', group: 'View' },
];

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !event.isComposing
      ) {
        event.preventDefault();
        setOpen(value => !value);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <CommandPalette
        items={items}
        open={open}
        onOpenChange={setOpen}
        onSelect={(_, item) => setLast(item.label)}
        trigger={<Button variant="outlined">Open commands (Ctrl+K)</Button>}
      />
      {last && <span className="text-sm">Last command: {last}</span>}
    </div>
  );
}
