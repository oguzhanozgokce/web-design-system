'use client';

import type { DSIconName } from '@/registry/ds/lib/icons';
import { useIcons } from '@/registry/ds/ui/ds-provider';
import { Marquee } from '@/registry/ds/ui/marquee';

const rows: { direction: 'start' | 'end'; marks: [DSIconName, string][] }[] = [
  {
    direction: 'start',
    marks: [
      ['dashboard', 'Dashboards'],
      ['calendarMonth', 'Calendar'],
      ['chat', 'Messages'],
      ['folder', 'Files'],
      ['barChart', 'Reports'],
      ['mail', 'Mail'],
      ['palette', 'Themes'],
    ],
  },
  {
    direction: 'end',
    marks: [
      ['language', 'Languages'],
      ['notifications', 'Alerts'],
      ['lock', 'Access'],
      ['image', 'Media'],
      ['locationOn', 'Places'],
      ['schedule', 'Scheduling'],
      ['verified', 'Approvals'],
    ],
  },
];

export default function MarqueeIcons() {
  const icons = useIcons();
  return (
    <div className="flex w-full max-w-2xl flex-col gap-8 self-center rounded-container border border-outline-subtle bg-surface-raised py-8">
      {rows.map((row) => (
        <Marquee key={row.direction} direction={row.direction} speed={32} gap={56}>
          {row.marks.map(([icon, label]) => {
            const Icon = icons[icon];
            return (
              <span
                key={label}
                className="shrink-0 text-on-surface-variant/60 transition-colors duration-150 ease-out hover:text-on-surface"
              >
                <Icon className="size-14" />
                <span className="sr-only">{label}</span>
              </span>
            );
          })}
        </Marquee>
      ))}
    </div>
  );
}
