import { Faq } from '@/registry/ds/ui/faq';

export default function FaqCentered() {
  return (
    <Faq
      layout="centered"
      title="Before you begin."
      description="A few useful things to know."
      allowsMultipleExpanded
      defaultExpandedKeys={['devices']}
      items={[
        {
          id: 'devices',
          question: 'Can I work across different devices?',
          answer:
            'Yes. Your workspace is available in any current browser, and changes stay in sync when you are connected.',
        },
        {
          id: 'invite',
          question: 'Can someone help me set things up?',
          answer:
            'Invite a teammate to your workspace. You can start small and adjust their access as you go.',
        },
        {
          id: 'export',
          question: 'Can I keep a copy of my work?',
          answer:
            'You can export your content from workspace settings. Keep the download somewhere you can find it later.',
        },
      ]}
    />
  );
}
