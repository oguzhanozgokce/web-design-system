'use client';

import { HoldToConfirmButton } from '@/registry/ds/ui/hold-to-confirm-button';

const wait = () => new Promise((resolve) => setTimeout(resolve, 1500));

export default function HoldToConfirmButtonAsync() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <HoldToConfirmButton variant="solid" onConfirm={wait}>
        Hold to remove access
      </HoldToConfirmButton>
      <HoldToConfirmButton variant="outline" tone="neutral" duration={800} onConfirm={wait}>
        Hold to archive
      </HoldToConfirmButton>
    </div>
  );
}
