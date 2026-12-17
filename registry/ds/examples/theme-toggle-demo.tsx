'use client';

import { useState } from 'react';
import type { ColorMode } from '@/registry/ds/lib/color-scheme';
import { ThemeToggle } from '@/registry/ds/ui/theme-toggle';

export default function ThemeToggleDemo() {
  const [mode, setMode] = useState<ColorMode>('light');
  return (
    <div
      data-theme={mode}
      className="flex w-full max-w-sm items-center justify-between gap-4 rounded-container border border-outline-subtle bg-canvas p-5 text-on-surface"
    >
      <div>
        <p className="text-sm font-semibold">Appearance</p>
        <p className="text-sm text-on-surface-variant">
          {mode === 'dark' ? 'Dark' : 'Light'} theme for this panel
        </p>
      </div>
      <ThemeToggle mode={mode} onModeChange={setMode} variant="outline" />
    </div>
  );
}
