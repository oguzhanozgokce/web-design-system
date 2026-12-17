'use client';

import { useState } from 'react';
import { Button } from '@/registry/ds/ui/button';
import { StatCard } from '@/registry/ds/ui/stat-card';

const weeks = [
  { visits: 1545, change: 0.124, trend: [980, 1120, 1060, 1290, 1410, 1380, 1545] },
  { visits: 1392, change: -0.099, trend: [1545, 1500, 1620, 1480, 1430, 1350, 1392] },
];

export default function StatCardDemo() {
  const [index, setIndex] = useState(0);
  const week = weeks[index];
  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-3">
      <StatCard
        className="w-full"
        label="Weekly visits"
        value={week.visits}
        delta={{ value: week.change }}
        caption="vs last week"
        trend={week.trend}
      />
      <Button variant="ghost" size="sm" onPress={() => setIndex((value) => 1 - value)}>
        Show {index === 0 ? 'next' : 'previous'} week
      </Button>
    </div>
  );
}
