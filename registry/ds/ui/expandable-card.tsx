'use client';

import { useId, type ReactNode, type Ref } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useIsPresent,
  useMotionTemplate,
  useMotionValue,
} from 'motion/react';
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  composeRenderProps,
  useLocale,
  type ButtonProps as AriaButtonProps,
  type DialogRenderProps,
} from 'react-aria-components';
import { useControllableState } from '@/registry/ds/hooks/use-controllable-state';
import { fluidTween, motionDurations } from '@/registry/ds/lib/motion';
import { useThemeScopeProps } from '@/registry/ds/lib/theme-scope';
import { tv } from '@/registry/ds/lib/utils';
import { ButtonGroupContext } from '@/registry/ds/ui/button';
import { useIcons, useLabels, useMotionPreference } from '@/registry/ds/ui/ds-provider';
import { IconButton } from '@/registry/ds/ui/icon-button';

const MotionModalOverlay = motion.create(ModalOverlay);
const MotionModal = motion.create(Modal);
const MotionHeading = motion.create(Heading);

export type ExpandableCardVariant = 'outline' | 'elevated' | 'soft';
export type ExpandableCardSize = 'md' | 'lg';
export type ExpandableCardLayout = 'cover' | 'stacked';

export interface ExpandableCardLabels {
  expand: string;
  close: string;
}

export const defaultExpandableCardLabels: ExpandableCardLabels = {
  expand: 'View details',
  close: 'Close details',
};

export const expandableCardStyles = tv({
  slots: {
    trigger: [
      'group/expandable-card focus-ring no-tap-highlight relative block w-full min-w-0 cursor-pointer rounded-container text-start text-on-surface outline-none',
      'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
    ],
    card: [
      'relative flex h-full min-w-0 flex-col overflow-hidden rounded-container',
      'transition-shadow duration-250 group-data-[hovered]/expandable-card:shadow-md forced-colors:border',
    ],
    face: 'relative flex min-w-0 flex-auto flex-col',
    media: 'relative block aspect-[16/10] shrink-0 overflow-hidden bg-neutral-soft',
    image: 'block size-full [&>img]:size-full [&>img]:object-cover',
    heading: 'relative flex min-w-0 flex-col items-start gap-2 p-5',
    eyebrow: 'block text-xs font-medium text-on-surface-variant',
    title: 'block text-xl font-semibold tracking-tight wrap-break-word text-on-surface',
    description: 'block text-sm text-on-surface-variant',
    scrim:
      'pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-transparent to-media-surface/95 to-[10rem] forced-colors:bg-canvas',
    cue: 'mt-auto flex items-center justify-between gap-4 px-5 pt-2 pb-5 text-sm font-medium',
    arrow:
      'flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-soft [&>svg]:size-4',
    spotlight:
      'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-250 group-data-[hovered]/expandable-card:opacity-100 forced-colors:hidden',
    overlay:
      'fixed inset-0 z-50 flex h-(--visual-viewport-height) items-center justify-center p-0 sm:p-8',
    backdrop: 'absolute inset-0 bg-backdrop',
    surface:
      'relative flex h-full w-full min-w-0 flex-col overflow-hidden bg-surface-overlay text-on-surface shadow-lg sm:h-auto sm:max-h-full sm:rounded-dialog forced-colors:border',
    dialog: 'relative flex min-h-0 flex-auto flex-col outline-none',
    scroll:
      'min-h-0 flex-auto overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
    content: 'border-t border-outline-subtle px-6 py-6 text-sm text-on-surface-variant sm:px-8',
    close:
      'absolute inset-e-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 rounded-full bg-surface-overlay text-on-surface shadow-sm',
  },
  variants: {
    variant: {
      outline: { card: 'bg-surface-raised inset-ring inset-ring-outline-subtle' },
      elevated: { card: 'bg-surface-raised shadow-sm' },
      soft: { card: 'bg-neutral-soft' },
    },
    size: {
      md: { surface: 'sm:max-w-2xl' },
      lg: { surface: 'sm:max-w-4xl' },
    },
    layout: {
      stacked: {},
      cover: {
        face: 'isolate justify-end bg-media-surface text-on-media-surface',
        media: 'absolute inset-0 aspect-auto size-full',
        heading: 'isolate pt-40 pb-3',
        eyebrow: 'text-on-media-surface',
        title: 'max-w-[12ch] text-2xl leading-tight text-on-media-surface',
        description: 'max-w-[32ch] text-on-media-surface',
        cue: 'relative mt-0 bg-media-surface/95 pt-2 text-on-media-surface',
        arrow: 'size-9 border border-on-media-surface/30 bg-media-surface/20 backdrop-blur-md',
      },
    },
    expanded: {
      true: {
        media: 'aspect-[2/1]',
        heading: 'px-6 py-6 sm:px-8',
      },
      false: {},
    },
    motion: {
      spatial: {
        image:
          'transition-transform duration-350 ease-fluid group-data-[hovered]/expandable-card:scale-[1.04] group-data-[expanded]/expandable-card:scale-100 motion-reduce:transform-none',
        arrow:
          'transition-transform duration-250 ease-fluid group-data-[hovered]/expandable-card:rotate-[-35deg] rtl:group-data-[hovered]/expandable-card:rotate-[35deg] motion-reduce:transform-none',
      },
      fade: {},
      none: { card: 'transition-none', spotlight: 'hidden' },
    },
  },
  compoundVariants: [
    {
      layout: 'cover',
      expanded: false,
      class: { face: 'aspect-[3/4] min-h-104', card: 'inset-ring-on-media-surface/20' },
    },
    {
      layout: 'cover',
      expanded: true,
      class: {
        face: 'aspect-[4/3] min-h-88 shrink-0 sm:aspect-[16/9]',
        heading: 'px-6 pt-40 pb-6 sm:px-8',
      },
    },
  ],
  defaultVariants: {
    variant: 'outline',
    size: 'md',
    layout: 'stacked',
    expanded: false,
    motion: 'spatial',
  },
});

