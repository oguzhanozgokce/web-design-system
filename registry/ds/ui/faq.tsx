'use client';

import { use, useId, useMemo, type ComponentProps, type ReactNode } from 'react';
import { LayoutGroup, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { DisclosureGroupStateContext, useLocale, type Key } from 'react-aria-components';
import { fluidTween, motionDurations, spatialSpring } from '@/registry/ds/lib/motion';
import { tv } from '@/registry/ds/lib/utils';
import {
  Accordion,
  Disclosure,
  DisclosurePanel,
  DisclosureTrigger,
  type AccordionProps,
} from '@/registry/ds/ui/disclosure';
import { useIcons, useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';

export interface FaqItem {
  id: Key;
  question: string;
  answer: ReactNode;
  isDisabled?: boolean;
}

export type FaqLayout = 'split' | 'centered';

export interface FaqLabels {
  eyebrow: string;
  title: string;
}

export const defaultFaqLabels: FaqLabels = {
  eyebrow: 'FAQ',
  title: 'Frequently asked questions',
};

export const faqStyles = tv({
  slots: {
    root: 'w-full min-w-0 text-on-surface',
    layout: 'gap-8',
    header: 'flex min-w-0 flex-col items-start gap-4',
    eyebrow: 'inline-flex items-center gap-2 text-xs font-medium text-on-surface-variant',
    eyebrowMark: 'size-1.5 rounded-full bg-outline',
    title:
      'max-w-[14ch] text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-on-surface',
    description: 'max-w-sm text-sm leading-relaxed text-pretty text-on-surface-variant',
    list: 'flex min-w-0 flex-col gap-3',
    item: [
      'group/faq-item isolate rounded-container border border-outline-subtle bg-surface-raised last:border-b',
      'transition-[border-color,box-shadow] duration-250 ease-fluid data-[expanded]:border-outline-variant data-[expanded]:shadow-sm',
    ],
    trigger:
      'gap-4 rounded-container px-5 py-5 text-base data-[hovered]:bg-neutral-soft/60 aria-expanded:bg-transparent',
    question: 'flex min-w-0 items-start gap-4 text-base font-medium leading-relaxed',
    number:
      'mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-xs font-medium text-on-surface-variant tabular-nums group-data-[expanded]/faq-item:bg-primary-soft group-data-[expanded]/faq-item:text-on-primary-soft',
    toggle:
      'relative grid size-7 place-items-center rounded-full bg-neutral-soft text-on-surface-variant group-data-[expanded]/faq-item:bg-inverse-surface group-data-[expanded]/faq-item:text-inverse-on-surface',
    toggleLine: 'absolute inset-0 grid place-items-center [&>svg]:size-4',
    answer: 'space-y-3 ps-16 pe-6 pb-6 text-sm leading-relaxed text-on-surface-variant',
    rail: 'pointer-events-none absolute inset-s-0 top-5 bottom-5 w-0.5 rounded-full bg-primary forced-colors:bg-[Highlight]',
    footer:
      'mt-5 flex flex-wrap items-center justify-between gap-4 rounded-container border border-dashed border-outline-variant px-5 py-4 text-sm text-on-surface-variant',
    artwork:
      'relative isolate hidden h-60 w-60 max-w-full place-items-center self-center [perspective:800px] lg:grid',
    artworkOrbit: 'absolute size-56 rounded-full border border-dashed border-outline-variant',
    artworkStage: 'relative size-40 [transform-style:preserve-3d]',
    artworkBack:
      'absolute inset-0 rounded-container border border-outline-subtle bg-neutral-soft shadow-xs',
    artworkCard:
      'absolute inset-0 flex flex-col justify-between overflow-hidden rounded-container border border-outline-subtle bg-linear-to-br from-surface-raised to-surface-container-lowest p-4 shadow-md [transform:translateZ(24px)]',
    artworkGlyph:
      'self-center text-[6rem] leading-none font-semibold tracking-tight text-on-surface',
    artworkCount: 'self-end text-xs font-medium text-on-surface-variant tabular-nums',
    artworkSpark: 'absolute size-2 rounded-full bg-on-surface/30',
  },
  variants: {
    layout: {
      split: {
        layout: 'grid items-start lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:gap-12',
        header: 'lg:sticky lg:top-8',
      },
      centered: {
        layout: 'mx-auto max-w-2xl',
        header: 'items-center text-center',
        title: 'max-w-[20ch]',
        description: 'max-w-lg',
        artwork: 'hidden',
      },
    },
    motion: {
      spatial: {},
      reduced: {},
      disabled: { item: 'transition-none' },
    },
  },
  defaultVariants: { layout: 'split', motion: 'spatial' },
});

export interface FaqProps
  extends
    Omit<ComponentProps<'section'>, 'title' | 'children'>,
    Pick<
      AccordionProps,
      | 'expandedKeys'
      | 'defaultExpandedKeys'
      | 'onExpandedChange'
      | 'allowsMultipleExpanded'
      | 'isDisabled'
    > {
  items: readonly FaqItem[];
  title?: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  illustration?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  layout?: FaqLayout;
  labels?: Partial<FaqLabels>;
}

function FaqArtwork({
  items,
  format,
}: {
  items: readonly FaqItem[];
  format: (value: number) => string;
}) {
  const state = use(DisclosureGroupStateContext);
  const { spatialEnabled, profile } = useMotionPreference();
  const styles = faqStyles();
  const active = items.findIndex((item) => state?.expandedKeys.values().next().value === item.id);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [12, -12]),
    spatialSpring('fast', profile),
  );
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-12, 12]),
    spatialSpring('fast', profile),
  );
  const transition = fluidTween(spatialEnabled ? motionDurations.slow : 0);

  return (
    <div
      aria-hidden="true"
      data-slot="faq-artwork"
      className={styles.artwork()}
      onPointerMove={(event) => {
        if (!spatialEnabled || event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        pointerX.set((event.clientX - box.left) / box.width - 0.5);
        pointerY.set((event.clientY - box.top) / box.height - 0.5);
      }}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
    >
      <motion.span
        className={styles.artworkOrbit()}
        animate={{ rotate: spatialEnabled ? active * 15 : 0 }}
        transition={transition}
      />
      <motion.div
        className={styles.artworkStage()}
        style={{ rotateX: spatialEnabled ? rotateX : 0, rotateY: spatialEnabled ? rotateY : 0 }}
      >
        <motion.span
          className={styles.artworkBack()}
          animate={{
            rotate: spatialEnabled ? -16 - Math.max(active, 0) * 2 : -12,
            x: spatialEnabled && active >= 0 ? -10 : -4,
            y: 8,
          }}
          transition={transition}
        />
        <motion.span
          className={styles.artworkBack()}
          animate={{
            rotate: spatialEnabled ? 13 + Math.max(active, 0) * 2 : 10,
            x: spatialEnabled && active >= 0 ? 10 : 4,
            y: 3,
          }}
          transition={transition}
        />
        <motion.div
          className={styles.artworkCard()}
          animate={{
            rotate: spatialEnabled && active >= 0 ? -5 : 0,
            y: spatialEnabled && active >= 0 ? -4 : 0,
          }}
          transition={transition}
        >
          <span className="h-1 w-6 rounded-full bg-outline-subtle" />
          <span className={styles.artworkGlyph()}>?</span>
          <span data-slot="faq-artwork-count" className={styles.artworkCount()}>
            {format(Math.max(0, active + 1))} / {format(items.length)}
          </span>
        </motion.div>
      </motion.div>
      <motion.span
        className={styles.artworkSpark({ className: 'inset-s-5 top-12' })}
        animate={{ y: spatialEnabled && active >= 0 ? -6 : 0 }}
        transition={transition}
      />
      <motion.span
        className={styles.artworkSpark({
          className: 'inset-e-4 bottom-12 size-1.5 bg-outline-variant',
        })}
        animate={{ y: spatialEnabled && active >= 0 ? 6 : 0 }}
        transition={transition}
      />
    </div>
  );
}

