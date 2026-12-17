---
name: ds-design-review
description: Review a component, example, block or docs page for design quality (spacing, type, colour, motion, touch) and fix what fails.
---

# Design review

Use after building or changing anything visible, and when asked to polish or audit a surface.
Values live in `docs/research/web-style.md`; this skill is the checklist for applying them and for
the judgement calls the specification cannot encode. When a check exposes a missing or wrong
value, change the specification first, then the code. Sources are listed in
`docs/research/README.md`.

## 1. Look before judging

Open the surface in the docs preview at 375px and at desktop width, in light, dark and RTL. Fill
it with short, typical and very long content. Review what is rendered, not the class list.

## 2. Spacing and layout

- Proximity carries structure before borders do: the gap between groups is at least twice the
  gap inside a group. Add a container only when proximity cannot separate the groups.
- Every value comes from the spacing scale. A one-off value needs a reason in the specification.
- Nested radii are concentric: inner radius = outer radius − padding. Past 24px of padding treat
  the layers as separate surfaces.
- Icons sit optically, not mathematically: the icon side of a labelled control gets 2px less
  padding, and asymmetric glyphs are nudged toward their visual centre.
- Icons, avatars and icon buttons never shrink; text children get `min-w-0`; grid tracks use
  `minmax(0, 1fr)`. Full-height layouts use `dvh`.
- One primary action per view. More than three secondary actions move into a menu.
- Repeated cards must hold equivalent things. Never nest a card in a card.

## 3. Typography

- Use the role scale in the specification. Emphasis inside a role is one weight step, not a size.
- Text that wraps to three or more lines needs a line height of at least 1.4. Long-form text
  measures 60–75 characters.
- Titles and short centred text use `text-balance`; paragraphs use `text-pretty`. Interface text
  aligns to `start`.
- Numbers that change or align use `tabular-digits`. Prose numerals stay proportional.
- Field values are 16px on touch devices so iOS does not zoom.
- Copy uses `…`, curly quotes and a non-breaking space between a number and its unit.

## 4. Colour

- Only semantic roles, each fill with its matching text role. Measure the rendered pair: body
  text 4.5:1, large text and control boundaries, states and focus rings 3:1.
- One accent. A second hue appears only when two things must be told apart at a glance, and
  colour is never the only cue.
- Elevation uses the shadow scale; borders are for dividers, table cells, inputs and selection.

## 5. Motion

- Match frequency: an action repeated all day gets no animation, hover and list movement get an
  opacity or colour change at most, occasional overlays get the documented timing, and a rare
  moment may carry one expressive entrance.
- Keyboard-driven changes are immediate. Hover never moves the hovered element itself.
- Enter and exit ease out; movement on screen eases in-out; nothing eases in. Exits are shorter
  than entrances. Nothing enters from `scale(0)`.
- Transitions name their properties and prefer transform and opacity. Hover and toggle states use
  transitions so they retarget when interrupted; keyframes are for one-shot entrances.
- Overlays grow from their trigger. Staggers are capped so a long list does not delay reading.
- Reduced motion keeps opacity and colour and drops movement, scale and blur. Check both
  `DSProvider` preferences as well as the OS setting.
- Haptics follow the rules in the specification: touch only, opt-in, paired with a visible change.

## 6. Touch and focus

- Targets are at least 24px, 44px on touch; extend small marks with a pseudo-element that does
  not overlap its neighbours.
- Every `outline-none` has a visible focus replacement at 3:1. Scrolling overlays contain
  overscroll. Gestures have a tap and a keyboard alternative.

## 7. Generic patterns to remove

Flag these unless the brief asks for them: identical rounded cards with one soft shadow and a
gradient wash; a small uppercase label above every heading; an icon tile above every heading; a
fade-and-rise on every section or a hover lift on every card; a hero made of a big number, a
small label and a gradient accent; one coloured or italic word in a headline; arrows appended to
links; decorative numbering on things that are not a sequence. Every border, label and divider
must carry information. Before finishing an example or page, remove one decoration.

## 8. Report

List each finding with its file and line, the rule it breaks and the fix. Fix what the task
covers; name the rest. State which viewports, themes and motion preferences were checked.
