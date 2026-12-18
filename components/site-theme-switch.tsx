'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'fumadocs-ui/provider/base';
import { ThemeToggle } from '@/registry/ds/ui/theme-toggle';

const subscribe = () => () => {};

export function SiteThemeSwitch({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <ThemeToggle
      size="sm"
      className={className}
      mode={isMounted && resolvedTheme === 'dark' ? 'dark' : 'light'}
      onModeChange={setTheme}
    />
  );
}
