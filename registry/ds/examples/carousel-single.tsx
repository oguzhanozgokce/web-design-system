import { Carousel } from '@/registry/ds/ui/carousel';

const steps = [
  ['Connect your data', 'Link a source and pick the tables to follow.'],
  ['Choose what to watch', 'Turn the numbers you care about into cards.'],
  ['Share the view', 'Invite the team and set who can edit.'],
];

export default function CarouselSingle() {
  return (
    <Carousel aria-label="Getting started" className="w-full max-w-md" showControls={false}>
      {steps.map(([title, body]) => (
        <div key={title} className="rounded-container bg-neutral-soft p-6">
          <p className="text-base font-semibold text-on-surface">{title}</p>
          <p className="mt-2 text-sm text-pretty text-on-surface-variant">{body}</p>
        </div>
      ))}
    </Carousel>
  );
}
