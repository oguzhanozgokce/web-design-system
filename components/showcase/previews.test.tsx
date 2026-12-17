import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { galleryPreviews } from '@/components/showcase/previews';

function Previews() {
  return (
    <div className="grid grid-cols-2 gap-4 bg-canvas p-4">
      {Object.entries(galleryPreviews).map(([name, Preview]) => (
        <div key={name} data-preview={name} className="flex justify-center">
          <Preview />
        </div>
      ))}
    </div>
  );
}

function entrancesRunning() {
  return document
    .getAnimations()
    .filter(
      (animation) =>
        animation.playState === 'running' &&
        animation.effect?.getComputedTiming().endTime !== Infinity,
    ).length;
}

describe('Gallery previews', () => {
  it('has no accessibility violations in light, dark and RTL', async () => {
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(<Previews />, options);
      await expect.element(screen.getByRole('button', { name: 'Save' }).first()).toBeVisible();
      await expect.poll(entrancesRunning).toBe(0);
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
  });
});
