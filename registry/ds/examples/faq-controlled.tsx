'use client';

import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { Button } from '@/registry/ds/ui/button';
import { Faq } from '@/registry/ds/ui/faq';

const items = [
  {
    id: 'access',
    question: 'Who can access a shared workspace?',
    answer: 'Only people you invite. You decide what each person can view or change.',
  },
  {
    id: 'notifications',
    question: 'Can I choose which updates I receive?',
    answer: 'Yes. Adjust your notification preferences from your profile settings.',
  },
];

export default function FaqControlled() {
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(new Set());
  const allExpanded = expandedKeys.size === items.length;

  return (
    <div className="w-full max-w-2xl space-y-5">
      <div className="flex justify-end">
        <Button
          variant="soft"
          size="sm"
          onPress={() =>
            setExpandedKeys(allExpanded ? new Set() : new Set(items.map((item) => item.id)))
          }
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </Button>
      </div>
      <Faq
        layout="centered"
        title="Your workspace, your way."
        items={items}
        expandedKeys={expandedKeys}
        onExpandedChange={setExpandedKeys}
        allowsMultipleExpanded
      />
    </div>
  );
}
