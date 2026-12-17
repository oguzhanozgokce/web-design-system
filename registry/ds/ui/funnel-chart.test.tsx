import { page, userEvent } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { ChartCard } from '@/registry/ds/ui/chart-card';
import { FunnelChart } from '@/registry/ds/ui/funnel-chart';

const stages = [
  { id: 'installed', label: 'Installed', value: 100 },
  { id: 'signed-in', label: 'Signed in', value: 70 },
  { id: 'active', label: 'First action', value: 35 },
];

describe('FunnelChart', () => {
  it('uses the card title for its data and follows the host table toggle', async () => {
    const screen = await renderWithDS(
      <ChartCard title="Activation" showTableToggle>
        <FunnelChart stages={stages} />
      </ChartCard>,
    );
    const table = screen.getByRole('table', { name: 'Activation' });
    await expect.element(table).toBeInTheDocument();
    await screen.getByRole('button', { name: 'Show as table' }).click();
    await expect.element(table).toBeVisible();
    await expect
      .element(screen.getByRole('row', { name: 'First action 35 50% 35%' }))
      .toBeVisible();
    expect(screen.container.querySelector('svg[data-slot="funnel-flow"]')).toBeNull();
  });

  it('formats counts and rates with the provider locale and accepts local labels', async () => {
    const screen = await renderWithDS(
      <FunnelChart
        stages={[
          { id: 'first', label: 'Started', value: 1234 },
          { id: 'last', label: 'Finished', value: 617 },
        ]}
        view="table"
        labels={{ previous: 'Step conversion' }}
      />,
      { locale: 'de-DE', provider: { labels: { funnelChart: { count: 'People' } } } },
    );
    await expect.element(screen.getByRole('columnheader', { name: 'People' })).toBeVisible();
    await expect
      .element(screen.getByRole('columnheader', { name: 'Step conversion' }))
      .toBeVisible();
    await expect.element(screen.getByRole('cell', { name: '1.234', exact: true })).toBeVisible();
    await expect.element(screen.getByRole('row', { name: /Finished 617 50.*50/ })).toBeVisible();
  });

  it('emphasises the hovered stage, dims the others and restores them on leave', async () => {
    const changes: (number | null)[] = [];
    const screen = await renderWithDS(
      <div style={{ width: 600 }}>
        <FunnelChart
          aria-label="Activation"
          stages={stages}
          onActiveIndexChange={(index) => changes.push(index)}
        />
      </div>,
      { provider: { motion: 'disabled' } },
    );
    const flow = screen.container.querySelector<HTMLElement>('[data-slot="funnel-flow"]')!;
    const segments = [...screen.container.querySelectorAll('[data-slot="funnel-segment"]')];
    const labels = [...screen.container.querySelectorAll('[data-slot="funnel-stage"]')];
    const box = flow.getBoundingClientRect();
    await page.elementLocator(flow).hover({ position: { x: box.width * 0.5, y: box.height / 2 } });
    await expect
      .poll(() => segments.map((segment) => getComputedStyle(segment).opacity))
      .toEqual(['0.38', '1', '0.38']);
    expect(labels.map((label) => label.hasAttribute('data-active'))).toEqual([false, true, false]);
    await userEvent.unhover(flow);
    await expect
      .poll(() => segments.map((segment) => getComputedStyle(segment).opacity))
      .toEqual(['1', '1', '1']);
    expect(changes).toEqual([1, null]);
  });

  it('moves between stages with the keyboard, announces each one and mirrors in RTL', async () => {
    const screen = await renderWithDS(<FunnelChart aria-label="Activation" stages={stages} />);
    const live = () => screen.container.querySelector('[data-slot="chart-live"]')!.textContent;
    const active = () =>
      [...screen.container.querySelectorAll('[data-slot="funnel-segment"]')].findIndex((segment) =>
        segment.hasAttribute('data-active'),
      );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.poll(live).toBe('Signed in: 70, Of previous step: 70%, Of first step: 70%');
    await userEvent.keyboard('{End}{ArrowRight}');
    await expect.poll(active).toBe(2);
    await userEvent.keyboard('{Home}');
    await expect.poll(live).toBe('Installed: 100, Of first step: 100%');
    await userEvent.keyboard('{Escape}');
    await expect.poll(active).toBe(-1);
    expect(live()).toBe('');
    await screen.unmount();

    const rtl = await renderWithDS(<FunnelChart aria-label="Activation" stages={stages} />, {
      locale: 'ar',
    });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect
      .poll(() =>
        [...rtl.container.querySelectorAll('[data-slot="funnel-segment"]')].findIndex((segment) =>
          segment.hasAttribute('data-active'),
        ),
      )
      .toBe(1);
  });

  it('calls onAction for a pressed stage or Enter on the active one', async () => {
    const onAction = vi.fn();
    const screen = await renderWithDS(
      <div style={{ width: 600 }}>
        <FunnelChart aria-label="Activation" stages={stages} onAction={onAction} />
      </div>,
    );
    const flow = screen.container.querySelector<HTMLElement>('[data-slot="funnel-flow"]')!;
    const box = flow.getBoundingClientRect();
    await page.elementLocator(flow).click({ position: { x: box.width * 0.9, y: box.height / 2 } });
    expect(onAction).toHaveBeenLastCalledWith({
      index: 2,
      stage: stages[2],
      value: 35,
      previousRate: 0.5,
      firstRate: 0.35,
    });
    await userEvent.keyboard('{Home}{Enter}');
    expect(onAction).toHaveBeenLastCalledWith(
      expect.objectContaining({ index: 0, stage: stages[0] }),
    );
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it('is accessible in chart and table views across light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(
        <div style={{ width: 280 }}>
          <FunnelChart aria-label="Activation" stages={stages} />
          <FunnelChart aria-label="Activation data" stages={stages} view="table" />
        </div>,
        options,
      );
      const scroller = screen.container.querySelector('[role="region"]')!;
      expect(scroller.getBoundingClientRect().width).toBeLessThanOrEqual(280);
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
