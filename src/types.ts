import type { CSSProperties, ReactNode } from 'react';

/** What caused the active slide to change. */
export type SlideChangeReason =
  | 'next'
  | 'prev'
  | 'pagination'
  | 'keyboard'
  | 'scroll'
  | 'autoplay'
  | 'api';

export interface SlideChangeEvent {
  /** New active slide index (0-based). */
  index: number;
  /** Index that was active before this change. */
  previousIndex: number;
  /** Id of the new active slide. */
  id: string;
  reason: SlideChangeReason;
}

export interface SettleEvent {
  index: number;
  id: string;
}

/** What caused autoplay to start, stop, suspend or resume. */
export type AutoplayChangeReason =
  | 'user'
  | 'interaction'
  | 'focus'
  | 'hover'
  | 'visibility'
  | 'reduced-motion'
  | 'prop'
  | 'api';

export interface AutoplayChangeEvent {
  /** Autoplay is switched on (the rotation control shows "stop"). */
  playing: boolean;
  /** Autoplay is on but temporarily held by hover, focus or a hidden tab. */
  suspended: boolean;
  reason: AutoplayChangeReason;
}

export interface AutoplayOptions {
  /** Milliseconds each slide stays before advancing. Default `5000`. */
  interval?: number;
  /** Hold rotation while a mouse pointer is over the carousel. Default `true`. */
  pauseOnHover?: boolean;
  /** Hold rotation while keyboard focus is inside the carousel. Default `true`. */
  pauseOnFocus?: boolean;
  /** Stop rotation for good after a swipe, button press or key press. Default `true`. */
  stopOnInteraction?: boolean;
}

/** `system` follows `prefers-reduced-motion`; `always`/`never` override it. */
export type ReducedMotionSetting = 'system' | 'always' | 'never';

export interface CarouselLabels {
  previous: string;
  next: string;
  play: string;
  pause: string;
  pagination: string;
  goTo: (slideNumber: number, count: number) => string;
  slide: (slideNumber: number, count: number) => string;
}

export interface CarouselState {
  index: number;
  id: string;
  count: number;
  playing: boolean;
  suspended: boolean;
  reducedMotion: boolean;
  dir: 'ltr' | 'rtl';
}

export interface CarouselHandle {
  next(): void;
  prev(): void;
  /** Go to a slide by index or by id. */
  goTo(target: number | string): void;
  play(): void;
  pause(): void;
  getState(): CarouselState;
  /** The scroll-snap viewport element. */
  readonly viewport: HTMLDivElement | null;
}

export interface CarouselProps {
  /** Accessible name of the carousel region. Required unless `aria-labelledby` is set. */
  label?: string;
  'aria-labelledby'?: string;
  children?: ReactNode;
  /** Initial slide for uncontrolled use. Default `0`. */
  defaultIndex?: number;
  /** Controlled active slide. Pair with `onIndexChange`. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Fires once for every change of the active slide. */
  onSlideChange?: (event: SlideChangeEvent) => void;
  /** Fires when scrolling comes to rest. */
  onSettle?: (event: SettleEvent) => void;
  /** Fires when autoplay starts, stops, is suspended or resumes. */
  onAutoplayChange?: (event: AutoplayChangeEvent) => void;
  /** `true` or options to enable rotation. Off by default. */
  autoplay?: boolean | AutoplayOptions;
  /** Wrap previous/next and keyboard navigation at the ends. Autoplay always wraps. */
  loop?: boolean;
  /** Text direction. Inherited from the document when omitted. */
  dir?: 'ltr' | 'rtl';
  reducedMotion?: ReducedMotionSetting;
  /** Render previous/next (and rotation) buttons. Default `true`. */
  controls?: boolean;
  /** Render one pagination button per slide. Default `true`. */
  pagination?: boolean;
  /** Override any built-in string, e.g. for translation. */
  labels?: Partial<CarouselLabels>;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export interface SlideProps {
  /** Stable id reported in events and accepted by `goTo`. Defaults to the React key or `slide-<n>`. */
  id?: string;
  /** Accessible label. Defaults to "n of count". */
  label?: string;
  /** Slide width (any CSS length). Defaults to `--cc-slide-size` (100%). */
  width?: string | number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
