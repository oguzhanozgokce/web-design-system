import { expectNoA11yViolations, renderWithDS } from '@/test/utils';
import { HoldToConfirmButton } from '@/registry/ds/ui/hold-to-confirm-button';

function pointer(element: Element, type: string) {
  const rect = element.getBoundingClientRect();
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
      button: 0,
      width: 1,
      height: 1,
      pressure: 0.5,
      detail: 1,
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    }),
  );
}

describe('HoldToConfirmButton', () => {
  it('confirms once after the full hold and not when released early', async () => {
    const onConfirm = vi.fn();
    const screen = await renderWithDS(
      <HoldToConfirmButton duration={200} onConfirm={onConfirm}>
        Hold to delete
      </HoldToConfirmButton>,
    );
    const button = screen.getByRole('button', { name: 'Hold to delete' });
    const element = button.element();
    pointer(element, 'pointerdown');
    await expect.element(button).toHaveAttribute('data-holding');
    pointer(element, 'pointerup');
    await expect.element(button).not.toHaveAttribute('data-holding');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(onConfirm).not.toHaveBeenCalled();

    pointer(element, 'pointerdown');
    await expect.element(button).toHaveAttribute('data-confirmed');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    pointer(element, 'pointerup');
    await expect.element(button).not.toHaveAttribute('data-confirmed');
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('stays pending while an async confirmation runs and ignores another hold', async () => {
    let finish = () => {};
    const onConfirm = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const screen = await renderWithDS(
      <HoldToConfirmButton duration={50} onConfirm={onConfirm}>
        Hold to delete
      </HoldToConfirmButton>,
    );
    const button = screen.getByRole('button', { name: 'Hold to delete' });
    const element = button.element();
    pointer(element, 'pointerdown');
    await expect.element(button).toHaveAttribute('data-pending');
    pointer(element, 'pointerup');
    pointer(element, 'pointerdown');
    await new Promise((resolve) => setTimeout(resolve, 150));
    pointer(element, 'pointerup');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    finish();
    await expect.element(button).not.toHaveAttribute('data-pending');
  });

  it('confirms at once for assistive activation and describes the hold', async () => {
    const onConfirm = vi.fn();
    for (const options of [{}, { dark: true }, { locale: 'ar' }]) {
      const screen = await renderWithDS(
        <HoldToConfirmButton
          duration={5000}
          onConfirm={onConfirm}
          labels={{ hint: 'Keep pressing to delete' }}
        >
          Hold to delete
        </HoldToConfirmButton>,
        options,
      );
      const button = screen.getByRole('button', { name: 'Hold to delete' });
      await expect.element(button).toHaveAccessibleDescription('Keep pressing to delete');
      await expectNoA11yViolations(screen.container);
      await screen.unmount();
    }
    const screen = await renderWithDS(
      <HoldToConfirmButton duration={5000} onConfirm={onConfirm}>
        Hold to delete
      </HoldToConfirmButton>,
    );
    (screen.getByRole('button').element() as HTMLElement).click();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
