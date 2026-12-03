# Embedding

## Install

```bash
npm install carousel-clinic
# or: pnpm add carousel-clinic / yarn add carousel-clinic
```

React 18 or 19 is a peer dependency. The package ships ESM, CommonJS and TypeScript declarations, and has no runtime dependencies.

## Minimal embed

```tsx
import { Carousel } from 'carousel-clinic';
import 'carousel-clinic/styles.css';

export function Gallery({ photos }) {
  return (
    <Carousel label="Product photos">
      {photos.map((p) => (
        <Carousel.Slide key={p.id} id={p.id}>
          <img src={p.src} alt={p.alt} style={{ width: '100%', display: 'block' }} />
        </Carousel.Slide>
      ))}
    </Carousel>
  );
}
```

Import the stylesheet once (in your app entry or layout). It is about 3 KB and only uses `.cc-*` classes.

## Sizing slides

- **One per view** (default): every slide is `100%` wide.
- **Peek the next slide**: `style={{ '--cc-slide-size': '85%' }}` on the carousel.
- **Several per view**: `--cc-slide-size: calc((100% - 2 * var(--cc-gap)) / 3)`.
- **Mixed widths**: pass `width` per slide, e.g. `<Carousel.Slide width="60%">` or `width={320}`.

The carousel's height is the height of its tallest slide. Give images an aspect ratio (`aspect-ratio: 16 / 9; object-fit: cover`) to avoid layout shift.

## Theming

Override variables on the root or any ancestor:

```css
.my-carousel {
  --cc-gap: 16px;
  --cc-control-bg: #111;
  --cc-control-fg: #fff;
  --cc-dot-active: #e11d48;
}
```

Want your own buttons? Set `controls={false}` and/or `pagination={false}` and drive the carousel through the [ref handle](./api.md#ref-handle-carouselhandle) and `onSlideChange`.

## Server rendering (Next.js, Remix, Astro)

The component renders on the server without touching `window`. In the Next.js App Router, mark the file that renders it as a client component because it uses hooks:

```tsx
'use client';
import { Carousel } from 'carousel-clinic';
```

and import `carousel-clinic/styles.css` from your root `layout.tsx`.

## Using a heading as the label

```tsx
<h2 id="news-heading">Latest news</h2>
<Carousel aria-labelledby="news-heading">…</Carousel>
```
