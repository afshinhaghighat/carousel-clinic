# Accessibility

carousel-clinic implements the [WAI-ARIA Authoring Practices carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) (basic variant, with grouped pagination buttons).

## Markup

```html
<section role="region" aria-roledescription="carousel" aria-label="Featured">
  <div class="cc-controls">
    <button aria-label="Stop automatic slide show">…</button>   <!-- only with autoplay -->
    <button aria-label="Previous slide" aria-controls="…-viewport" aria-disabled="true">…</button>
    <button aria-label="Next slide" aria-controls="…-viewport">…</button>
  </div>
  <div class="cc-viewport" tabindex="0" aria-live="polite">
    <div role="group" aria-roledescription="slide" aria-label="1 of 5">…</div>
    <div role="group" aria-roledescription="slide" aria-label="2 of 5" inert aria-hidden="true">…</div>
  </div>
  <div role="group" aria-label="Choose slide to display">
    <button aria-label="Slide 1 of 5" aria-current="true"></button>
    …
  </div>
</section>
```

## Keyboard

| Key | Where | Action |
| --- | --- | --- |
| `Tab` | anywhere | rotation button → previous → next → slides viewport → visible slide content → dots |
| `Enter` / `Space` | buttons | activate |
| `→` / `←` | slides viewport | next / previous (mirrored in RTL) |
| `Home` / `End` | slides viewport | first / last slide |

Arrow keys inside form fields in a slide are left alone.

## Focus and visibility

- Slides that are less than half visible get `inert` and `aria-hidden`, so `Tab` and the virtual cursor stay on what sighted users see.
- Disabled ends use `aria-disabled` instead of `disabled`, so focus is not lost when you reach the first or last slide.
- Focus rings use `:focus-visible` and a configurable `--cc-focus` color.
- Buttons have 40 px targets, dots have 24 px targets (WCAG 2.5.8).
- Windows High Contrast / forced colors get system colors for buttons and dots.

## Motion

- Autoplay never starts under `prefers-reduced-motion: reduce` (or `reducedMotion="always"`), and moves use instant scrolling.
- Rotation can always be stopped with the first control, and holds while focus is inside.
