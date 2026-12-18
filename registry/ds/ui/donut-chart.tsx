'use client';

import {
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useLocale } from 'react-aria-components';
import { useControllableState } from '@/registry/ds/hooks/use-controllable-state';
import { donutLayout } from '@/registry/ds/lib/donut-chart.ts';
import type { LabelTemplate } from '@/registry/ds/lib/labels';
import { motionEasings } from '@/registry/ds/lib/motion';
import { tv } from '@/registry/ds/lib/utils';
import {
  chartColorClasses,
  chartDataTableStyles,
  ChartLiveRegion,
  ChartMarkerSwatch,
  chartMonoRoleClasses,
  useChartHost,
  useChartMotion,
  useChartReveal,
  type ChartColor,
  type ChartMonoRole,
  type ChartPalette,
  type ChartView,
} from '@/registry/ds/ui/chart';
import { useHaptics, useLabels } from '@/registry/ds/ui/ds-provider';
import { RollingNumber } from '@/registry/ds/ui/rolling-number';

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  color?: ChartColor;
}

export interface DonutPoint {
  index: number;
  segment: DonutSegment;
  value: number | null;
  share: number | null;
}

export type DonutChartSize = 'sm' | 'md' | 'lg';

export type DonutChartCaps = 'round' | 'flat';

export interface DonutChartLabels {
  title: string;
  ring: string;
  segment: string;
  value: string;
  share: string;
  total: string;
  unavailable: string;
  empty: string;
  segmentAnnouncement: LabelTemplate<{ segment: string; value: string; share: string }>;
}

export const defaultDonutChartLabels: DonutChartLabels = {
  title: 'Breakdown',
  ring: 'Segments',
  segment: 'Segment',
  value: 'Value',
  share: 'Share',
  total: 'Total',
  unavailable: '—',
  empty: 'No data to display',
  segmentAnnouncement: '{segment}: {value}, {share}',
};

export const donutChartStyles = tv({
  slots: {
    root: 'min-w-0 text-on-surface',
    body: 'flex flex-wrap items-center gap-x-8 gap-y-5',
    ring: 'focus-ring relative shrink-0 rounded-full',
    svg: 'size-full -rotate-90 overflow-visible',
    arc: 'fill-none stroke-(--chart-color) [pointer-events:stroke] data-[dimmed]:opacity-[0.38]',
    center:
      'pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center',
    centerValue: 'font-semibold tracking-tight text-on-surface tabular-digits',
    centerLabel: 'max-w-full truncate text-xs text-on-surface-variant',
    legend: 'flex min-w-40 flex-1 flex-col gap-0.5',
    legendItem: [
      'flex min-w-0 items-center gap-2 rounded-item px-2 py-1.5 text-sm',
      'transition-colors duration-100 ease-out data-[active]:bg-neutral-soft',
    ],
    legendLabel: 'min-w-0 flex-1 truncate text-on-surface',
    legendValue: 'shrink-0 text-on-surface-variant tabular-digits',
    empty: 'py-12 text-center text-sm text-on-surface-variant',
  },
  variants: {
    size: {
      sm: { ring: 'size-28', centerValue: 'text-lg' },
      md: { ring: 'size-40', centerValue: 'text-2xl' },
      lg: { ring: 'size-52', centerValue: 'text-3xl' },
    },
    pressable: {
      true: { arc: 'cursor-pointer', legendItem: 'cursor-pointer' },
    },
    instant: {
      true: { legendItem: 'transition-none' },
    },
  },
});

export interface DonutChartProps extends Omit<ComponentProps<'div'>, 'children'> {
  segments: readonly DonutSegment[];
  size?: DonutChartSize;
  thickness?: number;
  caps?: DonutChartCaps;
  palette?: ChartPalette;
  monoColor?: ChartMonoRole;
  view?: ChartView;
  showLegend?: boolean;
  activeIndex?: number | null;
  defaultActiveIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  onAction?: (point: DonutPoint) => void;
  isAnimated?: boolean;
  labels?: Partial<DonutChartLabels>;
  valueFormatOptions?: Intl.NumberFormatOptions;
}

