export type HapticFeedback = 'selection' | 'impact';

export const hapticPatterns: Record<HapticFeedback, number> = {
  selection: 8,
  impact: 15,
};

export const hapticSelectionInterval = 60;

let lastSelection = Number.NEGATIVE_INFINITY;

export function playHaptic(feedback: HapticFeedback = 'selection'): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  if (feedback === 'selection') {
    const now = performance.now();
    if (now - lastSelection < hapticSelectionInterval) return false;
    lastSelection = now;
  }
  try {
    return navigator.vibrate(hapticPatterns[feedback]);
  } catch {
    return false;
  }
}
