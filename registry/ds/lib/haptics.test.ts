import { hapticPatterns, hapticSelectionInterval, playHaptic } from '@/registry/ds/lib/haptics';

describe('playHaptic', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('does nothing where the Vibration API is missing or throws', () => {
    vi.stubGlobal('navigator', {});
    expect(playHaptic('impact')).toBe(false);
    vi.stubGlobal('navigator', {
      vibrate: () => {
        throw new Error('blocked');
      },
    });
    expect(playHaptic('impact')).toBe(false);
  });

  it('plays short patterns and drops selection ticks that follow too closely', () => {
    vi.useFakeTimers();
    vi.advanceTimersByTime(1000);
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    expect(playHaptic()).toBe(true);
    expect(playHaptic()).toBe(false);
    expect(playHaptic('impact')).toBe(true);
    vi.advanceTimersByTime(hapticSelectionInterval);
    expect(playHaptic('selection')).toBe(true);
    expect(vibrate.mock.calls).toEqual([
      [hapticPatterns.selection],
      [hapticPatterns.impact],
      [hapticPatterns.selection],
    ]);
  });
});
