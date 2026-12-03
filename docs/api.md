# API reference

```ts
import { Carousel, Slide, type CarouselHandle } from 'carousel-clinic';
import 'carousel-clinic/styles.css';
```

`Carousel.Slide` and `Slide` are the same component.

## `<Carousel>` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Accessible name of the carousel region. Required unless `aria-labelledby` is set. |
| `aria-labelledby` | `string` | — | Id of a visible heading that names the carousel. |
| `children` | `ReactNode` | — | `<Carousel.Slide>` elements. Any other child is wrapped as a slide automatically. |
| `defaultIndex` | `number` | `0` | Starting slide (uncontrolled). The carousel jumps there without animation on mount. |
| `index` | `number` | — | Controlled active slide. Pair with `onIndexChange`. |
| `onIndexChange` | `(index: number) => void` | — | Called with the new index on every change. |
| `onSlideChange` | `(e: SlideChangeEvent) => void` | — | Called once per active-slide change, with the reason. See [events](./events.md). |
| `onSettle` | `(e: SettleEvent) => void` | — | Called when a scroll comes to rest. |
| `onAutoplayChange` | `(e: AutoplayChangeEvent) => void` | — | Called when rotation starts, stops, is held or resumes. |
| `autoplay` | `boolean \| AutoplayOptions` | `false` | Turn on rotation. See [autoplay](./autoplay.md). |
| `loop` | `boolean` | `false` | Wrap previous/next and arrow keys at the ends. Autoplay always wraps. |
| `dir` | `'ltr' \| 'rtl'` | inherited | Text direction. When omitted the computed CSS `direction` is used. |
| `reducedMotion` | `'system' \| 'always' \| 'never'` | `'system'` | `system` follows `prefers-reduced-motion`. |
| `controls` | `boolean` | `true` | Render previous/next buttons and, with autoplay, the rotation button. |
| `pagination` | `boolean` | `true` | Render one pagination button per slide. |
| `labels` | `Partial<CarouselLabels>` | English | Override built-in strings (see below). |
| `id`, `className`, `style` | | | Applied to the root `<section>`. Use `style` to set `--cc-*` variables. |

### `AutoplayOptions`

| Option | Default | Description |
| --- | --- | --- |
| `interval` | `5000` | Milliseconds each slide stays before advancing. |
| `pauseOnHover` | `true` | Hold rotation while a mouse is over the carousel. |
| `pauseOnFocus` | `true` | Hold rotation while keyboard focus is inside (except on the rotation button). |
| `stopOnInteraction` | `true` | Stop rotation for good after a swipe, wheel, button, dot or key press. |

### `CarouselLabels`

| Key | Default |
| --- | --- |
| `previous` | `Previous slide` |
| `next` | `Next slide` |
| `play` | `Start automatic slide show` |
| `pause` | `Stop automatic slide show` |
| `pagination` | `Choose slide to display` |
| `goTo(n, count)` | `` `Slide ${n} of ${count}` `` |
| `slide(n, count)` | `` `${n} of ${count}` `` |

`defaultLabels` is exported if you want to extend it.

## `<Carousel.Slide>` props

| Prop | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable id used in events and `goTo('id')`. Defaults to the React `key`, then `slide-<n>`. |
| `label` | `string` | Accessible label; defaults to `labels.slide(n, count)`. |
| `width` | `string \| number` | Slide width. Numbers are px. Sets `--cc-slide-size` for that slide. |
| `className`, `style` | | Applied to the slide wrapper. |

## Ref handle (`CarouselHandle`)

```tsx
const ref = useRef<CarouselHandle>(null);
<Carousel ref={ref} label="…">…</Carousel>

ref.current.next();          // reason 'api'
ref.current.prev();
ref.current.goTo(3);         // by index
ref.current.goTo('pricing'); // by slide id
ref.current.play();
ref.current.pause();
ref.current.getState();      // { index, id, count, playing, suspended, reducedMotion, dir }
ref.current.viewport;        // the scroll-snap element
```

## Types

```ts
type SlideChangeReason = 'next' | 'prev' | 'pagination' | 'keyboard' | 'scroll' | 'autoplay' | 'api';
interface SlideChangeEvent { index: number; previousIndex: number; id: string; reason: SlideChangeReason }
interface SettleEvent { index: number; id: string }
type AutoplayChangeReason = 'user' | 'interaction' | 'focus' | 'hover' | 'visibility' | 'reduced-motion' | 'prop' | 'api';
interface AutoplayChangeEvent { playing: boolean; suspended: boolean; reason: AutoplayChangeReason }
```

## CSS custom properties

Set on `.cc-root` (or any ancestor, or via the `style` prop).

| Variable | Default | Purpose |
| --- | --- | --- |
| `--cc-slide-size` | `100%` | Default slide width |
| `--cc-gap` | `12px` | Space between slides |
| `--cc-radius` | `12px` | Viewport corner radius |
| `--cc-control-size` | `40px` | Prev/next button size |
| `--cc-control-bg` / `--cc-control-fg` | white / near-black | Button colors |
| `--cc-control-shadow` | soft shadow | Button shadow |
| `--cc-focus` | `#2f6feb` | Focus ring |
| `--cc-dot-size` | `10px` | Pagination dot size |
| `--cc-dot` / `--cc-dot-active` | grey / near-black | Dot colors |

## Class names

`cc-root`, `cc-controls`, `cc-button`, `cc-rotation`, `cc-prev`, `cc-next`, `cc-viewport`, `cc-slide`, `cc-pagination`, `cc-dot`.
State attributes: `[data-dir]`, `[data-playing]`, `[data-reduced-motion]` on the root; `[data-active]` on the active slide; `[aria-current="true"]` on the active dot.
