# Events and timing

The carousel uses native scrolling. The **active slide** is the one whose leading edge (left in LTR, right in RTL) is closest to the viewport's leading edge. When the viewport is scrolled all the way to the end, the active slide is the last one, unless a command targeted a slide that is already fully visible there.

## `onSlideChange(event)`

Fires **exactly once per change** of the active slide, never for a no-op.

| Trigger | When it fires | `reason` |
| --- | --- | --- |
| Next / previous button | Synchronously on click, before the scroll animation starts | `next` / `prev` |
| Pagination dot | Synchronously on click | `pagination` |
| Arrow keys, Home, End | Synchronously on keydown | `keyboard` |
| Autoplay tick | When the interval elapses | `autoplay` |
| `ref.next/prev/goTo`, controlled `index` | Synchronously on call | `api` |
| Swipe, trackpad, wheel, scrollbar, `scrollTo` | During the scroll, on the animation frame where a different slide becomes nearest | `scroll` |

While a command's smooth scroll is in flight, intermediate slides passing by do **not** fire events. If the user grabs the carousel mid-animation, tracking switches back to scroll mode immediately.

`onIndexChange(index)` fires right after `onSlideChange`, with the same index.

## `onSettle(event)`

Fires when scrolling stops: on the `scrollend` event where supported, otherwise 150 ms after the last `scroll` event. At settle time the carousel double-checks the active slide against the final position and fires a corrective `onSlideChange` (reason `scroll`) if they disagree. This is the right place to lazy-load neighbors or log analytics.

Commands that do not move the viewport (for example going to a slide that is already fully visible at the end) do not produce a settle event.

## `onAutoplayChange(event)`

Fires when `playing` or `suspended` changes. See [autoplay](./autoplay.md) for every reason.

## Typical sequences

Clicking **Next** from slide 0 while autoplay runs (mouse user):

```
autoplay   { playing: true,  suspended: true,  reason: 'hover' }   // pointer entered
autoplay   { playing: false, suspended: false, reason: 'interaction' }
slidechange { index: 1, previousIndex: 0, reason: 'next' }          // same tick as the click
settle     { index: 1 }                                              // ~300-500 ms later
```

Swiping from slide 0 to slide 2:

```
autoplay    { playing: false, reason: 'interaction' }  // on touchstart
slidechange { index: 1, reason: 'scroll' }               // mid-gesture
slidechange { index: 2, reason: 'scroll' }
settle      { index: 2 }
```

## Resize

On a width change the carousel re-aligns the active slide instantly (no animation) and does not fire `onSlideChange`, because the active slide did not change.
