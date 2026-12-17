export interface DonutArc {
  value: number | null;
  share: number | null;
  start: number;
  length: number;
}

export interface DonutLayout {
  total: number;
  arcs: DonutArc[];
}

export function donutLayout(values: readonly number[], gap = 1): DonutLayout {
  const valid = values.map((value) => (Number.isFinite(value) && value >= 0 ? value : null));
  const total = valid.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const drawn = valid.filter((value) => value !== null && value > 0).length;
  const spacing = drawn > 1 ? gap : 0;
  let cursor = 0;
  const arcs = valid.map((value) => {
    if (value === null || total === 0) return { value, share: null, start: cursor, length: 0 };
    const share = value / total;
    const span = share * 100;
    const arc = { value, share, start: cursor, length: Math.max(0, span - spacing) };
    cursor += span;
    return arc;
  });
  return { total, arcs };
}
