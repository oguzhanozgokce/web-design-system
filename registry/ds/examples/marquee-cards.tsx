import { Marquee } from '@/registry/ds/ui/marquee';

const notes = [
  ['Setup took ten minutes.', 'Operations lead'],
  ['The weekly report writes itself now.', 'Finance manager'],
  ['We stopped exporting spreadsheets.', 'Support lead'],
  ['Everyone finally sees the same numbers.', 'Product manager'],
];

export default function MarqueeCards() {
  return (
    <Marquee direction="end" speed={28} gap={16} className="w-full max-w-2xl self-center">
      {notes.map(([quote, role]) => (
        <figure
          key={quote}
          className="w-64 shrink-0 rounded-container border border-outline-subtle bg-surface-raised p-4"
        >
          <blockquote className="text-sm text-on-surface">{quote}</blockquote>
          <figcaption className="mt-3 text-xs text-on-surface-variant">{role}</figcaption>
        </figure>
      ))}
    </Marquee>
  );
}
