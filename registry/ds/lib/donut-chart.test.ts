import { donutLayout } from '@/registry/ds/lib/donut-chart';

const round = (value: number) => Math.round(value * 100) / 100;

describe('donutLayout', () => {
  it('shares the ring left after equal gaps in proportion to the values', () => {
    const { total, arcs } = donutLayout([50, 30, 20]);
    expect(total).toBe(100);
    expect(arcs.map((arc) => round(arc.length))).toEqual([48.5, 29.1, 19.4]);
    expect(arcs.map((arc) => round(arc.start))).toEqual([0, 49.5, 79.6]);
    expect(arcs.map((arc) => arc.share)).toEqual([0.5, 0.3, 0.2]);
    const end = arcs[2].start + arcs[2].length + 1;
    expect(round(end)).toBe(100);
  });

  it('gives a small segment the minimum length and keeps every gap the same', () => {
    const { arcs } = donutLayout([48, 19, 3], 2.5, 4);
    expect(arcs[2].length).toBe(4);
    expect(arcs[2].share).toBeCloseTo(3 / 70);
    const gaps = [
      arcs[1].start - (arcs[0].start + arcs[0].length),
      arcs[2].start - (arcs[1].start + arcs[1].length),
      100 - (arcs[2].start + arcs[2].length),
    ];
    expect(gaps.map(round)).toEqual([2.5, 2.5, 2.5]);
    expect(round(arcs[0].length / arcs[1].length)).toBe(round(48 / 19));
  });

  it('draws a single segment as a closed ring and keeps zero as a real value', () => {
    expect(donutLayout([8, 0], 2.5, 4).arcs).toEqual([
      { value: 8, share: 1, start: 0, length: 100 },
      { value: 0, share: 0, start: 100, length: 0 },
    ]);
  });

  it('treats negative and non-finite values as missing and an empty total as no shares', () => {
    const { total, arcs } = donutLayout([-4, Number.NaN, 10]);
    expect(total).toBe(10);
    expect(arcs.map((arc) => arc.value)).toEqual([null, null, 10]);
    expect(arcs[2]).toMatchObject({ share: 1, start: 0, length: 100 });
    expect(donutLayout([0, 0]).arcs.every((arc) => arc.share === null)).toBe(true);
  });
});
