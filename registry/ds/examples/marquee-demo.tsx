'use client';

import { useIcons } from '@/registry/ds/ui/ds-provider';
import { Marquee } from '@/registry/ds/ui/marquee';

const tools = [
  ['dashboard', 'Dashboards'],
  ['calendar', 'Calendar'],
  ['chat', 'Messages'],
  ['folder', 'Files'],
  ['barChart', 'Reports'],
  ['bookmark', 'Bookmarks'],
  ['flag', 'Goals'],
] as const;

export default function MarqueeDemo() {
  const icons = useIcons();
  return (
    <div className="w-full max-w-2xl self-center rounded-container border border-outline-subtle bg-surface-raised py-6">
      <p className="mb-4 px-6 text-sm text-on-surface-variant">Works with the tools you use</p>
      <Marquee gap={40}>
        {tools.map(([icon, label]) => {
          const Icon = icons[icon];
          return (
            <span
              key={label}
              className="flex items-center gap-2 text-sm font-medium whitespace-nowrap text-on-surface-variant"
            >
              <Icon className="text-2xl" />
              {label}
            </span>
          );
        })}
      </Marquee>
    </div>
  );
}
