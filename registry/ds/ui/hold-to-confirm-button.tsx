'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { composeRenderProps, type PressEvent } from 'react-aria-components';
import { cn, tv } from '@/registry/ds/lib/utils';
import { Button, type ButtonProps } from '@/registry/ds/ui/button';
import { useHaptics, useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';

export interface HoldToConfirmButtonLabels {
  hint: string;
}

export const defaultHoldToConfirmButtonLabels: HoldToConfirmButtonLabels = {
  hint: 'Press and hold to confirm',
};

export const holdToConfirmButtonStyles = tv({
  slots: {
    root: 'isolate touch-none [-webkit-touch-callout:none]',
    track: 'pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-control',
    fill: [
      'block size-full -translate-x-full bg-current opacity-20 rtl:translate-x-full',
      'transition-[translate] duration-200 ease-out',
      'group-data-[holding]/button:translate-x-0 group-data-[holding]/button:duration-(--ds-hold-duration) group-data-[holding]/button:ease-linear',
      'group-data-[confirmed]/button:translate-x-0',
    ],
  },
  variants: {
    instant: {
      true: { fill: 'transition-none' },
    },
  },
});

export interface HoldToConfirmButtonProps extends Omit<
  ButtonProps,
  'onPress' | 'onPressStart' | 'onPressEnd' | 'labels'
> {
  onConfirm: () => void | Promise<unknown>;
  duration?: number;
  labels?: Partial<HoldToConfirmButtonLabels>;
}

export function HoldToConfirmButton({
  onConfirm,
  duration = 1500,
  variant = 'soft',
  tone = 'error',
  labels,
  children,
  className,
  style,
  isPending: isPendingProp,
  'aria-describedby': ariaDescribedBy,
  ...props
}: HoldToConfirmButtonProps) {
  const t = useLabels('holdToConfirmButton', defaultHoldToConfirmButtonLabels, labels);
  const { effectsEnabled } = useMotionPreference();
  const haptic = useHaptics();
  const hintId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [phase, setPhase] = useState<'idle' | 'holding' | 'confirmed'>('idle');
  const [isRunning, setRunning] = useState(false);
  const isPending = isPendingProp ?? isRunning;
  const styles = holdToConfirmButtonStyles({ instant: !effectsEnabled });

  useEffect(() => () => clearTimeout(timer.current), []);

  function confirm(pointerType: PressEvent['pointerType']) {
    setPhase('confirmed');
    if (pointerType === 'touch') haptic('impact');
    const result = onConfirm();
    if (result && typeof result.then === 'function') {
      setRunning(true);
      const settle = () => {
        setRunning(false);
        setPhase('idle');
      };
      result.then(settle, settle);
    }
  }

  function start(event: PressEvent) {
    clearTimeout(timer.current);
    if (event.pointerType === 'virtual') {
      confirm(event.pointerType);
      return;
    }
    setPhase('holding');
    timer.current = setTimeout(() => confirm(event.pointerType), duration);
  }

  function end() {
    clearTimeout(timer.current);
    setPhase('idle');
  }

  return (
    <>
      <Button
        {...props}
        variant={variant}
        tone={tone}
        isPending={isPending}
        onPressStart={start}
        onPressEnd={end}
        aria-describedby={cn(ariaDescribedBy, hintId)}
        data-holding={phase === 'holding' || undefined}
        data-confirmed={phase === 'confirmed' || undefined}
        style={composeRenderProps(style, (style) => ({
          ...style,
          ...({ '--ds-hold-duration': `${duration}ms` } as CSSProperties),
        }))}
        className={composeRenderProps(className, (className) => styles.root({ className }))}
      >
        <span aria-hidden data-slot="hold-track" className={styles.track()}>
          <span data-slot="hold-fill" className={styles.fill()} />
        </span>
        {children}
      </Button>
      <span id={hintId} hidden>
        {t.hint}
      </span>
    </>
  );
}
