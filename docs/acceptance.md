# Acceptance checks

Each check can be reproduced by hand in the [clinic section of the live demo](https://afshinhaghighat.github.io/carousel-clinic/#clinic) and runs automatically in CI.

| # | Check | Automated in |
| --- | --- | --- |
| 1 | Keyboard users can move between slides and pause autoplay | `e2e/carousel.spec.ts` › *keyboard users…*, *the rotation control…*; `tests/Carousel.test.tsx` › autoplay |
| 2 | Manual swipes update pagination | `e2e/carousel.spec.ts` › *manual swipes update pagination* |
| 3 | After resize, the active indicator and visible slide agree | `e2e/carousel.spec.ts` › *after resize…* (full and mixed widths) |
| 4 | RTL mirrors layout and navigation | `e2e/carousel.spec.ts` › *RTL mirrors…* |
| 5 | Reduced motion keeps autoplay off | `e2e/carousel.spec.ts` › *reduced motion…*; unit tests |
| 6 | Off-screen slides cannot be tabbed into | `e2e/carousel.spec.ts` › *off-screen slides are inert* |
| 7 | Quickstart works from a clean install | `scripts/smoke-consumer.mjs` (`npm run smoke`) |

## Run them locally

```bash
git clone https://github.com/afshinhaghighat/carousel-clinic.git
cd carousel-clinic
npm ci
npm test                 # unit tests (Vitest + Testing Library)
npx playwright install chromium   # first time only
npm run test:e2e         # builds the lab and runs Playwright on desktop + Pixel 7
npm run smoke            # packs the library and installs it into a clean project
```

Expected output (abridged):

```
 Test Files  2 passed (2)
      Tests  27 passed (27)

  18 passed (12.4s)

✓ types resolve in a strict NodeNext project
✓ ESM import, CJS require, styles.css export and SSR all work
```

## By hand

1. **Keyboard.** Open the clinic. Press `Tab` until the slides have a focus ring. The inspector shows `autoplay: suspended`. Press `→` twice: the third dot is active and slide 3 is in view; autoplay shows `stopped`. Press `End`, then `Home`.
2. **Swipe.** On a phone (or with a trackpad) swipe the slides. The dot follows during the gesture; the log shows `slidechange … · scroll` followed by `settle`.
3. **Resize.** Click the third dot, then drag the window narrower and wider. Slide 3 stays aligned and the third dot stays active. Repeat with *Mixed widths*.
4. **RTL.** Choose *RTL*. Slide 1 sits on the right, the next button is on the left, and `←` moves forward.
5. **Reduced motion.** Choose *Reduced motion → Always*. Autoplay stops with reason `reduced-motion`, and button presses jump instantly.