export interface ExpandableCardProps extends Omit<
  AriaButtonProps,
  'title' | 'children' | 'onPress' | 'isPending' | 'style'
> {
  title: string;
  description?: string;
  eyebrow?: string;
  media?: ReactNode;
  layout?: ExpandableCardLayout;
  variant?: ExpandableCardVariant;
  size?: ExpandableCardSize;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  labels?: Partial<ExpandableCardLabels>;
  dialogClassName?: string;
  children: ReactNode | ((props: DialogRenderProps) => ReactNode);
  ref?: Ref<HTMLButtonElement>;
}

interface CardFaceProps {
  title: string;
  description?: string;
  eyebrow?: string;
  media?: ReactNode;
  layout: ExpandableCardLayout;
  cue?: ReactNode;
  id: string;
  expanded?: boolean;
  spatial: boolean;
}

function CardFace({
  title,
  description,
  eyebrow,
  media,
  layout,
  cue,
  id,
  expanded = false,
  spatial,
}: CardFaceProps) {
  const styles = expandableCardStyles({ expanded, layout });
  const transition = fluidTween(motionDurations.slow);
  const HeadingContainer = expanded ? motion.div : motion.span;
  const Face = expanded ? motion.div : motion.span;

  return (
    <Face layout={spatial} data-slot="expandable-card-face" className={styles.face()}>
      {media != null ? (
        <motion.span
          layoutId={spatial ? `${id}-media` : undefined}
          transition={transition}
          data-slot="expandable-card-media"
          className={styles.media()}
        >
          <span
            data-slot="expandable-card-image"
            className={expandableCardStyles({ motion: spatial ? 'spatial' : 'none' }).image()}
          >
            {media}
          </span>
        </motion.span>
      ) : null}
      <HeadingContainer
        layout={spatial ? 'position' : false}
        className={styles.heading()}
        data-slot="expandable-card-heading"
      >
        {layout === 'cover' ? (
          <span aria-hidden="true" data-slot="expandable-card-scrim" className={styles.scrim()} />
        ) : null}
        {eyebrow ? (
          <motion.span
            layout={spatial ? 'position' : false}
            layoutId={spatial ? `${id}-eyebrow` : undefined}
            transition={transition}
            data-slot="expandable-card-eyebrow"
            className={styles.eyebrow()}
          >
            {eyebrow}
          </motion.span>
        ) : null}
        {expanded ? (
          <MotionHeading
            slot="title"
            layout={spatial ? 'position' : false}
            layoutId={spatial ? `${id}-title` : undefined}
            transition={transition}
            data-slot="expandable-card-title"
            className={styles.title()}
          >
            {title}
          </MotionHeading>
        ) : (
          <motion.span
            layout={spatial ? 'position' : false}
            layoutId={spatial ? `${id}-title` : undefined}
            transition={transition}
            data-slot="expandable-card-title"
            className={styles.title()}
          >
            {title}
          </motion.span>
        )}
        {description ? (
          <motion.span
            id={expanded ? `${id}-detail-description` : undefined}
            layout={spatial ? 'position' : false}
            layoutId={spatial ? `${id}-description` : undefined}
            transition={transition}
            data-slot="expandable-card-description"
            className={styles.description()}
          >
            {description}
          </motion.span>
        ) : null}
      </HeadingContainer>
      {cue}
    </Face>
  );
}

interface CardDetailProps extends CardFaceProps {
  size: ExpandableCardSize;
  closeLabel: string;
  className?: string;
  onOpenChange: (isOpen: boolean) => void;
  children: ExpandableCardProps['children'];
}

