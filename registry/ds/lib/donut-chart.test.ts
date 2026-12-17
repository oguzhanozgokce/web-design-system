import { donutLayout } from '@/registry/ds/lib/donut-chart';

describe('donutLayout', () => {
  it('lays arcs end to end on a 100-unit ring with a gap between them', () => {
    const { total, arcs } = donutLayout([50, 30, 20]);
    expect(total).toBe(100);
    expect(arcs.map((arc) => arc.start)).toEqual([0, 50, 80]);
    expect(arcs.map((arc) => arc.length)).toEqual([49, 29, 19]);
    expect(arcs.map((arc) => arc.share)).toEqual([0.5, 0.3, 0.2]);
  });

  it('draws a single segment as a closed ring and keeps zero as a real value', () => {
    expect(donutLayout([8, 0]).arcs).toEqual([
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
