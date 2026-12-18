import { page, userEvent } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { ChartCard } from '@/registry/ds/ui/chart-card';
import { DonutChart, type DonutChartProps } from '@/registry/ds/ui/donut-chart';

const segments = [
  { id: 'direct', label: 'Direct', value: 50 },
  { id: 'search', label: 'Search', value: 30 },
  { id: 'social', label: 'Social', value: 20 },
];

const still = { provider: { motion: 'disabled' as const } };

function Traffic(props: Partial<DonutChartProps>) {
  return <DonutChart aria-label="Traffic" segments={segments} {...props} />;
}

const arcs = (container: HTMLElement) => [
  ...container.querySelectorAll<SVGCircleElement>('[data-slot="donut-arc"]'),
];
const center = (container: HTMLElement) => {
  const node = container.querySelector('[data-slot="donut-center"]')!;
  return `${node.querySelector('.sr-only')?.textContent ?? ''} ${node.lastElementChild!.textContent}`;
};

describe('DonutChart', () => {
  it('emphasises the hovered legend row, shows it in the centre and restores the total', async () => {
    const screen = await renderWithDS(<Traffic />, still);
    expect(center(screen.container)).toBe('100 Total');
    const rows = [
      ...screen.container.querySelectorAll<HTMLElement>('[data-slot="donut-legend-item"]'),
    ];
    await page.elementLocator(rows[1]).hover();
    await expect
      .poll(() => arcs(screen.container).map((arc) => getComputedStyle(arc).opacity))
      .toEqual(['0.38', '1', '0.38']);
    expect(center(screen.container)).toBe('30 Search 30%');
    await userEvent.unhover(rows[1]);
    await expect.poll(() => center(screen.container)).toBe('100 Total');
  });

  it('rounds segment ends inside their share, thickens the active one and closes a lone segment', async () => {
    const dash = (arc: SVGCircleElement) => Number(arc.style.strokeDasharray.split(/[ ,]+/)[0]);
    const round = await renderWithDS(<Traffic />);
    const rounded = arcs(round.container);
    await expect
      .poll(() => rounded.map((arc) => arc.getAttribute('stroke-linecap')))
      .toEqual(['round', 'round', 'round']);
    expect(dash(rounded[0])).toBeLessThan(47.5);
    const rows = [
      ...round.container.querySelectorAll<HTMLElement>('[data-slot="donut-legend-item"]'),
    ];
    await page.elementLocator(rows[0]).hover();
    await expect
      .poll(() => rounded.map((arc) => arc.style.strokeWidth))
      .toEqual(['18', '14', '14']);
    await userEvent.unhover(rows[0]);
    await round.unmount();
    const flat = await renderWithDS(<Traffic caps="flat" />, still);
    expect(dash(arcs(flat.container)[0])).toBe(48.5);
    expect(arcs(flat.container)[0].getAttribute('stroke-linecap')).toBe('butt');
    await flat.unmount();
    const lone = await renderWithDS(<Traffic segments={segments.slice(0, 1)} />, still);
    expect(dash(arcs(lone.container)[0])).toBe(100);
    expect(arcs(lone.container)[0].getAttribute('stroke-linecap')).toBe('butt');
  });

  it('moves with the keyboard, announces each segment and calls onAction', async () => {
    const onAction = vi.fn();
    const screen = await renderWithDS(<Traffic onAction={onAction} />, still);
    const live = () => screen.container.querySelector('[data-slot="chart-live"]')!.textContent;
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.poll(live).toBe('Search: 30, 30%');
    await userEvent.keyboard('{End}{Enter}');
    expect(onAction).toHaveBeenLastCalledWith({
      index: 2,
      segment: segments[2],
      value: 20,
      share: 0.2,
    });
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => center(screen.container)).toBe('100 Total');
    expect(live()).toBe('');
  });

  it('follows the card table toggle and formats with the provider locale', async () => {
    const screen = await renderWithDS(
      <ChartCard title="Traffic sources" showTableToggle>
        <DonutChart
          segments={[
            { id: 'a', label: 'Direct', value: 1234.5 },
            { id: 'b', label: 'Search', value: 1234.5 },
          ]}
          labels={{ share: 'Part' }}
        />
      </ChartCard>,
      { locale: 'de-DE', ...still },
    );
    await screen.getByRole('button', { name: 'Show as table' }).click();
    await expect.element(screen.getByRole('table', { name: 'Traffic sources' })).toBeVisible();
    await expect.element(screen.getByRole('columnheader', { name: 'Part' })).toBeVisible();
    await expect.element(screen.getByRole('row', { name: /Total 2\.469 100/ })).toBeVisible();
    expect(screen.container.querySelector('[data-slot="donut-ring"]')).toBeNull();
  });

  it('shows the empty message and is accessible in light, dark and RTL', async () => {
    const empty = await renderWithDS(<Traffic segments={[{ id: 'a', label: 'None', value: 0 }]} />);
    await expect.element(empty.getByText('No data to display')).toBeVisible();
    await empty.unmount();
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(
        <div className="bg-surface-raised p-4">
          <Traffic />
          <Traffic aria-label="Traffic data" view="table" palette="mono" />
        </div>,
        { ...options, ...still },
      );
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
