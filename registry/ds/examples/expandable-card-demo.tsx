'use client';

import { Button } from '@/registry/ds/ui/button';
import { ExpandableCard } from '@/registry/ds/ui/expandable-card';

const stories = [
  {
    title: 'Desert, distilled.',
    eyebrow: '01 / The desert retreat',
    description: 'Architecture shaped by silence.',
    image: '/samples/retreat-desert.webp',
    alt: 'A curved limestone retreat among sunlit sand dunes',
    location: 'Dunes & open sky',
    light: 'Golden hour',
    text: 'A single curved wall. An open horizon. This imagined retreat follows the lines of the dunes, where warm stone and shifting sand become part of the same landscape.',
  },
  {
    title: 'Beyond the shoreline.',
    eyebrow: '02 / The coastal pavilion',
    description: 'A slower kind of blue.',
    image: '/samples/retreat-coast.webp',
    alt: 'A limestone pavilion and cypress trees above a turquoise sea',
    location: 'Cliffs & quiet water',
    light: 'Last light',
    text: 'Cypress shadows stretch across pale stone. In this imagined coastal pavilion, the terrace opens onto deep water and the boundary between inside and outside quietly disappears.',
  },
  {
    title: 'Under the canopy.',
    eyebrow: '03 / The woodland cabin',
    description: 'Room to get lost. Space to return.',
    image: '/samples/retreat-forest.webp',
    alt: 'A dark timber cabin glowing warmly in a misty cedar forest',
    location: 'Cedars & soft moss',
    light: 'Morning mist',
    text: 'Dark timber settles between old cedars. A warm window marks a place to pause, while mist and morning light move through the forest around this imagined woodland cabin.',
  },
];

export default function ExpandableCardDemo() {
  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <p className="text-xs font-medium text-on-surface-variant">THE QUIET COLLECTION / 001</p>
          <h3 className="text-2xl font-semibold tracking-tight text-on-surface">
            Somewhere, slower.
          </h3>
        </div>
        <p className="text-sm text-on-surface-variant">
          Three imagined escapes. Take a closer look.
        </p>
      </div>
      <div className="grid items-stretch gap-4 sm:grid-cols-3">
        {stories.map((story) => (
          <ExpandableCard
            key={story.title}
            title={story.title}
            eyebrow={story.eyebrow}
            description={story.description}
            media={<img src={story.image} alt={story.alt} width={1122} height={1402} />}
            className="h-full"
          >
            {({ close }) => (
              <div className="space-y-6">
                <p className="max-w-prose text-base leading-relaxed">{story.text}</p>
                <dl className="grid grid-cols-2 gap-4 rounded-overlay bg-neutral-soft p-4">
                  <div className="space-y-1">
                    <dt className="text-xs text-on-surface-variant">Setting</dt>
                    <dd className="font-medium text-on-surface">{story.location}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-xs text-on-surface-variant">Light</dt>
                    <dd className="font-medium text-on-surface">{story.light}</dd>
                  </div>
                </dl>
                <div className="flex justify-end">
                  <Button variant="soft" onPress={close}>
                    Back to collection
                  </Button>
                </div>
              </div>
            )}
          </ExpandableCard>
        ))}
      </div>
    </div>
  );
}
