# Changelog

All notable changes to this project are recorded here, one entry per release. Versions follow [Semantic Versioning](https://semver.org): fixes are patch releases and new features are minor releases. While the version is 0.x, breaking changes bump the minor version and are marked **Breaking:**. How releases are made is described in [RELEASING.md](RELEASING.md).

## [0.1.1](https://github.com/afshinhaghighat/carousel-clinic/releases/tag/v0.1.1) - 2026-12-11

### Fixes and improvements

- Demo: Persian text in the lab and Storybook now uses the Lahzeh variable typeface, self-hosted and scoped to Persian characters. ([#5](https://github.com/afshinhaghighat/carousel-clinic/pull/5))

- Demo: refreshed color palette (clinic cyan and medical red) and typography (Lato). ([#5](https://github.com/afshinhaghighat/carousel-clinic/pull/5))

## [0.1.0](https://github.com/afshinhaghighat/carousel-clinic/releases/tag/v0.1.0) - 2026-12-03

### Added

- `Carousel` and `Carousel.Slide` components built on native CSS scroll snap.
- Previous/next buttons, per-slide pagination and arrow/Home/End keyboard navigation, mirrored in RTL.
- Optional autoplay with a rotation control, hover/focus/hidden-tab holds, stop-on-interaction and reduced-motion support.
- `onSlideChange` (with reason), `onSettle`, `onAutoplayChange` and `onIndexChange` events; controlled `index`.
- Imperative ref handle: `next`, `prev`, `goTo(index | id)`, `play`, `pause`, `getState`, `viewport`.
- Mixed slide widths via `width`, theming via `--cc-*` custom properties, translatable labels.
- Off-screen slides are made `inert`; resize keeps the active slide aligned.
- Interactive lab, Storybook stories, Vitest unit tests, Playwright end-to-end tests and an install smoke test.