function FaqQuestion({
  item,
  number,
  level,
  railId,
}: {
  item: FaqItem;
  number: string;
  level: 2 | 3 | 4 | 5 | 6;
  railId: string;
}) {
  const { spatialEnabled, effectsEnabled } = useMotionPreference();
  const state = use(DisclosureGroupStateContext);
  const icons = useIcons();
  const styles = faqStyles({
    motion: spatialEnabled ? 'spatial' : effectsEnabled ? 'reduced' : 'disabled',
  });
  const firstExpanded = state?.expandedKeys.values().next().value;

  return (
    <Disclosure
      id={item.id}
      isDisabled={item.isDisabled}
      variant="plain"
      data-faq-item=""
      className={styles.item()}
    >
      {({ isExpanded }) => (
        <>
          {isExpanded && firstExpanded === item.id ? (
            <motion.span
              aria-hidden="true"
              data-slot="faq-rail"
              layoutId={spatialEnabled ? railId : undefined}
              className={styles.rail()}
              transition={fluidTween(motionDurations.slow)}
            />
          ) : null}
          <DisclosureTrigger
            level={level}
            className={styles.trigger()}
            indicator={
              <span data-slot="faq-toggle" className={styles.toggle()}>
                <span className={styles.toggleLine()}>
                  <icons.remove />
                </span>
                <motion.span
                  className={styles.toggleLine()}
                  initial={false}
                  animate={{ rotate: 90, scaleX: isExpanded ? 0 : 1 }}
                  transition={fluidTween(spatialEnabled ? motionDurations.medium : 0)}
                >
                  <icons.remove />
                </motion.span>
              </span>
            }
          >
            <span className={styles.question()}>
              <span aria-hidden="true" data-slot="faq-number" className={styles.number()}>
                {number}
              </span>
              <span>{item.question}</span>
            </span>
          </DisclosureTrigger>
          <DisclosurePanel className={styles.answer()}>
            <div data-slot="faq-answer">{item.answer}</div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}

export function Faq({
  items,
  title,
  eyebrow,
  description,
  footer,
  illustration,
  headingLevel = 2,
  layout = 'split',
  labels,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  allowsMultipleExpanded = false,
  isDisabled,
  className,
  ...props
}: FaqProps) {
  const id = useId();
  const { locale } = useLocale();
  const t = useLabels('faq', defaultFaqLabels, labels);
  const { spatialEnabled, effectsEnabled } = useMotionPreference();
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }),
    [locale],
  );
  const styles = faqStyles({
    layout,
    motion: spatialEnabled ? 'spatial' : effectsEnabled ? 'reduced' : 'disabled',
  });
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5';

  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      data-slot="faq"
      data-layout={layout}
      className={styles.root({ className })}
    >
      <LayoutGroup id={id}>
        <Accordion
          variant="plain"
          size="lg"
          expandedKeys={expandedKeys}
          defaultExpandedKeys={defaultExpandedKeys}
          onExpandedChange={onExpandedChange}
          allowsMultipleExpanded={allowsMultipleExpanded}
          isDisabled={isDisabled}
          className={styles.layout()}
        >
          <header data-slot="faq-header" className={styles.header()}>
            <div data-slot="faq-eyebrow" className={styles.eyebrow()}>
              <span aria-hidden="true" className={styles.eyebrowMark()} />
              {eyebrow ?? t.eyebrow}
            </div>
            <Heading id={`${id}-title`} data-slot="faq-title" className={styles.title()}>
              {title ?? t.title}
            </Heading>
            {description != null ? (
              <div data-slot="faq-description" className={styles.description()}>
                {description}
              </div>
            ) : null}
            {layout === 'split' ? (
              illustration === undefined ? (
                <FaqArtwork items={items} format={formatter.format} />
              ) : (
                <div aria-hidden="true">{illustration}</div>
              )
            ) : null}
          </header>
          <div className="min-w-0">
            <div data-slot="faq-list" className={styles.list()}>
              {items.map((item, index) => (
                <FaqQuestion
                  key={item.id}
                  item={item}
                  number={formatter.format(index + 1)}
                  level={(headingLevel + 1) as 2 | 3 | 4 | 5 | 6}
                  railId={`${id}-rail`}
                />
              ))}
            </div>
            {footer != null ? (
              <div data-slot="faq-footer" className={styles.footer()}>
                {footer}
              </div>
            ) : null}
          </div>
        </Accordion>
      </LayoutGroup>
    </section>
  );
}
