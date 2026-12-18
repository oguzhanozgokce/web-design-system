import { DonutChart } from '@/registry/ds/ui/donut-chart';

export default function DonutChartMono() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <DonutChart
        aria-label="Storage used"
        size="sm"
        palette="mono"
        showLegend={false}
        valueFormatOptions={{ style: 'unit', unit: 'gigabyte', maximumFractionDigits: 0 }}
        labels={{ total: 'Used' }}
        segments={[
          { id: 'photos', label: 'Photos', value: 42 },
          { id: 'videos', label: 'Videos', value: 28 },
          { id: 'documents', label: 'Documents', value: 11 },
        ]}
      />
      <DonutChart
        aria-label="Tasks by status"
        size="lg"
        thickness={10}
        segments={[
          { id: 'done', label: 'Done', value: 48, color: 'success' },
          { id: 'active', label: 'In progress', value: 19, color: 'info' },
          { id: 'late', label: 'Overdue', value: 3, color: 'error' },
        ]}
      />
    </div>
  );
}
