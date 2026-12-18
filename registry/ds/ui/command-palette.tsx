'use client';

import { useEffect, type ReactNode } from 'react';
import {
  Autocomplete,
  Input,
  SearchField as AriaSearchField,
  useFilter,
  type Key,
} from 'react-aria-components';
import { useControllableState } from '@/registry/ds/hooks/use-controllable-state';
import { tv } from '@/registry/ds/lib/utils';
import { Dialog, type DialogProps } from '@/registry/ds/ui/dialog';
import { useIcons, useLabels } from '@/registry/ds/ui/ds-provider';
import { KbdCombo } from '@/registry/ds/ui/kbd';
import { MenuList } from '@/registry/ds/ui/menu';

export interface CommandPaletteLabels {
  title: string;
  placeholder: string;
  empty: string;
  navigate: string;
  select: string;
  close: string;
}

export const defaultCommandPaletteLabels: CommandPaletteLabels = {
  title: 'Command palette',
  placeholder: 'Type a command or search',
  empty: 'No results',
  navigate: 'Navigate',
  select: 'Select',
  close: 'Close',
};

export const commandPaletteStyles = tv({
  slots: {
    overlay: 'items-start sm:items-start sm:pt-[12vh]',
    surface: 'max-h-[min(32rem,100%)]',
    field: [
      'flex shrink-0 items-center gap-3 border-b border-outline-subtle px-4 text-on-surface-variant',
      'transition-[border-color] duration-100 ease-out has-[[data-focus-visible]]:border-primary',
    ],
    icon: 'inline-flex shrink-0 text-xl',
    input: [
      'h-12 min-w-0 flex-1 bg-transparent text-base text-on-surface caret-primary outline-none',
      'placeholder:text-on-surface-variant [&::-webkit-search-cancel-button]:hidden',
    ],
    list: 'min-h-0 flex-auto p-2',
    hints: [
      'flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-outline-subtle px-4 py-2.5 text-xs text-on-surface-variant',
      'pointer-coarse:hidden',
    ],
    hint: 'inline-flex items-center gap-1.5',
  },
});

export interface CommandPaletteProps extends Pick<DialogProps, 'size' | 'className'> {
  children: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  onAction?: (key: Key) => void;
  shortcutKey?: string | null;
  showHints?: boolean;
  labels?: Partial<CommandPaletteLabels>;
}

export function CommandPalette({
  children,
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpenChange,
  onAction,
  shortcutKey = 'k',
  showHints = true,
  size = 'lg',
  labels,
  className,
}: CommandPaletteProps) {
  const t = useLabels('commandPalette', defaultCommandPaletteLabels, labels);
  const icons = useIcons();
  const { contains } = useFilter({ sensitivity: 'base' });
  const [isOpen, setOpen] = useControllableState(isOpenProp, defaultOpen, onOpenChange);
  const styles = commandPaletteStyles();

  useEffect(() => {
    if (!shortcutKey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== shortcutKey.toLowerCase()) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcutKey, setOpen]);

  return (
    <Dialog
      aria-label={t.title}
      size={size}
      isOpen={isOpen}
      onOpenChange={setOpen}
      overlayClassName={styles.overlay()}
      className={styles.surface({ className })}
    >
      <Autocomplete filter={contains}>
        <AriaSearchField
          autoFocus
          aria-label={t.placeholder}
          data-slot="command-palette-field"
          className={styles.field()}
        >
          <span aria-hidden className={styles.icon()}>
            <icons.search />
          </span>
          <Input
            placeholder={t.placeholder}
            data-slot="command-palette-input"
            className={styles.input()}
          />
        </AriaSearchField>
        <MenuList
          aria-label={t.title}
          labels={{ empty: t.empty }}
          onAction={onAction}
          onClose={() => setOpen(false)}
          className={styles.list()}
        >
          {children}
        </MenuList>
      </Autocomplete>
      {showHints ? (
        <div aria-hidden data-slot="command-palette-hints" className={styles.hints()}>
          <span className={styles.hint()}>
            <KbdCombo keys={['up', 'down']} size="sm" separator={null} />
            {t.navigate}
          </span>
          <span className={styles.hint()}>
            <KbdCombo keys={['enter']} size="sm" />
            {t.select}
          </span>
          <span className={styles.hint()}>
            <KbdCombo keys={['escape']} size="sm" />
            {t.close}
          </span>
        </div>
      ) : null}
    </Dialog>
  );
}
