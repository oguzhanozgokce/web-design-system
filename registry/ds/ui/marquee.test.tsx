import { userEvent } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { Marquee, type MarqueeProps } from '@/registry/ds/ui/marquee';

function Strip(props: Partial<MarqueeProps>) {
  return (
    <div style={{ width: 300 }}>
      <Marquee gap={20} {...props}>
        <a href="#reports" style={{ width: 100, flexShrink: 0 }}>
          Reports
        </a>
        <span style={{ width: 100, flexShrink: 0 }}>Files</span>
        <span style={{ width: 100, flexShrink: 0 }}>Goals</span>
      </Marquee>
    </div>
  );
}

const content = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="marquee-content"]')!;

describe('Marquee', () => {
  it('loops one readable copy at a speed derived from its width and hides the repeat', async () => {
    const screen = await renderWithDS(<Strip speed={36} direction="end" />);
    const first = content(screen.container);
    await expect.poll(() => getComputedStyle(first).animationName).toBe('ds-marquee');
    expect(first.getBoundingClientRect().width).toBe(360);
    expect(getComputedStyle(first).animationDuration).toBe('10s');
    expect(getComputedStyle(first).animationDirection).toBe('reverse');
    const repeat = screen.container.querySelector<HTMLElement>('[data-slot="marquee-repeat"]')!;
    expect(repeat.inert).toBe(true);
    await expect.element(screen.getByRole('link', { name: 'Reports' })).toBeInTheDocument();
    expect(screen.getByRole('link').elements()).toHaveLength(1);
  });

  it('pauses from the keyboard control and while a link inside has focus', async () => {
    const onPausedChange = vi.fn();
    const screen = await renderWithDS(<Strip onPausedChange={onPausedChange} />);
    const first = content(screen.container);
    const state = () => getComputedStyle(first).animationPlayState;
    await expect.poll(state).toBe('running');
    await userEvent.tab();
    const control = screen.getByRole('button', { name: 'Pause animation' });
    await expect.element(control).toHaveFocus();
    await expect.poll(() => getComputedStyle(control.element()).opacity).toBe('1');
    await userEvent.keyboard(' ');
    await expect.poll(state).toBe('paused');
    await expect.element(control).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' ');
    await expect.poll(state).toBe('running');
    expect(onPausedChange.mock.calls).toEqual([[true], [false]]);
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Reports' })).toHaveFocus();
    await expect.poll(state).toBe('paused');
  });

  it('becomes one still, scrollable row without a control under reduced motion', async () => {
    const screen = await renderWithDS(<Strip />, { provider: { motion: 'reduced' } });
    const first = content(screen.container);
    expect(getComputedStyle(first).animationName).toBe('none');
    expect(screen.container.querySelector('[data-slot="marquee-repeat"]')).toBeNull();
    expect(screen.container.querySelector('[data-slot="marquee-control"]')).toBeNull();
    const viewport = screen.container.querySelector<HTMLElement>('[data-slot="marquee-viewport"]')!;
    expect(getComputedStyle(viewport).overflowX).toBe('auto');
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth);
  });

  it('mirrors its travel in RTL and is accessible in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(<Strip labels={{ pause: 'Pause the row' }} />, options);
      const root = screen.container.querySelector<HTMLElement>('[data-slot="marquee"]')!;
      expect(getComputedStyle(root).getPropertyValue('--ds-marquee-shift')).toBe(
        options.locale === 'ar' ? '100%' : '-100%',
      );
      await expect
        .element(screen.getByRole('button', { name: 'Pause the row' }))
        .toBeInTheDocument();
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
