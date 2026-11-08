import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { page } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { Button } from '@/registry/ds/ui/button';
import { Faq, type FaqItem } from '@/registry/ds/ui/faq';

const items: FaqItem[] = [
  {
    id: 'start',
    question: 'How do I get started?',
    answer: 'Create a workspace and invite a teammate.',
  },
  {
    id: 'brand',
    question: 'Can I use my own colours?',
    answer: 'Choose a brand colour in workspace settings.',
  },
  {
    id: 'archive',
    question: 'Can I archive a workspace?',
    answer: 'Archive from workspace settings.',
    isDisabled: true,
  },
];

afterEach(async () => {
  await page.viewport(1100, 900);
});

describe('Faq', () => {
  it('connects stable item IDs, heading levels and the artwork to the selected question', async () => {
    const onExpandedChange = vi.fn();
    const screen = await renderWithDS(
      <Faq
        items={items}
        title="A little clarity"
        headingLevel={3}
        defaultExpandedKeys={['start']}
        onExpandedChange={onExpandedChange}
      />,
      { provider: { motion: 'disabled' } },
    );
    await expect
      .element(screen.getByRole('heading', { name: 'A little clarity', level: 3 }))
      .toBeVisible();
    await expect
      .element(screen.getByRole('heading', { name: 'How do I get started?', level: 4 }))
      .toBeVisible();
    expect(screen.container.querySelector('[data-slot="faq-artwork-count"]')?.textContent).toBe(
      '01 / 03',
    );
    await screen.getByRole('button', { name: 'Can I use my own colours?' }).click();
    expect([...onExpandedChange.mock.lastCall![0]]).toEqual(['brand']);
    expect(screen.container.querySelector('[data-slot="faq-artwork-count"]')?.textContent).toBe(
      '02 / 03',
    );
    await expect.element(screen.getByText(items[0].answer as string)).not.toBeVisible();
    await expect.element(screen.getByText(items[1].answer as string)).toBeVisible();
    await expect
      .element(screen.getByRole('button', { name: 'Can I archive a workspace?' }))
      .toBeDisabled();
  });

  it('keeps answer actions independent and updates measured height when the answer grows', async () => {
    const onPress = vi.fn();
    function Answer() {
      const [expanded, setExpanded] = useState(false);
      return (
        <>
          <Button
            onPress={() => {
              onPress();
              setExpanded(true);
            }}
          >
            Show more detail
          </Button>
          {expanded ? (
            <p className="py-8">
              Workspace owners can invite people and adjust their access at any time.
            </p>
          ) : null}
        </>
      );
    }
    const screen = await renderWithDS(
      <Faq
        items={[{ id: 'access', question: 'Who can invite people?', answer: <Answer /> }]}
        defaultExpandedKeys={['access']}
        illustration={null}
      />,
    );
    const answer = screen.container.querySelector<HTMLElement>('[data-slot="disclosure-panel"]')!;
    const before = answer.getBoundingClientRect().height;
    await screen.getByRole('button', { name: 'Show more detail' }).click();
    expect(onPress).toHaveBeenCalledOnce();
    await expect
      .element(screen.getByRole('button', { name: 'Who can invite people?' }))
      .toHaveAttribute('aria-expanded', 'true');
    await expect.poll(() => answer.getBoundingClientRect().height).toBeGreaterThan(before + 60);
    await expect.element(screen.getByText(/^Workspace owners/)).toBeVisible();
  });

  it('forwards controlled multiple selection and global disabled state', async () => {
    function Controlled() {
      const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(new Set(['start']));
      return (
        <Faq
          layout="centered"
          items={items}
          expandedKeys={expandedKeys}
          onExpandedChange={setExpandedKeys}
          allowsMultipleExpanded
        />
      );
    }
    const screen = await renderWithDS(<Controlled />, { provider: { motion: 'disabled' } });
    await screen.getByRole('button', { name: 'Can I use my own colours?' }).click();
    for (const question of items.slice(0, 2))
      await expect
        .element(screen.getByRole('button', { name: question.question }))
        .toHaveAttribute('aria-expanded', 'true');
    await screen.unmount();
    const disabled = await renderWithDS(<Faq items={items} isDisabled />);
    for (const item of items)
      await expect.element(disabled.getByRole('button', { name: item.question })).toBeDisabled();
  });

  it('takes default wording from local labels and the provider, with content props winning', async () => {
    const screen = await renderWithDS(
      <>
        <Faq items={[]} />
        <Faq items={[]} labels={{ title: 'Local questions' }} />
        <Faq items={[]} title="Your next step" />
      </>,
      { provider: { labels: { faq: { title: 'Common questions', eyebrow: 'Helpful answers' } } } },
    );
    for (const title of ['Common questions', 'Local questions', 'Your next step'])
      await expect.element(screen.getByRole('heading', { name: title, exact: true })).toBeVisible();
    expect(screen.getByText('Helpful answers').elements()).toHaveLength(3);
  });

  it('uses locale-aware numbering and keeps decorative text out of trigger names', async () => {
    const screen = await renderWithDS(<Faq items={items} defaultExpandedKeys={['brand']} />, {
      locale: 'ar-EG',
      provider: { motion: 'disabled' },
    });
    expect(screen.container.querySelector('[data-slot="faq-number"]')?.textContent).toBe('٠١');
    expect(screen.container.querySelector('[data-slot="faq-artwork-count"]')?.textContent).toBe(
      '٠٢ / ٠٣',
    );
    await expect
      .element(screen.getByRole('button', { name: 'Can I use my own colours?', exact: true }))
      .toBeVisible();
  });

  it('stacks on phones without overflow and hides the artwork', async () => {
    await page.viewport(375, 812);
    const screen = await renderWithDS(
      <div className="p-4">
        <Faq items={items} description="Useful answers before your next step." />
      </div>,
    );
    const header = screen.container.querySelector<HTMLElement>('[data-slot="faq-header"]')!;
    const list = screen.container.querySelector<HTMLElement>('[data-slot="faq-list"]')!;
    expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.getBoundingClientRect().bottom,
    );
    expect(screen.container.querySelector('[data-slot="faq-artwork"]')).not.toBeVisible();
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(375);
    await screen.getByRole('button', { name: 'How do I get started?' }).click();
    await expect.element(screen.getByText(items[0].answer as string)).toBeVisible();
  });

  it.each(['reduced', 'disabled'] as const)(
    'removes spatial transitions with %s motion',
    async (motion) => {
      const screen = await renderWithDS(<Faq items={items} />, { provider: { motion } });
      await screen.getByRole('button', { name: 'How do I get started?' }).click();
      const panel = screen.container.querySelector<HTMLElement>('[data-slot="disclosure-panel"]')!;
      expect(getComputedStyle(panel).transitionDuration).toBe('0s');
      expect(
        getComputedStyle(screen.container.querySelector('[data-slot="faq-rail"]')!).transform,
      ).toBe('none');
      await expect.element(screen.getByText(items[0].answer as string)).toBeVisible();
    },
  );

  it('has no accessibility violations with an open answer in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(
        <Faq
          items={items}
          defaultExpandedKeys={['start']}
          footer={<Button variant="outline">Ask a question</Button>}
        />,
        { ...options, provider: { motion: 'disabled' } },
      );
      await expect.element(screen.getByText(items[0].answer as string)).toBeVisible();
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
