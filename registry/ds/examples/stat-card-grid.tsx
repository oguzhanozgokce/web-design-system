'use client';

import { useIcons } from '@/registry/ds/ui/ds-provider';
import { StatCard } from '@/registry/ds/ui/stat-card';

export default function StatCardGrid() {
  const icons = useIcons();
  return (
    <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
      <StatCard
        label="Revenue"
        value={48250}
        formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        delta={{ value: 0.082 }}
        caption="vs last month"
        icon={<icons.trendingUp />}
      />
      <StatCard
        label="Refund rate"
        value={0.021}
        formatOptions={{ style: 'percent', maximumFractionDigits: 1 }}
        delta={{ value: -0.004, polarity: 'decrease-is-good' }}
        caption="vs last month"
        icon={<icons.sync />}
      />
      <StatCard
        label="Open requests"
        value={12}
        delta={{ value: 0 }}
        caption="since yesterday"
        icon={<icons.inbox />}
      />
    </div>
  );
}
