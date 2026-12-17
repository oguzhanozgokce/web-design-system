import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { StatCard } from '@/registry/ds/ui/stat-card';

describe('StatCard', () => {
  it('names the group, reads the value and tones the change by polarity', async () => {
    const screen = await renderWithDS(
      <div className="grid w-[640px] grid-cols-2 gap-3">
        <StatCard
          label="Revenue"
          value={48250}
          formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
          delta={{ value: 0.124 }}
          caption="vs last month"
          trend={[12, 14, 13, 18, 21, 24]}
        />
        <StatCard
          label="Refunds"
          value={31}
          delta={{ value: 0.08, polarity: 'decrease-is-good' }}
        />
        <StatCard label="Seats" value={12} delta={{ value: 0 }} />
        <StatCard label="Uptime" value={0.999} formatOptions={{ style: 'percent' }} />
      </div>,
      { locale: 'de-DE' },
    );
    const revenue = screen.getByRole('group', { name: 'Revenue' });
    await expect.poll(() => revenue.element().textContent).toContain('48.250');
    expect(revenue.element().textContent).toContain('Up 12,4');
    await expect.element(revenue.getByRole('img', { name: /Revenue trend/ })).toBeInTheDocument();
    const tone = (name: string) =>
      screen
        .getByRole('group', { name })
        .element()
        .querySelector('[data-slot="stat-card-change"] [data-tone]')
        ?.getAttribute('data-tone');
    expect(tone('Revenue')).toBe('success');
    expect(tone('Refunds')).toBe('error');
    expect(tone('Seats')).toBe('neutral');
    expect(screen.getByRole('group', { name: 'Seats' }).element().textContent).toContain(
      'No change',
    );
    expect(
      screen
        .getByRole('group', { name: 'Uptime' })
        .element()
        .querySelector('[data-slot="stat-card-change"]'),
    ).toBeNull();
  });

  it('takes label overrides and is accessible in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(
        <StatCard
          className="w-72"
          label="Visits"
          value={1545}
          delta={{ value: -0.05 }}
          caption="vs last week"
          trend={[9, 8, 8, 7, 6]}
          labels={{ decrease: 'Fell by {value}' }}
        />,
        { ...options, provider: { motion: 'reduced' } },
      );
      await expect
        .poll(() => screen.getByRole('group', { name: 'Visits' }).element().textContent)
        .toContain('Fell by 5');
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
