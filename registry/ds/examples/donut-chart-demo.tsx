import { ChartCard } from '@/registry/ds/ui/chart-card';
import { DonutChart } from '@/registry/ds/ui/donut-chart';

export default function DonutChartDemo() {
  return (
    <ChartCard
      title="Traffic sources"
      description="Where visits came from over the last 30 days."
      showTableToggle
      className="w-full max-w-xl"
    >
      <DonutChart
        segments={[
          { id: 'direct', label: 'Direct', value: 4820 },
          { id: 'search', label: 'Search', value: 3160 },
          { id: 'referral', label: 'Referral', value: 1540 },
          { id: 'social', label: 'Social', value: 880 },
        ]}
      />
    </ChartCard>
  );
}