export function DonutChart({
  segments,
  size = 'md',
  thickness = 14,
  caps = 'round',
  palette = 'categorical',
  monoColor = 'primary',
  view: viewProp,
  showLegend = true,
  activeIndex: activeIndexProp,
  defaultActiveIndex = null,
  onActiveIndexChange,
  onAction,
  isAnimated = true,
  labels,
  valueFormatOptions,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...props
}: DonutChartProps) {
  const t = useLabels('donutChart', defaultDonutChartLabels, labels);
  const host = useChartHost();
  const { locale } = useLocale();
  const motion = useChartMotion(isAnimated);
  const haptic = useHaptics();
  const ringRef = useRef<HTMLDivElement>(null);
  const revealed = useChartReveal(ringRef, motion.spatial);
  const isRound = caps === 'round';
  const radius = 50 - thickness / 2;
  const cap = isRound ? (thickness / 2 / (2 * Math.PI * radius)) * 100 : 0;
  const ease = `cubic-bezier(${motionEasings.fluid.join(',')})`;
  const layout = useMemo(
    () =>
      donutLayout(
        segments.map((segment) => segment.value),
        isRound ? 2.5 : 1,
        cap * 2,
      ),
    [segments, isRound, cap],
  );
  const number = useMemo(
    () => new Intl.NumberFormat(locale, valueFormatOptions),
    [locale, valueFormatOptions],
  );
  const percent = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale],
  );
  const [rawActive, setActive] = useControllableState<number | null>(
    activeIndexProp,
    defaultActiveIndex,
    onActiveIndexChange,
  );
  const activeIndex =
    rawActive !== null && rawActive >= 0 && rawActive < segments.length ? rawActive : null;
  const [message, setMessage] = useState('');
  const styles = donutChartStyles({ size, pressable: Boolean(onAction), instant: !motion.effects });
  const tableStyles = chartDataTableStyles();
  const view = viewProp ?? host?.view ?? 'chart';
  const labelledBy = ariaLabelledby ?? (ariaLabel ? undefined : host?.labelledBy);
  const name = ariaLabel ?? (labelledBy ? undefined : t.title);
  const colorOf = (segment: DonutSegment, index: number): ChartColor =>
    segment.color ??
    (palette === 'mono'
      ? (`mono-${Math.min(index + 1, 6)}` as ChartColor)
      : (`chart-${(index % 8) + 1}` as ChartColor));
  const formatValue = (value: number | null) =>
    value === null ? t.unavailable : number.format(value);
  const formatShare = (share: number | null) =>
    share === null ? t.unavailable : percent.format(share);
  const pointAt = (index: number): DonutPoint => ({
    index,
    segment: segments[index],
    value: layout.arcs[index].value,
    share: layout.arcs[index].share,
  });

  const touch = (index: number, event: PointerEvent) => {
    if (event.pointerType === 'touch' && index !== activeIndex) haptic('selection');
    setActive(index);
  };

  const act = (index: number, pointerType?: string) => {
    if (!onAction) return;
    if (pointerType === 'touch') haptic('impact');
    onAction(pointAt(index));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = segments.length - 1;
    let next: number | null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = activeIndex === null ? 0 : Math.min(last, activeIndex + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = activeIndex === null ? last : Math.max(0, activeIndex - 1);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      case 'Escape':
        if (activeIndex === null) return;
        next = null;
        break;
      case 'Enter':
      case ' ':
        if (activeIndex === null || !onAction) return;
        event.preventDefault();
        act(activeIndex);
        return;
      default:
        return;
    }
    event.preventDefault();
    setActive(next);
    setMessage(
      next === null
        ? ''
        : t.format('segmentAnnouncement', {
            segment: segments[next].label,
            value: formatValue(layout.arcs[next].value),
            share: formatShare(layout.arcs[next].share),
          }),
    );
  };

  const shown = activeIndex === null ? null : pointAt(activeIndex);
  const isEmpty = segments.length === 0 || layout.total === 0;

  return (
    <div
      {...props}
      data-slot="donut-chart"
      data-palette={palette}
      data-view={view}
      data-caps={caps}
      data-active={(view === 'chart' && activeIndex !== null) || undefined}
      className={styles.root({ className: [chartMonoRoleClasses[monoColor], className] })}
      aria-describedby={ariaDescribedby ?? host?.describedBy}
    >
      {isEmpty ? (
        <p className={styles.empty()}>{t.empty}</p>
      ) : (
        <>
          {view === 'chart' ? (
            <div className={styles.body()}>
              <div
                ref={ringRef}
                role="region"
                aria-label={t.ring}
                tabIndex={0}
                data-slot="donut-ring"
                className={styles.ring()}
                onKeyDown={onKeyDown}
                onBlur={() => {
                  setActive(null);
                  setMessage('');
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') setActive(null);
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 100 100" className={styles.svg()}>
                  <g>
                    {segments.map((segment, index) => {
                      const arc = layout.arcs[index];
                      if (arc.length === 0) return null;
                      const isClosed = arc.length >= 100;
                      const inset = isClosed ? 0 : cap;
                      const dash = Math.max(0.01, arc.length - inset * 2);
                      const isActive = activeIndex === index;
                      const isDimmed = activeIndex !== null && !isActive;
                      const delay = Math.min(index * 90, 450);
                      const transition = [
                        motion.spatial && `stroke-dasharray 700ms ${ease} ${delay}ms`,
                        motion.spatial && `stroke-dashoffset 700ms ${ease}`,
                        motion.spatial && `stroke-width 250ms ${ease}`,
                        motion.effects && `opacity ${isDimmed ? 150 : 250}ms ease-out`,
                      ]
                        .filter(Boolean)
                        .join(', ');
                      return (
                        <circle
                          key={segment.id}
                          cx="50"
                          cy="50"
                          r={radius}
                          pathLength={100}
                          strokeLinecap={isRound && !isClosed && revealed ? 'round' : 'butt'}
                          data-slot="donut-arc"
                          data-active={isActive || undefined}
                          data-dimmed={isDimmed || undefined}
                          style={{
                            strokeWidth: isActive && motion.spatial ? thickness + 4 : thickness,
                            strokeDasharray: revealed ? `${dash} ${100 - dash}` : '0 100',
                            strokeDashoffset: -(arc.start + inset),
                            transition: transition || undefined,
                          }}
                          className={styles.arc({
                            className: chartColorClasses[colorOf(segment, index)],
                          })}
                          onPointerEnter={(event) => {
                            if (event.pointerType === 'mouse') setActive(index);
                          }}
                          onPointerDown={(event) => touch(index, event)}
                          onClick={(event) =>
                            act(index, (event.nativeEvent as globalThis.PointerEvent).pointerType)
                          }
                        />
                      );
                    })}
                  </g>
                </svg>
                <div aria-hidden="true" data-slot="donut-center" className={styles.center()}>
                  <span className={styles.centerValue()}>
                    {shown && shown.value === null ? (
                      t.unavailable
                    ) : (
                      <RollingNumber
                        value={shown ? shown.value! : layout.total}
                        formatOptions={valueFormatOptions}
                        isAnimated={isAnimated}
                      />
                    )}
                  </span>
                  <span className={styles.centerLabel()}>
                    {shown ? `${shown.segment.label} ${formatShare(shown.share)}` : t.total}
                  </span>
                </div>
              </div>
              {showLegend ? (
                <ul aria-hidden="true" data-slot="donut-legend" className={styles.legend()}>
                  {segments.map((segment, index) => (
                    <li
                      key={segment.id}
                      data-slot="donut-legend-item"
                      data-active={activeIndex === index || undefined}
                      className={styles.legendItem()}
                      onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') setActive(index);
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType === 'mouse') setActive(null);
                      }}
                      onPointerDown={(event) => touch(index, event)}
                      onClick={(event) =>
                        act(index, (event.nativeEvent as globalThis.PointerEvent).pointerType)
                      }
                    >
                      <ChartMarkerSwatch color={colorOf(segment, index)} />
                      <span className={styles.legendLabel()}>{segment.label}</span>
                      <span className={styles.legendValue()}>
                        {formatShare(layout.arcs[index].share)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {view === 'chart' ? <ChartLiveRegion message={message} /> : null}
          <div
            className={view === 'table' ? tableStyles.scroller() : 'sr-only'}
            role={view === 'table' ? 'region' : undefined}
            tabIndex={view === 'table' ? 0 : undefined}
            aria-label={view === 'table' ? name : undefined}
            aria-labelledby={view === 'table' ? labelledBy : undefined}
          >
            <table className={tableStyles.table()} aria-label={name} aria-labelledby={labelledBy}>
              <thead>
                <tr>
                  {[t.segment, t.value, t.share].map((heading, index) => (
                    <th
                      key={index}
                      scope="col"
                      className={tableStyles.headCell({
                        className: index === 0 ? 'text-start' : 'text-end',
                      })}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {segments.map((segment, index) => (
                  <tr key={segment.id} className={tableStyles.row()}>
                    <th scope="row" className={tableStyles.rowHead()}>
                      {segment.label}
                    </th>
                    <td className={tableStyles.cell()}>{formatValue(layout.arcs[index].value)}</td>
                    <td className={tableStyles.cell()}>{formatShare(layout.arcs[index].share)}</td>
                  </tr>
                ))}
                <tr className={tableStyles.row()}>
                  <th scope="row" className={tableStyles.rowHead()}>
                    {t.total}
                  </th>
                  <td className={tableStyles.cell()}>{formatValue(layout.total)}</td>
                  <td className={tableStyles.cell()}>{formatShare(1)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
