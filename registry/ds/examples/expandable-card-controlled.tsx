'use client';

import { useState } from 'react';
import { Button } from '@/registry/ds/ui/button';
import { ExpandableCard } from '@/registry/ds/ui/expandable-card';

export default function ExpandableCardControlled() {
  const [isOpen, setOpen] = useState(false);

  return (
    <div className="w-full max-w-sm space-y-4">
      <ExpandableCard
        title="A clearer workspace"
        eyebrow="Project overview"
        description="One place for the next step."
        variant="soft"
        isOpen={isOpen}
        onOpenChange={setOpen}
      >
        {({ close }) => (
          <div className="space-y-6">
            <p>
              Keep notes, decisions and upcoming work together. The expanded content can contain
              links, forms and independent actions.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onPress={close}>
                Keep browsing
              </Button>
              <Button onPress={close}>Got it</Button>
            </div>
          </div>
        )}
      </ExpandableCard>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open from another action
      </Button>
    </div>
  );
}
