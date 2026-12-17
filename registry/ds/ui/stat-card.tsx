'use client';

import { useId, useMemo, type ReactNode } from 'react';
import { useLocale } from 'react-aria-components';
import { numberFormatter } from '@/registry/ds/lib/chart.ts';
import type { LabelTemplate } from '@/registry/ds/lib/labels';
import { tv } from '@/registry/ds/lib/utils';
import { Card, type CardProps } from '@/registry/ds/ui/card';
import type { ChartColor } from '@/registry/ds/ui/chart';
import { useIcons, useLabels } from '@/registry/ds/ui/ds-provider';
import { RollingNumber } from '@/registry/ds/ui/rolling-number';
import { Sparkline } from '@/registry/ds/ui/sparkline';
import { Tag, type TagTone } from '@/registry/ds/ui/tag';

export interface StatCardLabels {
  increase: LabelTemplate<{ value: string }>;
  decrease: LabelTemplate<{ value: string }>;
  noChange: string;
  trend: LabelTemplate<{ label: string }>;
}

export const defaultStatCardLabels: StatCardLabels = {
  increase: 'Up {value}',
  decrease: 'Down {value}',
  noChange: 'No change',
  trend: '{label} trend',
};

export type StatCardPolarity = 'increase-is-good' | 'decrease-is-good' | 'neutral';

export interface StatCardDelta {
  value: number;
  formatOptions?: Intl.NumberFormatOptions;
  polarity?: StatCardPolarity;
}

export const statCardStyles = tv({
  slots: {
    root: 'gap-2',
    header: 'flex min-w-0 items-center justify-between gap-3',
    label: 'min-w-0 text-sm font-medium text-on-surface-variant [overflow-wrap:anywhere]',
    icon: 'inline-flex shrink-0 text-xl text-on-surface-variant',
    value: 'text-2xl font-semibold tracking-tight text-on-surface tabular-digits',
    footer: 'flex min-w-0 items-end justify-between gap-3',
    change: 'flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1',
    caption: 'text-xs text-on-surface-variant',
    trend: 'h-8 w-24 shrink-0',
  },
});

function deltaTone(value: number, polarity: StatCardPolarity): TagTone {
  if (value === 0 || polarity === 'neutral') return 'neutral';
  const isGood = polarity === 'increase-is-good' ? value > 0 : value < 0;
  return isGood ? 'success' : 'error';
}

export interface StatCardProps extends Omit<CardProps, 'children'> {
  label: string;
  value: number;
  formatOptions?: Intl.NumberFormatOptions;
  delta?: StatCardDelta;
  caption?: ReactNode;
  icon?: ReactNode;
  trend?: readonly (number | null)[];
  trendColor?: ChartColor;
  isAnimated?: boolean;
  labels?: Partial<StatCardLabels>;
}

export function StatCard({
  label,
  value,
  formatOptions,
  delta,
  caption,
  icon,
  trend,
  trendColor = 'primary',
  isAnimated = true,
  labels,
  className,
  ...props
}: StatCardProps) {
  const t = useLabels('statCard', defaultStatCardLabels, labels);
  const icons = useIcons();
  const { locale } = useLocale();
  const labelId = useId();
  const styles = statCardStyles();

  const deltaNode = useMemo(() => {
    if (!delta) return null;
    const options = delta.formatOptions ?? { style: 'percent', maximumFractionDigits: 1 };
    const formatted = numberFormatter(locale, { ...options, signDisplay: 'never' }).format(
      delta.value,
    );
    const spoken =
      delta.value === 0
        ? t.noChange
        : t.format(delta.value > 0 ? 'increase' : 'decrease', { value: formatted });
    const Icon = delta.value > 0 ? icons.arrowUpward : delta.value < 0 ? icons.arrowDownward : null;
    return (
      <Tag
        tone={deltaTone(delta.value, delta.polarity ?? 'increase-is-good')}
        variant="soft"
        icon={Icon ? <Icon /> : undefined}
      >
        <span aria-hidden>{formatted}</span>
        <span className="sr-only">{spoken}</span>
      </Tag>
    );
  }, [delta, icons, locale, t]);

  const direction = !delta ? undefined : delta.value > 0 ? 'up' : delta.value < 0 ? 'down' : 'none';
  const hasFooter = deltaNode !== null || caption != null || trend !== undefined;

  return (
    <Card {...props} role="group" aria-labelledby={labelId} className={styles.root({ className })}>
      <div className={styles.header()}>
        <p id={labelId} data-slot="stat-card-label" className={styles.label()}>
          {label}
        </p>
        {icon ? (
          <span aria-hidden data-slot="stat-card-icon" className={styles.icon()}>
            {icon}
          </span>
        ) : null}
      </div>
      <p data-slot="stat-card-value" className={styles.value()}>
        <RollingNumber value={value} formatOptions={formatOptions} isAnimated={isAnimated} />
      </p>
      {hasFooter ? (
        <div className={styles.footer()}>
          <div data-slot="stat-card-change" data-direction={direction} className={styles.change()}>
            {deltaNode}
            {caption != null ? <span className={styles.caption()}>{caption}</span> : null}
          </div>
          {trend ? (
            <Sparkline
              aria-label={t.format('trend', { label })}
              data={trend}
              color={trendColor}
              valueFormatOptions={formatOptions}
              isAnimated={isAnimated}
              className={styles.trend()}
            />
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
