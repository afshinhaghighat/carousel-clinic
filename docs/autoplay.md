# Autoplay behavior

Autoplay is **off by default**. Turn it on with `autoplay` or `autoplay={{ interval: 4000 }}`.

## States

The carousel tracks two things:

- **playing**: rotation is switched on. The rotation button (always the first control) reads "Stop automatic slide show".
- **suspended**: rotation is on but temporarily held. The timer does not run.

| Situation | Effect | `onAutoplayChange` reason |
| --- | --- | --- |
| Mount with `autoplay` and no reduced-motion preference | playing | (no event; read `ref.getState()`) |
| Mount with `autoplay` and reduced motion | not playing | — |
| User presses the rotation button | toggles playing | `user` |
| Swipe, wheel, prev/next, dot or arrow key (with `stopOnInteraction`) | stops | `interaction` |
| Mouse enters the carousel (with `pauseOnHover`) | suspended until it leaves | `hover` |
| Keyboard focus enters, except on the rotation button (with `pauseOnFocus`) | suspended until focus leaves | `focus` |
| Browser tab hidden | suspended until visible | `visibility` |
| `autoplay` prop turned on/off | starts/stops | `prop` |
| Reduced motion turned on while playing | stops | `reduced-motion` |
| `ref.play()` / `ref.pause()` | starts/stops | `api` |

## Timing

- Each slide gets a **full interval**. The timer restarts whenever the active slide changes, for any reason, and whenever rotation resumes after a hold.
- Autoplay always wraps from the last slide to the first, even when `loop` is false.
- With fewer than two slides nothing rotates and no rotation button is shown.

## Why these rules

They follow the [WAI-ARIA carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and WCAG 2.2.2 (Pause, Stop, Hide):

- Moving content must be stoppable with a visible control.
- Focus inside the carousel holds rotation so content does not move under a keyboard or screen-reader user.
- When the user presses the rotation button, focus stays on it but rotation still runs, because the user explicitly asked for it.
- Reduced motion is respected by not auto-starting. The user can still start it.
- While rotating, the slides container has `aria-live="off"` so screen readers are not interrupted; when stopped it is `polite` so manual changes are announced.
