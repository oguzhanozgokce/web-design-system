import { ChatIcon } from '@/registry/ds/lib/icons';
import { ButtonLink } from '@/registry/ds/ui/button';
import { Faq } from '@/registry/ds/ui/faq';

export default function FaqDemo() {
  return (
    <Faq
      className="max-w-5xl"
      eyebrow="A LITTLE CLARITY"
      title={
        <>
          Good questions.
          <br />
          <span className="text-on-surface-variant">Clear answers.</span>
        </>
      }
      description="The small things you might be wondering, before you make your next move."
      defaultExpandedKeys={['start']}
      items={[
        {
          id: 'start',
          question: 'What do I need to get started?',
          answer: (
            <p>
              Just an idea and a little curiosity. Create a workspace, make it your own, and invite
              your first teammate whenever you are ready.
            </p>
          ),
        },
        {
          id: 'brand',
          question: 'Can I make it feel like my brand?',
          answer: (
            <p>
              Absolutely. Bring your own colours, content and personality. Your workspace can feel
              familiar from the very first visit.
            </p>
          ),
        },
        {
          id: 'team',
          question: 'How does it work with my team?',
          answer: (
            <p>
              Invite people to a shared workspace and choose what each person can access. Notes and
              decisions stay together, so everyone can pick up where the conversation left off.
            </p>
          ),
        },
        {
          id: 'plans',
          question: 'Can I change my plan later?',
          answer: (
            <p>
              Of course. Choose a different plan when your needs change. You can review the changes
              before confirming, and your existing work stays with you.
            </p>
          ),
        },
        {
          id: 'data',
          question: 'What happens if I decide to leave?',
          answer: (
            <p>
              Your work belongs to you. Export a copy before closing your workspace, so you can take
              the next step with everything you need.
            </p>
          ),
        },
      ]}
      footer={
        <>
          <div className="flex items-center gap-3">
            <ChatIcon className="size-5 shrink-0" />
            <div>
              <p className="font-medium text-on-surface">Still curious?</p>
              <p className="mt-0.5 text-xs">Let’s figure it out together.</p>
            </div>
          </div>
          <ButtonLink href="mailto:hello@example.com" variant="outline" size="sm">
            Ask a question
          </ButtonLink>
        </>
      }
    />
  );
}
