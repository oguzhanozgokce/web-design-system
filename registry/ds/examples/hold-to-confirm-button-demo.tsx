'use client';

import { useState } from 'react';
import { HoldToConfirmButton } from '@/registry/ds/ui/hold-to-confirm-button';

export default function HoldToConfirmButtonDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex flex-col items-center gap-3">
      <HoldToConfirmButton onConfirm={() => setCount((value) => Math.max(0, value - 1))}>
        Hold to delete
      </HoldToConfirmButton>
      <p role="status" className="text-sm text-on-surface-variant tabular-digits">
        {count} drafts left
      </p>
    </div>
  );
}