function CardDetail({
  size,
  closeLabel,
  className,
  onOpenChange,
  children,
  ...face
}: CardDetailProps) {
  const isPresent = useIsPresent();
  const { direction, locale } = useLocale();
  const themeScope = useThemeScopeProps();
  const { effectsEnabled, spatialEnabled } = useMotionPreference();
  const icons = useIcons();
  const styles = expandableCardStyles({ size });
  const duration = effectsEnabled
    ? spatialEnabled
      ? motionDurations.slow
      : motionDurations.fast
    : 0;
  const transition = fluidTween(duration);

  return (
    <MotionModalOverlay
      isOpen
      isExiting={!isPresent}
      isDismissable
      onOpenChange={onOpenChange}
      dir={direction}
      lang={locale}
      {...themeScope}
      layoutRoot
      data-slot="expandable-card-overlay"
      className={styles.overlay()}
    >
      <motion.div
        aria-hidden="true"
        data-slot="expandable-card-backdrop"
        className={styles.backdrop()}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={transition}
      />
      <MotionModal
        layoutId={face.spatial ? `${face.id}-surface` : undefined}
        data-slot="expandable-card-surface"
        data-size={size}
        className={styles.surface({ className })}
        initial={{ opacity: face.spatial ? 1 : 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: face.spatial ? 1 : 0 }}
        transition={transition}
      >
        <ButtonGroupContext value={null}>
          <AriaDialog
            aria-describedby={face.description ? `${face.id}-detail-description` : undefined}
            data-slot="expandable-card-dialog"
            className={styles.dialog()}
          >
            {({ close }) => (
              <>
                <motion.div
                  layoutScroll
                  data-slot="expandable-card-scroll"
                  className={styles.scroll()}
                >
                  <CardFace {...face} expanded />
                  <motion.div
                    layout={spatialEnabled ? 'position' : false}
                    data-slot="expandable-card-content"
                    className={styles.content()}
                    initial={{ opacity: 0, y: spatialEnabled ? 12 : 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 0 }}
                    transition={{
                      ...fluidTween(effectsEnabled ? motionDurations.fast : 0),
                      delay: isPresent && spatialEnabled ? 0.1 : 0,
                    }}
                  >
                    {typeof children === 'function' ? children({ close }) : children}
                  </motion.div>
                </motion.div>
                <IconButton
                  aria-label={closeLabel}
                  icon={<icons.close />}
                  onPress={close}
                  variant="soft"
                  tone="neutral"
                  className={styles.close()}
                />
              </>
            )}
          </AriaDialog>
        </ButtonGroupContext>
      </MotionModal>
    </MotionModalOverlay>
  );
}

export function ExpandableCard({
  title,
  description,
  eyebrow,
  media,
  layout: layoutProp = 'cover',
  variant = 'outline',
  size = 'md',
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpenChange,
  labels,
  className,
  dialogClassName,
  children,
  isDisabled,
  ...props
}: ExpandableCardProps) {
  const id = useId();
  const [isOpen, setOpen] = useControllableState(isOpenProp, defaultOpen, onOpenChange);
  const { spatialEnabled, effectsEnabled, decorativeEnabled } = useMotionPreference();
  const t = useLabels('expandableCard', defaultExpandableCardLabels, labels);
  const icons = useIcons();
  const motionMode = spatialEnabled ? 'spatial' : effectsEnabled ? 'fade' : 'none';
  const layout = media == null ? 'stacked' : layoutProp;
  const styles = expandableCardStyles({ variant, layout, motion: motionMode });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const light =
    layout === 'cover'
      ? 'light-dark(var(--inverse-on-surface), var(--on-surface))'
      : 'var(--on-surface)';
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${pointerX}px ${pointerY}px, color-mix(in oklab, ${light} 12%, transparent), transparent 70%)`;
  const face = { id, title, description, eyebrow, media, layout, spatial: spatialEnabled };

  return (
    <LayoutGroup id={id}>
      <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
        <AriaButton
          {...props}
          isDisabled={isDisabled}
          data-slot="expandable-card"
          data-variant={variant}
          data-layout={layout}
          data-expanded={isOpen || undefined}
          data-motion={motionMode}
          className={composeRenderProps(className, (className) => styles.trigger({ className }))}
        >
          <motion.span
            layoutId={spatialEnabled ? `${id}-surface` : undefined}
            transition={fluidTween(motionDurations.slow)}
            data-slot="expandable-card-preview"
            className={styles.card()}
            onPointerMove={(event) => {
              if (!decorativeEnabled || isDisabled || event.pointerType !== 'mouse') return;
              const box = event.currentTarget.getBoundingClientRect();
              pointerX.set(event.clientX - box.left);
              pointerY.set(event.clientY - box.top);
            }}
          >
            <CardFace
              {...face}
              cue={
                <span data-slot="expandable-card-cue" className={styles.cue()}>
                  {t.expand}
                  <span className={styles.arrow()}>
                    <icons.arrowForward className="rtl:-scale-x-100" />
                  </span>
                </span>
              }
            />
            {decorativeEnabled && !isDisabled ? (
              <motion.span
                aria-hidden="true"
                data-slot="expandable-card-spotlight"
                className={styles.spotlight()}
                style={{ background: spotlight }}
              />
            ) : null}
          </motion.span>
        </AriaButton>
        <AnimatePresence>
          {isOpen ? (
            <CardDetail
              key="detail"
              {...face}
              size={size}
              closeLabel={t.close}
              className={dialogClassName}
              onOpenChange={setOpen}
            >
              {children}
            </CardDetail>
          ) : null}
        </AnimatePresence>
      </DialogTrigger>
    </LayoutGroup>
  );
}
