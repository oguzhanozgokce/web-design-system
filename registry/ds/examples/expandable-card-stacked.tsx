import { ExpandableCard } from '@/registry/ds/ui/expandable-card';

export default function ExpandableCardStacked() {
  return (
    <ExpandableCard
      title="A different perspective"
      description="Keep the caption below the image."
      eyebrow="Field notes"
      layout="stacked"
      variant="elevated"
      size="lg"
      media={
        <img
          src="/samples/retreat-coast.webp"
          alt="A limestone pavilion above the sea"
          width={1122}
          height={1402}
        />
      }
      className="max-w-sm"
    >
      <p>
        The stacked layout keeps the image and caption on separate surfaces. The larger dialog
        leaves more space for the full story.
      </p>
    </ExpandableCard>
  );
}
