# RTL guide

![The Persian RTL rail from the lab](./screenshots/demo-rtl.png)

## Turning it on

Either set `dir="rtl"` on the carousel or on any ancestor (for example `<html dir="rtl">`). Without the prop, the carousel reads the computed CSS `direction` once on mount; if your app switches direction at runtime, pass `dir` explicitly so the carousel re-aligns.

```tsx
<html dir="rtl" lang="fa">
  …
  <Carousel label="محصولات">…</Carousel>
```

## What mirrors

| | LTR | RTL |
| --- | --- | --- |
| First slide | left edge | right edge |
| Swipe to advance | right-to-left | left-to-right |
| Next button | right side, arrow pointing right | left side, arrow pointing left |
| `ArrowRight` key | next | previous |
| `ArrowLeft` key | previous | next |
| Pagination order | left to right | right to left |
| Rotation button | top-left | top-right |

Under the hood all measurements use the slide's leading edge relative to the snapport, so the code works with every browser's RTL `scrollLeft` convention (modern browsers use 0 to negative values).

## Translating labels

Labels are plain strings and functions, so they can be localized:

```tsx
<Carousel
  dir="rtl"
  label="اسلایدها"
  labels={{
    previous: 'اسلاید قبلی',
    next: 'اسلاید بعدی',
    play: 'شروع نمایش خودکار',
    pause: 'توقف نمایش خودکار',
    pagination: 'انتخاب اسلاید',
    goTo: (n, count) => `اسلاید ${n} از ${count}`,
    slide: (n, count) => `${n} از ${count}`,
  }}
>
```

To show localized digits use `n.toLocaleString('fa-IR')` inside the functions.

## Mixed content

A single RTL carousel can contain LTR slides (for example code samples). Put `dir="ltr"` on the slide's content, not on `Carousel.Slide`, so the scroll direction stays consistent.
