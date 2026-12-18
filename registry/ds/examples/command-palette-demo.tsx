'use client';

import { useState } from 'react';
import { Button } from '@/registry/ds/ui/button';
import { CommandPalette } from '@/registry/ds/ui/command-palette';
import { useIcons } from '@/registry/ds/ui/ds-provider';
import { MenuHeader, MenuItem, MenuSection } from '@/registry/ds/ui/menu';

export default function CommandPaletteDemo() {
  const icons = useIcons();
  const [isOpen, setOpen] = useState(false);
  const [last, setLast] = useState('Nothing yet');

  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open commands
      </Button>
      <p role="status" className="text-sm text-on-surface-variant">
        Last command: {last}
      </p>
      <CommandPalette isOpen={isOpen} onOpenChange={setOpen} shortcutKey={null}>
        <MenuSection>
          <MenuHeader>Go to</MenuHeader>
          <MenuItem startIcon={<icons.dashboard />} onAction={() => setLast('Dashboard')}>
            Dashboard
          </MenuItem>
          <MenuItem startIcon={<icons.barChart />} onAction={() => setLast('Reports')}>
            Reports
          </MenuItem>
          <MenuItem startIcon={<icons.folder />} onAction={() => setLast('Files')}>
            Files
          </MenuItem>
        </MenuSection>
        <MenuSection>
          <MenuHeader>Actions</MenuHeader>
          <MenuItem
            startIcon={<icons.add />}
            shortcut={['mod', 'n']}
            description="Start from a blank page"
            onAction={() => setLast('New report')}
          >
            New report
          </MenuItem>
          <MenuItem
            startIcon={<icons.person />}
            shortcut={['mod', 'i']}
            onAction={() => setLast('Invite a teammate')}
          >
            Invite a teammate
          </MenuItem>
          <MenuItem startIcon={<icons.settings />} onAction={() => setLast('Settings')}>
            Settings
          </MenuItem>
        </MenuSection>
      </CommandPalette>
    </div>
  );
}
