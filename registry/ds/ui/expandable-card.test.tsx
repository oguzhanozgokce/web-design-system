import { useState } from 'react';
import { page, userEvent } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { Button } from '@/registry/ds/ui/button';
import { ExpandableCard, type ExpandableCardProps } from '@/registry/ds/ui/expandable-card';

const desktop = { width: 1100, height: 900 };
const phone = { width: 375, height: 812 };

function Card(props: Partial<ExpandableCardProps>) {
  return (
    <ExpandableCard
      title="Coastal notes"
      description="A study of changing tides."
      eyebrow="Collection 01"
      className="w-72"
      media={
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="size-full bg-neutral-soft text-on-surface"
        >
          <path d="M0 150 Q60 60 120 130 T200 80 V200 H0Z" fill="currentColor" />
        </svg>
      }
      {...props}
    >
      {props.children ?? (({ close }) => <Button onPress={close}>Back to collection</Button>)}
    </ExpandableCard>
  );
}

function surface() {
  return document.querySelector<HTMLElement>('[data-slot="expandable-card-surface"]');
}

afterEach(async () => {
  document.documentElement.classList.remove('dark');
  await page.viewport(desktop.width, desktop.height);
});

describe('ExpandableCard', () => {
  it('opens the chosen card, keeps its footprint and closes from detail content', async () => {
    const onOpenChange = vi.fn();
    const screen = await renderWithDS(
      <div className="flex gap-4 p-4">
        <Card onOpenChange={onOpenChange} />
        <Card title="Forest notes" />
      </div>,
      { provider: { motion: 'disabled' } },
    );
    const trigger = screen.getByRole('button', { name: /Coastal notes/ });
    const element = trigger.element();
    const before = element.getBoundingClientRect().toJSON();
    expect(element.querySelector('button, a, input')).toBeNull();

    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Coastal notes' });
    await expect.element(dialog).toHaveAccessibleDescription('A study of changing tides.');
    expect(element.getBoundingClientRect().toJSON()).toEqual(before);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);

    await dialog.getByRole('button', { name: 'Back to collection' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('honours controlled changes and does not open when the parent declines', async () => {
    const onOpenChange = vi.fn();
    const screen = await renderWithDS(<Card isOpen={false} onOpenChange={onOpenChange} />);
    await screen.getByRole('button', { name: /Coastal notes/ }).click();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await screen.unmount();

    function Controlled() {
      const [isOpen, setOpen] = useState(false);
      return (
        <>
          <Button onPress={() => setOpen(true)}>Open details</Button>
          <Card isOpen={isOpen} onOpenChange={setOpen} />
        </>
      );
    }

    const controlled = await renderWithDS(<Controlled />, { provider: { motion: 'disabled' } });
    await controlled.getByRole('button', { name: 'Open details', exact: true }).click();
    await expect.element(page.getByRole('dialog', { name: 'Coastal notes' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns the shared surface to its card after scrolling the detail and can reopen', async () => {
    await page.viewport(desktop.width, desktop.height);
    const screen = await renderWithDS(
      <div className="p-8">
        <Card>
          <div className="space-y-6">
            {Array.from({ length: 20 }, (_, index) => (
              <p key={index}>A closer look at place {index + 1}.</p>
            ))}
          </div>
        </Card>
      </div>,
    );
    const trigger = screen.getByRole('button', { name: /Coastal notes/ });
    const source = trigger.element().getBoundingClientRect().toJSON();
    await trigger.click();
    await expect.element(page.getByRole('dialog', { name: 'Coastal notes' })).toBeVisible();
    await expect.poll(() => surface()?.getBoundingClientRect().width).toBe(672);
    const scroller = document.querySelector<HTMLElement>('[data-slot="expandable-card-scroll"]')!;
    scroller.scrollTop = 250;
    expect(scroller.scrollTop).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Close details' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    expect(trigger.element().getBoundingClientRect().toJSON()).toEqual(source);

    await trigger.click();
    await expect.poll(() => surface()?.getBoundingClientRect().width).toBe(672);
    expect(
      document.querySelector<HTMLElement>('[data-slot="expandable-card-scroll"]')!.scrollTop,
    ).toBe(0);
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('fills a phone viewport and keeps close visible while long content scrolls', async () => {
    await page.viewport(phone.width, phone.height);
    await renderWithDS(
      <Card defaultOpen>
        <div className="h-300">Long detail content</div>
      </Card>,
      { provider: { motion: 'disabled' } },
    );
    await expect.element(page.getByRole('dialog')).toBeVisible();
    const box = surface()!.getBoundingClientRect();
    expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, phone.width, phone.height]);
    const scroller = document.querySelector<HTMLElement>('[data-slot="expandable-card-scroll"]')!;
    scroller.scrollTop = scroller.scrollHeight;
    const close = page.getByRole('button', { name: 'Close details' });
    expect(close.element().getBoundingClientRect().bottom).toBeLessThan(80);
    await page.viewport(desktop.width, desktop.height);
    await expect.poll(() => surface()?.getBoundingClientRect().width).toBe(672);
    await close.click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('can reverse a closing transition without leaving a stale overlay or focus trap', async () => {
    const screen = await renderWithDS(<Card isOpen />);
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await screen.rerender(<Card isOpen={false} />);
    await screen.rerender(<Card isOpen />);
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await expect.poll(() => surface()?.getBoundingClientRect().width).toBe(672);
    expect(document.querySelectorAll('[data-slot="expandable-card-overlay"]')).toHaveLength(1);
    await screen.rerender(<Card isOpen={false} />);
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.poll(() => document.querySelector('[inert]')).toBeNull();
    const trigger = screen.getByRole('button', { name: /Coastal notes/ });
    trigger.element().focus();
    await expect.element(trigger).toHaveFocus();
  });

  it('keeps the heading unscaled during the card-to-dialog transition', async () => {
    await page.viewport(desktop.width, desktop.height);
    const screen = await renderWithDS(<Card />);
    await screen.getByRole('button', { name: /Coastal notes/ }).click();
    const samples: { width: number; scale: number }[] = [];
    for (let frame = 0; frame < 12; frame++) {
      await new Promise(requestAnimationFrame);
      const heading = document.querySelector<HTMLElement>(
        '[data-slot="expandable-card-dialog"] [data-slot="expandable-card-title"]',
      )!;
      samples.push({
        width: surface()!.getBoundingClientRect().width,
        scale: heading.getBoundingClientRect().height / heading.offsetHeight,
      });
    }
    expect(samples.some(({ width }) => width > 300 && width < 660)).toBe(true);
    for (const { scale } of samples) expect(scale).toBeCloseTo(1, 1);
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('wires disabled triggers, provider labels and local label overrides', async () => {
    const screen = await renderWithDS(
      <>
        <Card isDisabled title="Unavailable notes" />
        <Card labels={{ expand: 'Read the story', close: 'Back to stories' }} />
        <Card title="Forest notes" />
      </>,
      {
        provider: {
          motion: 'disabled',
          labels: { expandableCard: { expand: 'Explore', close: 'Dismiss story' } },
        },
      },
    );
    await expect.element(screen.getByRole('button', { name: /Unavailable notes/ })).toBeDisabled();
    await expect.element(screen.getByText('Read the story', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: /Coastal notes/ }).click();
    await page.getByRole('button', { name: 'Back to stories' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await screen.getByRole('button', { name: /Forest notes/ }).click();
    await page.getByRole('button', { name: 'Dismiss story' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['reduced', 'disabled'] as const)(
    'removes spatial effects with %s motion',
    async (motion) => {
      const screen = await renderWithDS(<Card />, { provider: { motion } });
      const trigger = screen.getByRole('button', { name: /Coastal notes/ });
      await trigger.hover();
      expect(screen.container.querySelector('[data-slot="expandable-card-spotlight"]')).toBeNull();
      expect(
        getComputedStyle(screen.container.querySelector('[data-slot="expandable-card-image"]')!)
          .transform,
      ).toBe('none');
      await trigger.click();
      await expect.element(page.getByRole('dialog')).toBeVisible();
      expect(getComputedStyle(surface()!).transform).toBe('none');
      expect(
        getComputedStyle(document.querySelector('[data-slot="expandable-card-content"]')!)
          .transform,
      ).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
      await page.getByRole('button', { name: 'Close details' }).click();
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    },
  );

  it('has accessible detail content and portal direction in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      document.documentElement.classList.toggle('dark', 'dark' in options);
      const screen = await renderWithDS(<Card />, {
        ...options,
        provider: { motion: 'disabled' },
      });
      await expectNoA11yViolations(screen.container);
      await screen.getByRole('button', { name: /Coastal notes/ }).click();
      const dialog = page.getByRole('dialog', { name: 'Coastal notes' });
      await expect.element(dialog).toBeVisible();
      const overlay = document.querySelector('[data-slot="expandable-card-overlay"]');
      expect(overlay).toHaveAttribute('dir', 'locale' in options ? 'rtl' : 'ltr');
      await expectNoA11yViolations(document.body);
      await page.getByRole('button', { name: 'Close details' }).click();
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
      await screen.unmount();
    }
  });
});
