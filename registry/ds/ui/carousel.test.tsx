import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { Carousel, type CarouselProps } from '@/registry/ds/ui/carousel';

const still = { provider: { motion: 'disabled' as const } };

function Strip(props: Partial<CarouselProps>) {
  return (
    <div style={{ width: 400 }}>
      <Carousel aria-label="Featured" gap={0} slideClassName="basis-1/2" {...props}>
        {['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((name) => (
          <div key={name} className="h-20 bg-surface-raised p-4 text-on-surface">
            {name}
          </div>
        ))}
      </Carousel>
    </div>
  );
}

const viewport = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="carousel-viewport"]')!;

describe('Carousel', () => {
  it('pages with the buttons and indicators and disables them at the ends', async () => {
    const onPageChange = vi.fn();
    const screen = await renderWithDS(<Strip onPageChange={onPageChange} />, still);
    const previous = screen.getByRole('button', { name: 'Previous' });
    const next = screen.getByRole('button', { name: 'Next' });
    await expect
      .element(screen.getByRole('button', { name: 'Page 1 of 3' }))
      .toHaveAttribute('aria-current', 'true');
    await expect.element(previous).toBeDisabled();
    await next.click();
    await expect.poll(() => viewport(screen.container).scrollLeft).toBe(400);
    await expect
      .element(screen.getByRole('button', { name: 'Page 2 of 3' }))
      .toHaveAttribute('aria-current', 'true');
    await expect.element(previous).toBeEnabled();
    await screen.getByRole('button', { name: 'Page 3 of 3' }).click();
    await expect.poll(() => viewport(screen.container).scrollLeft).toBe(800);
    await expect.element(next).toBeDisabled();
    await previous.click();
    await expect.poll(() => viewport(screen.container).scrollLeft).toBe(400);
    await expect.poll(() => onPageChange.mock.calls).toEqual([[1], [2], [1]]);
  });

  it('labels every slide by position and hides the footer when everything fits', async () => {
    const screen = await renderWithDS(<Strip slideClassName="basis-1/6" />, still);
    await expect
      .element(screen.getByRole('group', { name: '3 of 6' }))
      .toHaveAttribute('aria-roledescription', 'slide');
    await expect
      .element(screen.getByRole('region', { name: 'Featured' }))
      .toHaveAttribute('aria-roledescription', 'carousel');
    await expect.poll(() => viewport(screen.container).scrollWidth).toBe(400);
    expect(screen.container.querySelector('[data-slot="carousel-footer"]')).toBeNull();
  });

  it('scrolls toward the end edge in RTL and is accessible in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(<Strip labels={{ next: 'Forward' }} />, {
        ...options,
        ...still,
      });
      await screen.getByRole('button', { name: 'Forward' }).click();
      await expect
        .poll(() => viewport(screen.container).scrollLeft)
        .toBe(options.locale === 'ar' ? -400 : 400);
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
