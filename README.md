# Carousel Clinic

[![CI](https://github.com/afshinhaghighat/carousel-clinic/actions/workflows/ci.yml/badge.svg)](https://github.com/afshinhaghighat/carousel-clinic/actions/workflows/ci.yml)
[![Pages](https://github.com/afshinhaghighat/carousel-clinic/actions/workflows/pages.yml/badge.svg)](https://afshinhaghighat.github.io/carousel-clinic/)
[![License](https://img.shields.io/github/license/afshinhaghighat/carousel-clinic)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-3178c6?logo=typescript&logoColor=white)](./src/types.ts)

**An accessible React carousel built on native CSS scroll snap, plus an interactive lab for testing how it behaves.**

**[Live demo →](https://afshinhaghighat.github.io/carousel-clinic/)** · [Storybook](https://afshinhaghighat.github.io/carousel-clinic/storybook/) · [Docs](./docs/README.md)

[![Carousel Clinic demo](./docs/screenshots/demo-hero.png)](https://afshinhaghighat.github.io/carousel-clinic/)

## What it is

`carousel-clinic` is a small (≈6 KB gzipped, zero dependencies) React component for slide shows, product galleries and card rails. It is built for the things carousels usually get wrong:

- **Native scrolling.** Swipe, trackpad, mouse wheel and scrollbar all work with the browser's own physics. Buttons, dots and keyboard drive the same scroll position, so nothing drifts out of sync.
- **Accessible by default.** WAI-ARIA carousel pattern, labeled controls, arrow-key navigation, a rotation control that comes first, off-screen slides made `inert`, live-region announcements only when not rotating.
- **Autoplay that respects people.** Off by default, never starts under `prefers-reduced-motion`, holds on hover and focus, stops after manual interaction.
- **RTL and mixed widths.** Mirrors layout, arrows and keys in right-to-left languages; slides can have any width.
- **Resize-safe.** The active slide stays in place when the viewport changes size.
- **Typed API.** Props, events with reasons, and an imperative ref handle, all in TypeScript.

The **[live demo](https://afshinhaghighat.github.io/carousel-clinic/)** shows every capability in context (a card rail, a mixed-width gallery, custom thumbnail controls, a Persian RTL rail and autoplay with a live decision log), and ends in **the clinic**: a test bench where you change slide count, widths, direction, loop, autoplay and reduced motion, then watch the live state, a heart-monitor of events and a timestamped event log while you poke at the carousel.

[![The clinic](./docs/screenshots/demo-clinic.png)](https://afshinhaghighat.github.io/carousel-clinic/#clinic)

[![The Persian RTL rail, set in Lahzeh](./docs/screenshots/demo-rtl.png)](https://afshinhaghighat.github.io/carousel-clinic/#showcase)

## Who it's for

Developers who need a carousel that passes an accessibility review, works on touch devices without a gesture library, and behaves predictably enough to write tests against.

## Install

```bash
npm install carousel-clinic
```

React 18 or 19 is required as a peer dependency.

## Quick start

```tsx
import { Carousel } from 'carousel-clinic';
import 'carousel-clinic/styles.css';

const photos = [
  { id: 'lake', src: '/lake.jpg', alt: 'Lake at dawn' },
  { id: 'dunes', src: '/dunes.jpg', alt: 'Sand dunes' },
  { id: 'forest', src: '/forest.jpg', alt: 'Forest trail' },
];

export function Gallery() {
  return (
    <Carousel
      label="Featured places"
      autoplay={{ interval: 4000 }}
      loop
      onSlideChange={(e) => console.log(`slide ${e.index} (${e.id}) via ${e.reason}`)}
    >
      {photos.map((p) => (
        <Carousel.Slide key={p.id} id={p.id}>
          <img src={p.src} alt={p.alt} style={{ width: '100%', display: 'block' }} />
        </Carousel.Slide>
      ))}
    </Carousel>
  );
}
```

**Expected result:** a full-width slide show with a pause button (top corner), previous/next buttons, and three dots. It advances every 4 seconds, holds while you hover or tab into it, and stops when you swipe or press a control. The console prints lines like:

```
slide 1 (dunes) via autoplay
slide 2 (forest) via next
slide 1 (dunes) via scroll
```

A runnable version lives in [`examples/basic`](./examples/basic).

## How it works

```
 swipe / wheel / scrollbar ──► native scroll ──► nearest snap point ──► active index ──► dots, buttons, events
 buttons / dots / keys / ref ──► scrollTo(slide) ─┘
```

1. Slides sit in a horizontal flex container with `scroll-snap-type: x mandatory`. Each slide snaps at its leading edge.
2. On every animation frame during a scroll, the carousel measures which slide's leading edge is closest to the viewport's leading edge. That slide is active.
3. Commands (buttons, dots, keys, autoplay, `ref.goTo`) set the active index immediately and smooth-scroll to the slide. Intermediate slides passing by during that animation are ignored, so each command produces exactly one `onSlideChange`.
4. When the scroll ends (`scrollend`, or a 150 ms fallback) the carousel checks the final position and fires `onSettle`.
5. A `ResizeObserver` re-aligns the active slide instantly when the width changes. An `IntersectionObserver` marks slides that are less than half visible as `inert`.

Read [events and timing](./docs/events.md) for the exact firing rules.

## Common recipes

```tsx
// Peek at the next slide
<Carousel label="Cards" style={{ '--cc-slide-size': '85%' } as React.CSSProperties}>…</Carousel>

// Three per view
<Carousel label="Cards" style={{ '--cc-slide-size': 'calc((100% - 2 * var(--cc-gap)) / 3)' } as React.CSSProperties}>…</Carousel>

// Mixed widths
<Carousel.Slide width="60%">…</Carousel.Slide>
<Carousel.Slide width={320}>…</Carousel.Slide>

// Right-to-left
<Carousel dir="rtl" label="اسلایدها" labels={{ next: 'بعدی', previous: 'قبلی' }}>…</Carousel>

// Controlled
const [index, setIndex] = useState(0);
<Carousel label="Steps" index={index} onIndexChange={setIndex}>…</Carousel>

// Your own controls
const ref = useRef<CarouselHandle>(null);
<Carousel ref={ref} label="Hero" controls={false} pagination={false}>…</Carousel>
<button onClick={() => ref.current?.goTo('pricing')}>See pricing</button>
```

## API at a glance

| Prop | Default | |
| --- | --- | --- |
| `label` / `aria-labelledby` | — | Accessible name (one is required) |
| `autoplay` | `false` | `true` or `{ interval, pauseOnHover, pauseOnFocus, stopOnInteraction }` |
| `loop` | `false` | Wrap at the ends |
| `dir` | inherited | `'ltr'` or `'rtl'` |
| `reducedMotion` | `'system'` | `'system'`, `'always'` or `'never'` |
| `defaultIndex` / `index` | `0` | Uncontrolled start / controlled index |
| `controls`, `pagination` | `true` | Show built-in buttons and dots |
| `labels` | English | Translate any string |
| `onSlideChange`, `onSettle`, `onAutoplayChange`, `onIndexChange` | | Events |

Full reference: [docs/api.md](./docs/api.md). Ref handle: `next()`, `prev()`, `goTo(indexOrId)`, `play()`, `pause()`, `getState()`, `viewport`.

## Documentation

- [API reference](./docs/api.md)
- [Embedding guide](./docs/embedding.md) (sizing, theming, SSR / Next.js)
- [Autoplay behavior](./docs/autoplay.md)
- [Events and timing](./docs/events.md)
- [RTL guide](./docs/rtl.md)
- [Accessibility](./docs/accessibility.md)
- [Acceptance checks](./docs/acceptance.md)

## Browser support

All evergreen browsers with CSS scroll snap: Chrome/Edge 69+, Firefox 68+, Safari 11+. `scrollend` is used where available (Chrome 114+, Firefox 109+) with a timer fallback elsewhere.

## Known limitations

- **One dot per slide.** Pagination is per slide, not per "page". With several slides per view, the last few dots share the final scroll position.
- **End of a mixed-width rail.** Slides that can never reach the leading edge share the last snap point. Going to one of them keeps it active if it is fully visible; a manual swipe to the end selects the last slide.
- **No infinite (cloned) loop.** `loop` jumps from the last slide back to the first with a normal scroll rather than continuing seamlessly.
- **Horizontal only.** There is no vertical mode yet.
- **Direction is read once.** If your page switches direction at runtime without re-mounting, pass `dir` explicitly.

## Develop

```bash
git clone https://github.com/afshinhaghighat/carousel-clinic.git
cd carousel-clinic
npm ci
npm run dev           # demo + clinic at http://localhost:5173
npm run storybook     # stories at http://localhost:6006
npm test              # unit tests
npm run test:e2e      # Playwright (run `npx playwright install chromium` once)
npm run build         # library -> dist/
npm run smoke         # install the packed library into a clean project
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the [changelog](./CHANGELOG.md).

## Credits

Persian text in the lab and Storybook is set in [Lahzeh](https://fontiran.com) by Hossein Heidari,
a variable Persian-Latin typeface used under license and self-hosted in `lab/fonts/lahzeh/`. The font
is only part of the demo site, not the npm package.

## Changelog and versions

Every merged change is logged in [CHANGELOG.md](CHANGELOG.md), and each version is tagged with a [GitHub release](https://github.com/afshinhaghighat/carousel-clinic/releases). Fixes are patch releases and new features are minor releases; while the version is 0.x, a breaking change is a minor release marked **Breaking:** in the changelog. Each pull request adds a changeset (`npx changeset`); see [RELEASING.md](RELEASING.md).

## License

[MIT](./LICENSE) © [Afshin Haghighatnia](https://afshin.dev)
