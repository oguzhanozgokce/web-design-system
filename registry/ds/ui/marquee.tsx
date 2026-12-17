'use client';

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { ToggleButton as AriaToggleButton } from 'react-aria-components';
import { useControllableState } from '@/registry/ds/hooks/use-controllable-state';
import { tv } from '@/registry/ds/lib/utils';
import { useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';

export interface MarqueeLabels {
  pause: string;
}

export const defaultMarqueeLabels: MarqueeLabels = {
  pause: 'Pause animation',
};

const marqueeKeyframes = `@keyframes ds-marquee {
  to {
    translate: var(--ds-marquee-shift) 0;
  }
}`;

function MarqueeKeyframes() {
  return (
    <style href="ds-marquee" precedence="ds">
      {marqueeKeyframes}
    </style>
  );
}

export const marqueeStyles = tv({
  slots: {
    root: 'group/marquee relative min-w-0 [--ds-marquee-shift:-100%] rtl:[--ds-marquee-shift:100%]',
    viewport: 'flex overflow-hidden',
    content:
      'flex min-w-full shrink-0 items-center justify-around gap-(--ds-marquee-gap) pe-(--ds-marquee-gap)',
    control: [
      'focus-ring no-tap-highlight absolute inset-s-2 top-2 z-10 inline-flex h-8 cursor-pointer items-center rounded-control px-3',
      'bg-surface-overlay text-xs font-medium text-on-surface shadow-sm',
      'pointer-events-none opacity-0 data-[focus-visible]:pointer-events-auto data-[focus-visible]:opacity-100',
    ],
  },
  variants: {
    running: {
      true: {
        content: [
          'animate-[ds-marquee_var(--ds-marquee-duration)_linear_infinite] motion-reduce:animate-none',
          'group-active/marquee:[animation-play-state:paused] group-data-[paused]/marquee:[animation-play-state:paused]',
          'group-has-[[data-slot=marquee-content]_:focus-visible]/marquee:[animation-play-state:paused]',
        ],
      },
    },
    still: {
      true: { viewport: 'focus-ring-inset overflow-x-auto' },
    },
    reverse: {
      true: { content: '[animation-direction:reverse]' },
    },
    pauseOnHover: {
      true: { content: 'group-hover/marquee:[animation-play-state:paused]' },
    },
    fade: {
      true: {
        viewport:
          '[mask-image:linear-gradient(to_right,transparent,black_var(--ds-marquee-fade),black_calc(100%-var(--ds-marquee-fade)),transparent)]',
      },
    },
  },
});

export interface MarqueeProps extends Omit<ComponentProps<'div'>, 'children'> {
  children: ReactNode;
  speed?: number;
  gap?: number;
  direction?: 'start' | 'end';
  pauseOnHover?: boolean;
  fade?: boolean;
  isPaused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (isPaused: boolean) => void;
  labels?: Partial<MarqueeLabels>;
}

export function Marquee({
  children,
  speed = 40,
  gap = 32,
  direction = 'start',
  pauseOnHover = true,
  fade = true,
  isPaused: isPausedProp,
  defaultPaused = false,
  onPausedChange,
  labels,
  className,
  style,
  ...props
}: MarqueeProps) {
  const t = useLabels('marquee', defaultMarqueeLabels, labels);
  const { decorativeEnabled } = useMotionPreference();
  const [isPaused, setPaused] = useControllableState(isPausedProp, defaultPaused, onPausedChange);
  const contentRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const isMoving = decorativeEnabled && speed > 0;

  useEffect(() => {
    const node = contentRef.current;
    if (!node || !isMoving || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
      setDuration(width > 0 ? width / speed : null);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [isMoving, speed]);

  const isRunning = isMoving && duration !== null;
  const styles = marqueeStyles({
    running: isRunning,
    still: !isMoving,
    reverse: direction === 'end',
    pauseOnHover,
    fade: fade && isMoving,
  });

  return (
    <div
      {...props}
      data-slot="marquee"
      data-direction={direction}
      data-paused={(isMoving && isPaused) || undefined}
      className={styles.root({ className })}
      style={
        {
          '--ds-marquee-gap': `${gap}px`,
          '--ds-marquee-fade': '3rem',
          '--ds-marquee-duration': duration === null ? undefined : `${duration}s`,
          ...style,
        } as CSSProperties
      }
    >
      <MarqueeKeyframes />
      {isMoving ? (
        <AriaToggleButton
          data-slot="marquee-control"
          isSelected={isPaused}
          onChange={setPaused}
          className={styles.control()}
        >
          {t.pause}
        </AriaToggleButton>
      ) : null}
      <div
        data-slot="marquee-viewport"
        className={styles.viewport()}
        tabIndex={isMoving ? undefined : 0}
      >
        <div ref={contentRef} data-slot="marquee-content" className={styles.content()}>
          {children}
        </div>
        {isMoving ? (
          <div data-slot="marquee-repeat" aria-hidden inert className={styles.content()}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
