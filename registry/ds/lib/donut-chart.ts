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

export function donutLayout(values: readonly number[], gap = 1, minLength = 0): DonutLayout {
  const valid = values.map((value) => (Number.isFinite(value) && value >= 0 ? value : null));
  const total = valid.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const drawn = valid.flatMap((value, index) => (value !== null && value > 0 ? [index] : []));
  const spacing = drawn.length > 1 ? gap : 0;
  const available = 100 - spacing * drawn.length;
  const floor = drawn.length > 1 && minLength * drawn.length < available ? minLength : 0;

  const lengths = new Map<number, number>();
  const floored = new Set<number>();
  for (let pass = 0; pass <= drawn.length; pass += 1) {
    const free = drawn.filter((index) => !floored.has(index));
    const room = available - floored.size * floor;
    const weight = free.reduce((sum, index) => sum + valid[index]!, 0);
    let changed = false;
    for (const index of free) {
      const length = (valid[index]! / weight) * room;
      if (length < floor) {
        floored.add(index);
        changed = true;
      } else {
        lengths.set(index, length);
      }
    }
    for (const index of floored) lengths.set(index, floor);
    if (!changed) break;
  }

  let cursor = 0;
  const arcs = valid.map((value, index) => {
    const length = lengths.get(index) ?? 0;
    const arc = {
      value,
      share: value === null || total === 0 ? null : value / total,
      start: cursor,
      length,
    };
    if (length > 0) cursor += length + spacing;
    return arc;
  });
  return { total, arcs };
}
