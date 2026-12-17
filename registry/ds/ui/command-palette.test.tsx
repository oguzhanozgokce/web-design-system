import { page, userEvent } from 'vitest/browser';
import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { CommandPalette, type CommandPaletteProps } from '@/registry/ds/ui/command-palette';
import { MenuHeader, MenuItem, MenuSection } from '@/registry/ds/ui/menu';

const still = { provider: { motion: 'disabled' as const } };

function Palette(props: Partial<CommandPaletteProps>) {
  return (
    <CommandPalette {...props}>
      <MenuSection>
        <MenuHeader>Go to</MenuHeader>
        <MenuItem id="dashboard">Dashboard</MenuItem>
        <MenuItem id="reports">Reports</MenuItem>
      </MenuSection>
      <MenuSection>
        <MenuHeader>Actions</MenuHeader>
        <MenuItem id="invite" shortcut={['mod', 'i']}>
          Invite a teammate
        </MenuItem>
      </MenuSection>
    </CommandPalette>
  );
}

describe('CommandPalette', () => {
  it('opens from the shortcut, filters as you type and runs the focused command', async () => {
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    await renderWithDS(<Palette onAction={onAction} onOpenChange={onOpenChange} />, still);
    expect(page.getByRole('dialog').elements()).toHaveLength(0);
    await userEvent.keyboard('{Control>}k{/Control}');
    const input = page.getByRole('searchbox', { name: 'Type a command or search' });
    await expect.element(input).toHaveFocus();
    expect(page.getByRole('menuitem').elements()).toHaveLength(3);
    await userEvent.keyboard('rep');
    await expect.poll(() => page.getByRole('menuitem').elements().length).toBe(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0]).toBe('reports');
    await expect.poll(() => page.getByRole('dialog').elements().length).toBe(0);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('shows the empty message, closes on Escape and can turn the shortcut off', async () => {
    const screen = await renderWithDS(
      <Palette defaultOpen labels={{ empty: 'Nothing found' }} />,
      still,
    );
    await userEvent.keyboard('zzz');
    await expect.element(page.getByText('Nothing found')).toBeVisible();
    await userEvent.keyboard('{Escape}{Escape}');
    await expect.poll(() => page.getByRole('dialog').elements().length).toBe(0);
    await screen.unmount();
    await renderWithDS(<Palette shortcutKey={null} />, still);
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(page.getByRole('dialog').elements()).toHaveLength(0);
  });

  it('is accessible in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(<Palette defaultOpen />, { ...options, ...still });
      await expect.element(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
      await expectNoA11yViolations(document.body);
      await screen.unmount();
      document.documentElement.classList.remove('dark');
    }
  });
});
