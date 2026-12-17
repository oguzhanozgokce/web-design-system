import { Carousel } from '@/registry/ds/ui/carousel';

const notes = [
  ['Setup took ten minutes.', 'Operations lead'],
  ['The weekly report writes itself now.', 'Finance manager'],
  ['We stopped exporting spreadsheets.', 'Support lead'],
  ['Everyone finally sees the same numbers.', 'Product manager'],
  ['New teammates find things on day one.', 'People lead'],
];

export default function CarouselDemo() {
  return (
    <Carousel
      aria-label="What teams say"
      className="w-full max-w-2xl"
      slideClassName="basis-4/5 sm:basis-[calc(50%-0.5rem)]"
    >
      {notes.map(([quote, role]) => (
        <figure
          key={quote}
          className="flex h-full flex-col justify-between gap-6 rounded-container border border-outline-subtle bg-surface-raised p-5"
        >
          <blockquote className="text-base text-pretty text-on-surface">{quote}</blockquote>
          <figcaption className="text-sm text-on-surface-variant">{role}</figcaption>
        </figure>
      ))}
    </Carousel>
  );
}
