'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { ColorMode } from '@/registry/ds/lib/color-scheme';
import { motionEasings } from '@/registry/ds/lib/motion';
import { useIcons, useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';
import { IconButton, type IconButtonProps } from '@/registry/ds/ui/icon-button';

export interface ThemeToggleLabels {
  toDark: string;
  toLight: string;
}

export const defaultThemeToggleLabels: ThemeToggleLabels = {
  toDark: 'Switch to dark theme',
  toLight: 'Switch to light theme',
};

export const themeToggleRevealDuration = 450;

const themeToggleCss = `:root[data-ds-theme-reveal]::view-transition-old(root),
:root[data-ds-theme-reveal]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}`;

function readRootMode(): ColorMode {
  const root = document.documentElement;
  return root.classList.contains('dark') || root.dataset.theme === 'dark' ? 'dark' : 'light';
}

function writeRootMode(mode: ColorMode) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(mode);
  if (root.dataset.theme) root.dataset.theme = mode;
}

function subscribeRootMode(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme'],
  });
  return () => observer.disconnect();
}

function readStoredMode(key: string): ColorMode | null {
  try {
    const value = localStorage.getItem(key);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

const scriptUnsafe: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '/': '\\u002f',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

export function themeModeBootScript(storageKey = 'ds-theme') {
  const key = JSON.stringify(storageKey).replace(
    /[<>/\u2028\u2029]/g,
    (character) => scriptUnsafe[character],
  );
  return `(function(){try{var m=localStorage.getItem(${key});if(m==='dark'||m==='light'){var c=document.documentElement.classList;c.remove('light','dark');c.add(m)}}catch(e){}})()`;
}

export interface ThemeModeScriptProps {
  storageKey?: string;
  nonce?: string;
}

export function ThemeModeScript({ storageKey, nonce }: ThemeModeScriptProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeModeBootScript(storageKey) }}
    />
  );
}

export interface ThemeToggleProps extends Omit<
  IconButtonProps,
  'aria-label' | 'icon' | 'onPress' | 'labels'
> {
  mode?: ColorMode;
  onModeChange?: (mode: ColorMode) => void;
  storageKey?: string;
  labels?: Partial<ThemeToggleLabels>;
}

export function ThemeToggle({
  mode: modeProp,
  onModeChange,
  storageKey = 'ds-theme',
  labels,
  ...props
}: ThemeToggleProps) {
  const t = useLabels('themeToggle', defaultThemeToggleLabels, labels);
  const icons = useIcons();
  const { spatialEnabled, effectsEnabled } = useMotionPreference();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rootMode = useSyncExternalStore<ColorMode>(subscribeRootMode, readRootMode, () => 'light');
  const isControlled = modeProp !== undefined;
  const mode = modeProp ?? rootMode;

  useEffect(() => {
    if (isControlled) return;
    const stored = readStoredMode(storageKey);
    if (stored && stored !== readRootMode()) writeRootMode(stored);
  }, [isControlled, storageKey]);

  function toggle() {
    const next: ColorMode = mode === 'dark' ? 'light' : 'dark';
    const apply = () => {
      if (!isControlled) {
        writeRootMode(next);
        try {
          localStorage.setItem(storageKey, next);
        } catch {}
      }
      onModeChange?.(next);
    };
    const root = document.documentElement;
    if (!effectsEnabled || typeof document.startViewTransition !== 'function') {
      apply();
      return;
    }
    if (!spatialEnabled) {
      document.startViewTransition(() => flushSync(apply));
      return;
    }
    const box = buttonRef.current?.getBoundingClientRect();
    const x = box ? box.left + box.width / 2 : window.innerWidth / 2;
    const y = box ? box.top + box.height / 2 : window.innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    root.dataset.dsThemeReveal = '';
    const transition = document.startViewTransition(() => flushSync(apply));
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: themeToggleRevealDuration,
            easing: `cubic-bezier(${motionEasings.fluid.join(',')})`,
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {});
    transition.finished.finally(() => delete root.dataset.dsThemeReveal).catch(() => {});
  }

  return (
    <>
      <style href="ds-theme-toggle" precedence="ds">
        {themeToggleCss}
      </style>
      <IconButton
        {...props}
        ref={buttonRef}
        aria-label={mode === 'dark' ? t.toLight : t.toDark}
        data-mode={mode}
        onPress={toggle}
        icon={mode === 'dark' ? <icons.lightMode /> : <icons.darkMode />}
      />
    </>
  );
}
