import { useState } from 'react';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import type { ColorMode } from '@/registry/ds/lib/color-scheme';
import { ThemeToggle, themeModeBootScript } from '@/registry/ds/ui/theme-toggle';

const root = document.documentElement;

function reset() {
  root.classList.remove('dark', 'light');
  delete root.dataset.dsThemeReveal;
  localStorage.removeItem('ds-theme');
  localStorage.removeItem('test-theme');
}

describe('ThemeToggle', () => {
  beforeEach(reset);
  afterEach(reset);

  it('switches the page theme, stores the choice and renames itself', async () => {
    const onModeChange = vi.fn();
    const screen = await renderWithDS(<ThemeToggle onModeChange={onModeChange} />, {
      provider: { motion: 'disabled' },
    });
    await screen.getByRole('button', { name: 'Switch to dark theme' }).click();
    expect(root.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('ds-theme')).toBe('dark');
    await screen.getByRole('button', { name: 'Switch to light theme' }).click();
    expect(root.classList.contains('light')).toBe(true);
    expect(root.classList.contains('dark')).toBe(false);
    expect(onModeChange.mock.calls).toEqual([['dark'], ['light']]);
  });

  it('reveals the new theme from the button and cleans up after the transition', async () => {
    const animate = vi.spyOn(root, 'animate');
    const screen = await renderWithDS(<ThemeToggle storageKey="test-theme" />);
    await screen.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.poll(() => root.classList.contains('dark')).toBe(true);
    await expect.poll(() => animate.mock.calls.length).toBe(1);
    const [keyframes, options] = animate.mock.calls[0] as [
      { clipPath: string[] },
      KeyframeAnimationOptions,
    ];
    expect(keyframes.clipPath[0]).toMatch(/^circle\(0px at /);
    expect(options.pseudoElement).toBe('::view-transition-new(root)');
    await expect.poll(() => 'dsThemeReveal' in root.dataset, { timeout: 3000 }).toBe(false);
    expect(localStorage.getItem('test-theme')).toBe('dark');
    animate.mockRestore();
  });

  it('restores a stored choice on mount and follows changes made elsewhere', async () => {
    localStorage.setItem('ds-theme', 'dark');
    const screen = await renderWithDS(<ThemeToggle />, { provider: { motion: 'disabled' } });
    await expect
      .element(screen.getByRole('button', { name: 'Switch to light theme' }))
      .toBeVisible();
    expect(root.classList.contains('dark')).toBe(true);
    root.classList.replace('dark', 'light');
    await expect
      .element(screen.getByRole('button', { name: 'Switch to dark theme' }))
      .toBeVisible();
    expect(themeModeBootScript('k')).toContain('localStorage.getItem("k")');
    const hostile = themeModeBootScript('</script><script>alert(1)//\u2028');
    expect(hostile).not.toMatch(/[<>\u2028]/);
    expect(hostile).toContain('\\u003c\\u002fscript\\u003e');
    expect(
      new Function(
        `return ${hostile.slice(hostile.indexOf('getItem(') + 8, hostile.indexOf(');if'))}`,
      )(),
    ).toBe('</script><script>alert(1)//\u2028');
  });

  it('leaves the page alone when controlled and is accessible in light, dark and RTL', async () => {
    function Controlled() {
      const [mode, setMode] = useState<ColorMode>('light');
      return <ThemeToggle mode={mode} onModeChange={setMode} labels={{ toLight: 'Use light' }} />;
    }
    const screen = await renderWithDS(<Controlled />, { provider: { motion: 'disabled' } });
    await screen.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.element(screen.getByRole('button', { name: 'Use light' })).toBeVisible();
    expect(root.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('ds-theme')).toBeNull();
    await screen.unmount();
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const next = await renderWithDS(<ThemeToggle />, options);
      await expectNoA11yViolations(next.container);
      await next.unmount();
      reset();
    }
  });
});
