'use client';

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button as AriaButton, useLocale } from 'react-aria-components';
import type { LabelTemplate } from '@/registry/ds/lib/labels';
import { tv } from '@/registry/ds/lib/utils';
import { useIcons, useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';
import { IconButton } from '@/registry/ds/ui/icon-button';

export interface CarouselLabels {
  carousel: string;
  slide: string;
  slidePosition: LabelTemplate<{ index: string; count: string }>;
  previous: string;
  next: string;
  pages: string;
  page: LabelTemplate<{ page: string; count: string }>;
}

export const defaultCarouselLabels: CarouselLabels = {
  carousel: 'carousel',
  slide: 'slide',
  slidePosition: '{index} of {count}',
  previous: 'Previous',
  next: 'Next',
  pages: 'Pages',
  page: 'Page {page} of {count}',
};

export const carouselStyles = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-3',
    viewport: [
      'focus-ring flex min-w-0 snap-x snap-mandatory gap-(--ds-carousel-gap) overflow-x-auto overscroll-x-contain rounded-container',
      '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    ],
    slide: 'min-w-0 shrink-0 snap-start',
    footer: 'flex items-center justify-between gap-3',
    indicators: 'flex items-center',
    indicator: [
      'focus-ring no-tap-highlight grid size-6 cursor-pointer place-items-center rounded-full',
      'after:size-1.5 after:rounded-full after:bg-outline-variant after:transition-[width,background-color] after:duration-150 after:ease-out',
      'data-[hovered]:after:bg-on-surface-variant aria-[current=true]:after:w-4 aria-[current=true]:after:bg-on-surface',
      'motion-reduce:after:transition-none',
    ],
    controls: 'ms-auto flex items-center gap-1',
  },
});

interface ScrollState {
  page: number;
  pages: number;
  atStart: boolean;
  atEnd: boolean;
}

const initialScroll: ScrollState = { page: 0, pages: 1, atStart: true, atEnd: true };

export interface CarouselProps extends Omit<ComponentProps<'section'>, 'children'> {
  children: ReactNode;
  gap?: number;
  slideClassName?: string;
  showControls?: boolean;
  showIndicators?: boolean;
  onPageChange?: (page: number) => void;
  labels?: Partial<CarouselLabels>;
}

export function Carousel({
  children,
  gap = 16,
  slideClassName = 'basis-full',
  showControls = true,
  showIndicators = true,
  onPageChange,
  labels,
  className,
  style,
  ...props
}: CarouselProps) {
  const t = useLabels('carousel', defaultCarouselLabels, labels);
  const icons = useIcons();
  const { locale, direction } = useLocale();
  const { spatialEnabled } = useMotionPreference();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState(initialScroll);
  const slides = Children.toArray(children);
  const styles = carouselStyles();
  const sign = direction === 'rtl' ? -1 : 1;
  const number = new Intl.NumberFormat(locale);

  const measure = useCallback(() => {
    const node = viewportRef.current;
    if (!node || node.clientWidth === 0) return;
    const max = Math.max(0, node.scrollWidth - node.clientWidth);
    const position = Math.min(max, Math.abs(node.scrollLeft));
    const pages = Math.max(1, Math.ceil(max / node.clientWidth - 0.01) + 1);
    const next: ScrollState = {
      page:
        position >= max - 1
          ? pages - 1
          : Math.min(pages - 1, Math.round(position / node.clientWidth)),
      pages,
      atStart: position <= 1,
      atEnd: position >= max - 1,
    };
    setScroll((current) =>
      current.page === next.page &&
      current.pages === next.pages &&
      current.atStart === next.atStart &&
      current.atEnd === next.atEnd
        ? current
        : next,
    );
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    schedule();
    node.addEventListener('scroll', schedule, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener('scroll', schedule);
      observer?.disconnect();
    };
  }, [measure, slides.length]);

  const lastPage = useRef(0);
  useEffect(() => {
    if (lastPage.current === scroll.page) return;
    lastPage.current = scroll.page;
    onPageChange?.(scroll.page);
  }, [scroll.page, onPageChange]);

  function goTo(page: number) {
    const node = viewportRef.current;
    if (!node) return;
    const max = Math.max(0, node.scrollWidth - node.clientWidth);
    const target = Math.min(max, Math.max(0, page) * node.clientWidth);
    node.scrollTo({ left: sign * target, behavior: spatialEnabled ? 'smooth' : 'auto' });
  }

  const hasPages = scroll.pages > 1;

  return (
    <section
      {...props}
      aria-roledescription={t.carousel}
      data-slot="carousel"
      className={styles.root({ className })}
      style={{ '--ds-carousel-gap': `${gap}px`, ...style } as CSSProperties}
    >
      <div
        ref={viewportRef}
        data-slot="carousel-viewport"
        tabIndex={0}
        className={styles.viewport()}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription={t.slide}
            aria-label={t.format('slidePosition', {
              index: number.format(index + 1),
              count: number.format(slides.length),
            })}
            data-slot="carousel-slide"
            className={styles.slide({ className: slideClassName })}
          >
            {slide}
          </div>
        ))}
      </div>
      {hasPages && (showControls || showIndicators) ? (
        <div data-slot="carousel-footer" className={styles.footer()}>
          {showIndicators ? (
            <div role="group" aria-label={t.pages} className={styles.indicators()}>
              {Array.from({ length: scroll.pages }, (_, page) => (
                <AriaButton
                  key={page}
                  data-slot="carousel-indicator"
                  aria-label={t.format('page', {
                    page: number.format(page + 1),
                    count: number.format(scroll.pages),
                  })}
                  aria-current={page === scroll.page ? 'true' : undefined}
                  onPress={() => goTo(page)}
                  className={styles.indicator()}
                />
              ))}
            </div>
          ) : null}
          {showControls ? (
            <div className={styles.controls()}>
              <IconButton
                aria-label={t.previous}
                variant="outline"
                size="sm"
                isDisabled={scroll.atStart}
                onPress={() => goTo(scroll.page - 1)}
                icon={<icons.chevronLeft className="rtl:-scale-x-100" />}
              />
              <IconButton
                aria-label={t.next}
                variant="outline"
                size="sm"
                isDisabled={scroll.atEnd}
                onPress={() => goTo(scroll.page + 1)}
                icon={<icons.chevronRight className="rtl:-scale-x-100" />}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
